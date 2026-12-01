import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { t } from '../../../services/guide/settings';
import { groupsFor, useResearchFile } from './data';
import { type SearchTerm, type Line, type Profile, type ResearchIndex } from './measures';
import { Similarities } from './Similarities';
import { Parallels } from './Parallels';
import { LineStudy } from './LineStudy';
import { Keywords } from './Keywords';
import { AxesStudy, ChronologyStudy, DiversityStudy, PredictionStudy, RelationsStudy, WitnessStudy } from './ComparativeViews';
import { ArrowLeft, BookOpen, LibraryBig } from 'lucide-react';
import { methods } from './catalog';
import { MethodLibrary } from './MethodLibrary';
import type { AnalysisMode, CorpusAnalysis } from '../types';
import { FeaturedVisuals, featuredExample, type FeaturedId, type MoreVisualId } from './FeaturedVisuals';
import { SequenceProfile } from './SequenceProfile';
import { FeaturedContext } from './FeaturedChart';
import './research.css';

const ArchiveDetail = lazy(()=>import('../AnalysisDetailView').then(m=>({default:m.AnalysisDetailView})));
const afterword = 'prawdziwy-bohater-bawi-sie-sam';
const memoryKey = 'wojaczek.explorer.selection.v1';
type Selection = {method:string;group:string;poem:string;mode:AnalysisMode};
function remembered(): Partial<Selection> {
  try {return JSON.parse(sessionStorage.getItem(memoryKey) || '{}') || {};} catch {return {};}
}


function FileStatus({ failed, retry }: { failed: boolean; retry: () => void }) {
  return <p role="status">{failed ? <>{t('Nie udało się pobrać danych.', 'Unable to load data.')} <button className="verse-link" onClick={retry}>{t('Spróbuj ponownie', 'Retry')}</button></> : t('Wczytywanie danych…', 'Loading data…')}</p>;
}

function PoemStudy({ poem, read, term, mode }: { poem: Profile; term?: SearchTerm; mode:string; read?: (id: string) => void }) {
  const file = useResearchFile<Line[]>('poems/' + poem.id);
  return <><div className="study-heading"><h2 lang="pl">{poem.title}</h2>
    {read && <button className="verse-link" onClick={() => read(poem.id)}>{t('Otwórz w czytniku','Open reader')}</button>}</div>
    {file.data ? <LineStudy poem={poem} lines={file.data} term={term} mode={mode}/> : <FileStatus {...file}/>}</>;
}

function Dispersion({ poems, inspect }: { poems: Profile[]; inspect: (id: string, term: SearchTerm) => void }) {
  const [unit, setUnit] = useState<'forms' | 'lemmas'>('lemmas');
  const [position,setPosition]=useState(0);
  const [term, setTerm] = useState('ciało');
  const key = term.trim().normalize('NFC').toLowerCase();
  const hits = poems.map(p => Object.hasOwn(p[unit], key) ? p[unit][key] : 0);
  const sum = hits.reduce((a,b) => a+b, 0), tokens = poems.reduce((s,p) => s+p.tokens,0);
  const macro = poems.reduce((s,p,i) => s + hits[i]/Math.max(p.tokens,1), 0) / poems.length;
  return <><h2>{t('Dyspersja słowa','Word dispersion')}</h2>
    <div className="study-fields"><label>{t('Słowo','Word')}<input value={term} onChange={e=>setTerm(e.target.value)}/></label>
    <label>{t('Porównuj','Match')}<select value={unit} onChange={e=>setUnit(e.target.value as typeof unit)}>
      <option value="forms">{t('Formy','Forms')}</option><option value="lemmas">{t('Lematy','Lemmas')}</option></select></label></div>
    <div className="study-metrics"><div><strong>{sum}</strong>{t('wystąpienia','occurrences')}</div>
      <div><strong>{hits.filter(Boolean).length}/{poems.length}</strong>{t('teksty ze słowem','texts containing word')}</div>
      <div><strong>{(1000*sum/Math.max(1,tokens)).toFixed(2)}</strong>{t('na 1000 słów łącznie','per 1000 pooled words')}</div>
      <div><strong>{(1000*macro).toFixed(2)}</strong>{t('na 1000 słów, średnia utworowa','per 1000 words, poem mean')}</div></div>
    <SequenceProfile featureId="dispersion" title={t('Rozproszenie słowa w tekstach','Word dispersion across texts')} unit={t('wystąpienia','occurrences')}
      values={hits} selected={position} onSelect={setPosition} label={i=>(i+1)+'. '+poems[i].title}>
      <button className="verse-link" onClick={()=>inspect(poems[Math.min(position,poems.length-1)].id,{term:key,unit:unit==='forms'?'form':'lemma'})}>{t('Sprawdź wybrany tekst','Inspect selected text')}</button>
    </SequenceProfile>
    <ul>{poems.filter((_,i)=>hits[i]>0).map(p=><li key={p.id}><button className="verse-link" onClick={()=>inspect(p.id, {term:key, unit:unit === 'forms' ? 'form' : 'lemma'})}>{p.title}</button> · {p[unit][key]}</li>)}</ul>
  </>;
}

function Workspace({ index, initial, read }: { index: ResearchIndex; initial?: string; read?: (id: string) => void }) {
  const all = index.poems;
  const groups = useMemo(() => groupsFor(all), [all]);
  const alphabetic = useMemo(() => [...all].sort((a,b)=>a.title.localeCompare(b.title,'pl') || a.id.localeCompare(b.id)),[all]);
  const comparativeEntry = !initial && new URLSearchParams(location.search).get('widok') === 'badania';
  const directFractal=comparativeEntry && new URLSearchParams(location.search).get('analiza')==='fraktale';
  const [saved]=useState(remembered);
  const ownGroup = (id:string)=>groups.find(g=>g.poems.some(p=>p.id===id))?.title ?? '';
  const savedGroup = groups.some(g=>g.title===saved.group) || saved.group==='' ? saved.group! : undefined;
  const [groupId,setGroupId]=useState(initial ? (savedGroup==='' || groups.find(g=>g.title===savedGroup)?.poems.some(p=>p.id===initial) ? savedGroup! : ownGroup(initial))
    : savedGroup ?? (comparativeEntry ? '' : groups[0]?.title ?? ''));
  const [poemId,setPoemId]=useState(initial ?? saved.poem ?? groups[0]?.poems[0]?.id ?? all[0].id);
  const [method,setMethod]=useState(directFractal ? 'archive-fractal' : initial ? 'poem' : methods.some(m=>m.id===saved.method) ? saved.method! : comparativeEntry ? 'keywords' : 'poem');
  const [mode,setMode]=useState<AnalysisMode>(directFractal || saved.mode==='corpus'?'corpus':'poem');
  const [picksOpen,setPicksOpen]=useState(!initial && !directFractal);
  const [featured,setFeatured]=useState<FeaturedId|null>(directFractal ? 'fractal' : null);
  const [chartRun,setChartRun]=useState(0);
  const origin=useRef<Selection|null>(null);
  const [evidence,setEvidence]=useState<{id:string;term?:SearchTerm}>();
  const resultRef=useRef<HTMLDivElement>(null);
  const group=groups.find(g=>g.title===groupId);
  const poems=group?.poems ?? alphabetic;
  const current=methods.find(m=>m.id===method)!;
  const entry=current.archive;
  const archiveMode=entry && !entry.modes.includes(mode) ? entry.modes[0] : mode;
  const archiveIndex=useResearchFile<CorpusAnalysis>(entry ? 'corpus' : null,'analyses');
  const archiveTitles=useMemo(()=>new Map(archiveIndex.data?.poemIndex.map(p=>[p.id,p.title])),[archiveIndex.data]);
  const special=entry && archiveMode==='poem' && !group && poemId===afterword;
  const p=poems.find(p=>p.id===poemId) ?? poems[0];
  const activeId=special ? afterword : p.id;
  const names=useMemo(()=>{
    const counts=new Map<string,number>();
    for(const poem of poems) counts.set(poem.title,(counts.get(poem.title)??0)+1);
    return counts;
  },[poems]);
  const lineModes:Record<string,string>={poem:'morph',repeat:'repeat',rhyme:'rhyme',boundary:'boundary'};
  const usesPoem=Boolean(lineModes[method]) || ['parallels','diversity','surprisal','relations','pca'].includes(method) || Boolean(entry && archiveMode==='poem');
  const usesScope=!(method==='chronology' || method==='collation' || (entry && archiveMode==='corpus'));
  const focusResult=()=>requestAnimationFrame(()=>{
    resultRef.current?.focus({preventScroll:true});
    resultRef.current?.closest('main')?.scrollTo({top:0});
  });
  const exitFeature=()=>{setFeatured(null);origin.current=null;};
  const choose=(id:string)=>{exitFeature();setPicksOpen(false);setEvidence(undefined);setMethod(id);focusResult();};
  const openFeature=(id:FeaturedId)=>{
    origin.current ??= {method,group:groupId,poem:poemId,mode};
    if(id==='rhyme') setPoemId(featuredExample.rhyme.poemId);
    setGroupId(id==='rhyme' ? featuredExample.rhyme.group : id==='matrix' ? featuredExample.matrix.group : '');
    if(id==='fractal') setMode('corpus');
    setMethod(id==='fractal' ? 'archive-fractal' : id);setEvidence(undefined);setPicksOpen(false);setFeatured(id);setChartRun(n=>n+1);
  };
  const browseVisual=(id:MoreVisualId)=>{
    origin.current={method,group:groupId,poem:poemId,mode};
    setMethod(id);setEvidence(undefined);setPicksOpen(false);setFeatured(id);setChartRun(n=>n+1);
  };
  const backToPicks=()=>{
    if(origin.current){
      const previous=origin.current;
      setGroupId(previous.group);setPoemId(previous.poem);setMethod(previous.method);setMode(previous.mode);
    }
    exitFeature();setPicksOpen(true);setEvidence(undefined);
    requestAnimationFrame(()=>{
      const toggle=document.getElementById('visual-method-'+featured)??document.getElementById('visual-picks-toggle');
      toggle?.focus({preventScroll:true});toggle?.scrollIntoView({block:'start'});
    });
  };
  const inspect=(id:string,term?:SearchTerm)=>{setEvidence({id,term});focusResult();};
  const inspected=all.find(p=>p.id===evidence?.id);
  useEffect(()=>{
    try {sessionStorage.setItem(memoryKey,JSON.stringify({method,group:groupId,poem:activeId,mode}));} catch {}
  },[method,groupId,activeId,mode]);
  return <><FeaturedVisuals open={picksOpen} toggle={()=>setPicksOpen(v=>!v)} choose={openFeature} browse={browseVisual}/>
    <div className="explorer-layout">
    <MethodLibrary current={current} choose={choose}/>
    <div className="explorer-work" ref={resultRef} tabIndex={-1}>
    {inspected && <section className="result-panel">
      <button className="evidence-back" onClick={()=>{setEvidence(undefined);focusResult();}}><ArrowLeft size={16}/> {t('Wróć do analizy','Back to analysis')} · {current.label}</button>
      <PoemStudy key={inspected.id} poem={inspected} term={evidence?.term} read={read} mode="morph"/>
    </section>}
    <div hidden={Boolean(inspected)}>
    {(entry || usesScope) && <div className="selection-panel">
      {entry && <div className="archive-note">{t('Seria archiwalna · 310 zapisów, w tym posłowie. Interpretacje AI wymagają sprawdzenia w tekście.','Archive series · 310 records including an afterword. AI interpretations require verification against the text.')}</div>}
      {entry && entry.modes.length>1 && <div className="scope-switch">{entry.modes.map(m=><button key={m} aria-pressed={archiveMode===m} onClick={()=>setMode(m)}>{m==='poem'?t('Pojedynczy wiersz','Single poem'):t('Cały zbiór archiwalny','Full archive')}</button>)}</div>}
      {usesScope && <div className="context-fields"><label>{t('Zakres korpusu','Corpus scope')}<select value={groupId} onChange={e=>{
        exitFeature();
        const next=e.target.value;
        const list=groups.find(g=>g.title===next)?.poems ?? alphabetic;
        if(!list.some(row=>row.id===activeId)) setPoemId(list[0].id);
        setGroupId(next);
      }}><option value="">{t('Cały korpus','Entire corpus')}</option>{groups.map(g=><option key={g.title}>{g.title}</option>)}</select></label>
      {usesPoem && <label>{t('Badany wiersz','Poem to inspect')}<select value={activeId} onChange={e=>{exitFeature();setPoemId(e.target.value);}}>
        {poems.map(x=><option key={x.id} value={x.id}>{x.title}{names.get(x.title)!>1?' · '+x.id:''}</option>)}
        {entry && !group && archiveTitles.has(afterword) && <option value={afterword}>{archiveTitles.get(afterword)} · {t('posłowie','afterword')}</option>}
      </select></label>}</div>}
      {group && usesScope && <small>{t('Dostępne teksty','Available texts')} · {poems.length}/{group.total}</small>}
      {entry && archiveMode==='poem' && !special && read && <button className="verse-link" onClick={()=>read(activeId)}>{t('Otwórz w czytniku','Open reader')}</button>}
    </div>}
    <FeaturedContext.Provider value={featured ? {id:featured,back:backToPicks} : null}>
    <div className="result-panel" key={method+chartRun}>
      {lineModes[method] && <PoemStudy key={p.id} poem={p} read={read} mode={lineModes[method]}/>}
      {method==='parallels' && <Parallels key={p.id} source={p} all={all} inspect={inspect}/>}
      {method==='dispersion' && <Dispersion poems={poems} inspect={inspect}/>}
      {method==='keywords' && <Keywords corpusVersion={index.sha256} poems={poems} inspect={inspect}/>}
      {method==='diversity' && <DiversityStudy id={p.id} group={groupId}/>}
      {method==='surprisal' && <PredictionStudy key={p.id} id={p.id} group={groupId}/>}
      {method==='chronology' && <ChronologyStudy/>}
      {method==='collation' && <WitnessStudy/>}
      {method==='relations' && <RelationsStudy id={p.id} all={all} inspect={inspect}/>}
      {method==='pca' && <AxesStudy poems={poems} id={p.id} inspect={inspect}/>}
      {(method==='matrix' || method==='order') && (method==='matrix' || group ? <Similarities key={groupId} initialOrder={method==='order'} all={all} poems={poems} selected={p.id} groups={groups} open={inspect}/> : <p>{t('Wybierz tom, aby zbadać kolejność utworów.','Choose a volume to study its order.')}</p>)}
      {entry && (archiveIndex.data ? (archiveMode==='corpus' || archiveTitles.has(activeId) ?
        <Suspense fallback={<p role="status">…</p>}><ArchiveDetail key={entry.id+archiveMode+activeId} analysis={entry} mode={archiveMode}
          poemId={archiveMode==='poem'?activeId:undefined} onSelectPoem={id=>{setMode('poem');if(!poems.some(p=>p.id===id))setGroupId(ownGroup(id));setPoemId(id);}}
          onNavigateToPoem={id=>{if(id===afterword){setGroupId('');setMode('poem');setPoemId(id);}else read?.(id);}}/></Suspense>
        : <p role="status">{t('Ten przekaz nie ma wyniku w serii archiwalnej. Wybierz inny wiersz lub cały zbiór archiwalny.','This witness has no archival result. Choose another poem or the full archive.')}</p>)
        : <FileStatus {...archiveIndex}/>)}
    </div>
    </FeaturedContext.Provider>
    {!entry && <details className="study-method"><summary>{t('Metoda i walidacja','Method and validation')}</summary>
      <p>{t('Wersja pomiaru','Measurement version')} {index.version} · spaCy {index.spacy} / pl_{index.model} {index.modelVersion} · Morfeusz {index.morfeusz} · eSpeak NG {index.espeak}.</p>
      <p>{t('Analizujemy wersy zapisane w transkrypcjach. Pomijamy puste wiersze, powielony nagłówek i rozpoznane końcowe datowania. Słowo to token złożony z liter. Formy liczymy bez rozróżniania wielkości liter. Lematy, POS i zależności pochodzą z kontekstowej analizy całego utworu. N-gramy obejmują słowa z jednego wersu. Interpunkcja zachowuje osobne oznaczenia.', 'The transcriptions define the lines. Blank lines, duplicate headers and recognised trailing dates are omitted. Words are alphabetic tokens. Forms are lowercased. Lemmas, POS and dependencies come from a contextual parse of the poem. N-grams stay within a line. Punctuation is retained.')}</p>
      <p>{t('Sylaby szacujemy z samogłosek, pomijając i przed samogłoską. Kandydat na przerzutnię wymaga wybranej relacji między słowami w dwóch sąsiednich wersach (case, amod, nmod, obj, iobj, det, nummod, fixed, compound). Końcowy znak liczymy osobno. Inwersja może zmylić parser, a wymowa słowa w izolacji może odbiegać od recytacji.', 'Syllables are estimated from vowels, excluding i before a vowel. An enjambment candidate requires a selected dependency between words in adjacent lines (case, amod, nmod, obj, iobj, det, nummod, fixed, compound). End punctuation is counted separately. Inversion can mislead the parser, and isolated pronunciation may differ from performance.')}</p>
      <p>{t('Trafność na ręcznie oznaczonej próbce Wojaczka pozostaje niezmierzona. Zmiana długości sekwencji lub liczby cech pozwala sprawdzić wrażliwość wyniku.','Accuracy on a manually annotated Wojaczek sample has yet to be measured. Change the n-gram length or feature count to check sensitivity.')}</p>
      <p><a className="verse-link" href="/research/v2/review-sample.json" download>{t('Pobierz próbkę 30 utworów do niezależnej anotacji','Download 30 poems for independent annotation')}</a></p>
      <small className="break-all">SHA-256 · {index.sha256}</small>
    </details>}
    </div></div></div></>;
}

export function ResearchPage({initial,read}:{initial?:string;read?:(id:string)=>void}) {
  const file=useResearchFile<ResearchIndex>('index');
  return <div className="poetry-research">
    <header className="explorer-masthead"><div><h1>{t('Eksploracja wierszy','Poetry explorer')}</h1>
      {file.data && <p><BookOpen size={15}/>{file.data.poems.length} {t('tekstów czytnika','reader texts')} <span>·</span> {methods.length} {t('metod analizy','analysis methods')}</p>}</div>
      <LibraryBig className="masthead-mark" size={65} strokeWidth={1} aria-hidden="true"/></header>
    {file.data ? <Workspace index={file.data} initial={initial} read={read}/> : <FileStatus {...file}/>}
  </div>;
}
