import { useMemo, useState } from 'react';
import { t } from '../../../services/guide/settings';
import { groupsFor, useResearchFile } from './data';
import { type SearchTerm, type Line, type Profile, type ResearchIndex } from './measures';
import { Similarities } from './Similarities';
import { Parallels } from './Parallels';
import { LineStudy } from './LineStudy';
import { Keywords } from './Keywords';
import { AxesStudy, ChronologyStudy, DiversityStudy, PredictionStudy, RelationsStudy, WitnessStudy } from './ComparativeViews';
import './research.css';

function FileStatus({ failed, retry }: { failed: boolean; retry: () => void }) {
  return <p role="status">{failed ? <>{t('Nie udało się pobrać danych.', 'Unable to load data.')} <button className="verse-link" onClick={retry}>{t('Spróbuj ponownie', 'Retry')}</button></> : t('Wczytywanie danych…', 'Loading data…')}</p>;
}

function PoemStudy({ poem, read, term }: { poem: Profile; term?: SearchTerm; read?: (id: string) => void }) {
  const file = useResearchFile<Line[]>('poems/' + poem.id);
  return <><div className="study-heading"><h2 lang="pl">{poem.title}</h2>
    {read && <button className="verse-link" onClick={() => read(poem.id)}>{t('Otwórz w czytniku','Open reader')}</button>}</div>
    {file.data ? <LineStudy poem={poem} lines={file.data} term={term}/> : <FileStatus {...file}/>}</>;
}

function Dispersion({ poems, inspect }: { poems: Profile[]; inspect: (id: string, term: SearchTerm) => void }) {
  const [unit, setUnit] = useState<'forms' | 'lemmas'>('lemmas');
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
    <p>{t('Każde pole to jeden dostępny tekst w kolejności spisu. Liczba oznacza wystąpienia.', 'One cell per available text in catalogue order. The number gives occurrences.')}</p>
    <div className="verse-strip">{poems.map((p,i)=><button key={p.id} title={p.title} aria-label={p.title+' · '+hits[i]} aria-pressed={hits[i]>0} onClick={()=>inspect(p.id, {term:key, unit:unit === 'forms' ? 'form' : 'lemma'})}>{hits[i]}</button>)}</div>
    <ul>{poems.filter((_,i)=>hits[i]>0).map(p=><li key={p.id}><button className="verse-link" onClick={()=>inspect(p.id, {term:key, unit:unit === 'forms' ? 'form' : 'lemma'})}>{p.title}</button> · {p[unit][key]}</li>)}</ul>
  </>;
}

function Workspace({ index, initial, read }: { index: ResearchIndex; initial?: string; read?: (id: string) => void }) {
  const all = index.poems;
  const groups = useMemo(() => groupsFor(all), [all]);
  const alphabetic = useMemo(() => [...all].sort((a,b)=>a.title.localeCompare(b.title,'pl') || a.id.localeCompare(b.id)),[all]);
  const comparativeEntry = !initial && new URLSearchParams(location.search).get('widok') === 'badania';
  const [groupId, setGroupId] = useState(comparativeEntry ? '' : initial ? (groups.find(g=>g.poems.some(p=>p.id===initial))?.title ?? '') : (groups[0]?.title ?? ''));
  const [poemId, setPoemId] = useState(initial ?? groups[0]?.poems[0]?.id ?? all[0].id);
  const [tab, setTab] = useState(comparativeEntry ? 'comparative' : 'poem');
  const [method, setMethod] = useState('keywords');
  const [term, setTerm] = useState<SearchTerm>();
  const group = groups.find(g=>g.title===groupId);
  const poems = group?.poems ?? alphabetic;
  const p = poems.find(p=>p.id===poemId) ?? poems[0];
  const inspect = (id: string, nextTerm?: SearchTerm) => {
    setTerm(nextTerm);
    if (!poems.some(row => row.id === id)) setGroupId(groups.find(g => g.poems.some(row => row.id === id))?.title ?? '');
    setPoemId(id);
    setTab('poem');
  };
  return <>
    <p>{index.poems.length} {t('tekstów z czytnika, w tym odrębne przekazy. Wybierz tom, aby przejść od rozkładu cech do konkretnego wersu.', 'reader texts including variants. Choose a volume to explore patterns down to individual lines.')}</p>
    <label>{t('Zakres korpusu','Corpus scope')}<select value={groupId} onChange={e=>setGroupId(e.target.value)}>
      <option value="">{t('Cały korpus · alfabetycznie','Entire corpus · alphabetical')}</option>
      {groups.map(g=><option key={g.title}>{g.title}</option>)}</select></label>
    {group && <small>{t('Teksty uwzględnione w pomiarze','Texts included')} · {poems.length} / {group.total}</small>}
    <div className="study-tabs">{[['poem',t('Wiersz i wers','Poem and line')],['dispersion',t('Dyspersja','Dispersion')],['matrix',t('Podobieństwo','Similarity')],['parallels',t('Paralele','Parallels')],['comparative',t('Badania porównawcze','Comparative studies')]].map(([id,label])=>
      <button key={id} aria-pressed={tab===id} onClick={()=>setTab(id)}>{label}</button>)}</div>
    {tab==='comparative' && <label>{t('Metoda badawcza','Research method')}<select value={method} onChange={e=>setMethod(e.target.value)}>
      {[['keywords',t('Kluczowość i dyspersja','Keyness and dispersion')],['diversity',t('Różnorodność leksykalna','Lexical diversity')],
        ['order',t('Kompozycja tomu','Volume composition')],['surprisal',t('Przewidywalność języka','Language surprisal')],
        ['chronology',t('Chronologia publikacji','Publication chronology')],['collation',t('Kolacja przekazów','Witness collation')],
        ['relations',t('Profile relacyjne','Relational profiles')],['pca',t('Osie poetyki · PCA','Poetic dimensions · PCA')]].map(([k,label])=><option key={k} value={k}>{label}</option>)}</select></label>}
    {(tab==='poem' || tab==='parallels' || (tab==='comparative' && ['diversity','surprisal','relations','pca'].includes(method))) && <label>{t('Badany wiersz','Poem to inspect')}<select value={p.id} onChange={e=>{setTerm(undefined); setPoemId(e.target.value);}}>
      {poems.map(x=><option key={x.id} value={x.id}>{x.title}{poems.some(y=>y!==x && y.title===x.title) ? ' · '+x.id : ''}</option>)}</select></label>}
      {tab==='poem' && <PoemStudy key={p.id} poem={p} read={read} term={term}/>}
    {tab==='parallels' && <Parallels key={p.id} source={p} all={all} inspect={inspect}/>}
    {tab==='dispersion' && <Dispersion poems={poems} inspect={inspect}/>}
    {tab==='comparative' && <>
      {method==='keywords' && <Keywords corpusVersion={index.sha256} poems={poems} inspect={inspect}/>}
      {method==='diversity' && <DiversityStudy id={p.id} group={groupId}/>}
      {method==='surprisal' && <PredictionStudy key={p.id} id={p.id} group={groupId}/>}
      {method==='chronology' && <ChronologyStudy/>}
      {method==='collation' && <WitnessStudy/>}
      {method==='relations' && <RelationsStudy id={p.id} all={all} inspect={inspect}/>}
      {method==='pca' && <AxesStudy poems={poems} id={p.id} inspect={inspect}/>}
      {method==='order' && (group ? <Similarities key={groupId} initialOrder all={all} poems={poems} selected={p.id} groups={groups} open={inspect}/> : <p>{t('Wybierz tom w polu „Zakres korpusu”, aby zbadać kolejność utworów.', 'Choose a volume in Corpus scope to study its order.')}</p>)}
    </>}
    {tab==='matrix' && <Similarities key={groupId} all={all} poems={poems} selected={p.id} groups={groups} open={inspect}/>}
    <details className="study-method"><summary>{t('Metoda i walidacja','Method and validation')}</summary>
      <p>{t('Wersja pomiaru','Measurement version')} {index.version} · spaCy {index.spacy} / pl_{index.model} {index.modelVersion} · Morfeusz {index.morfeusz} · eSpeak NG {index.espeak}.</p>
      <p>{t('Analizujemy wersy zapisane w transkrypcjach. Pomijamy puste wiersze, powielony nagłówek i rozpoznane końcowe datowania. Słowo to token złożony z liter. Formy liczymy bez rozróżniania wielkości liter. Lematy, POS i zależności pochodzą z kontekstowej analizy całego utworu. N-gramy obejmują słowa z jednego wersu. Interpunkcja zachowuje osobne oznaczenia.', 'The transcriptions define the lines. Blank lines, duplicate headers and recognised trailing dates are omitted. Words are alphabetic tokens. Forms are lowercased. Lemmas, POS and dependencies come from a contextual parse of the poem. N-grams stay within a line. Punctuation is retained.')}</p>
      <p>{t('Sylaby szacujemy z samogłosek, pomijając i przed samogłoską. Kandydat na przerzutnię wymaga wybranej relacji między słowami w dwóch sąsiednich wersach (case, amod, nmod, obj, iobj, det, nummod, fixed, compound). Końcowy znak liczymy osobno. Inwersja może zmylić parser, a wymowa słowa w izolacji może odbiegać od recytacji.', 'Syllables are estimated from vowels, excluding i before a vowel. An enjambment candidate requires a selected dependency between words in adjacent lines (case, amod, nmod, obj, iobj, det, nummod, fixed, compound). End punctuation is counted separately. Inversion can mislead the parser, and isolated pronunciation may differ from performance.')}</p>
      <p>{t('Trafność na ręcznie oznaczonej próbce Wojaczka pozostaje niezmierzona. Zmiana długości sekwencji lub liczby cech pozwala sprawdzić wrażliwość wyniku.','Accuracy on a manually annotated Wojaczek sample has yet to be measured. Change the n-gram length or feature count to check sensitivity.')}</p>
      <p><a className="verse-link" href="/research/v2/review-sample.json" download>{t('Pobierz próbkę 30 utworów do niezależnej anotacji','Download 30 poems for independent annotation')}</a></p>
      <small className="break-all">SHA-256 · {index.sha256}</small>
    </details>
  </>;
}

export function ResearchPage({ initial, read, legacy }: { initial?: string; read?: (id: string) => void; legacy: () => void }) {
  const file = useResearchFile<ResearchIndex>('index');
  return <div className="poetry-research">
    <div className="study-heading"><h1>{t('Eksploracja wierszy','Poetry explorer')}</h1>
      <button className="verse-link" onClick={legacy}>{t('Wcześniejsze analizy','Earlier analyses')}</button></div>
    {file.data ? <Workspace index={file.data} initial={initial} read={read}/> : <FileStatus {...file}/>}
  </div>;
}
