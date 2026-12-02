import { useMemo, useState } from 'react';
import { PlotCanvas } from '../components/p5/PlotCanvas';
import type p5 from 'p5';
import { FeaturedChart } from './FeaturedChart';
import { t } from '../../../services/guide/settings';
import { count, dispersion, keyness, type CountDoc, type Representation } from './keyness';
import { Dataset, fmt } from './ComparativeData';
import type { Profile, SearchTerm } from './measures';

type Reference = CountDoc & {title:string; author:string; volume:string; url:string};
type Props = { corpusVersion:string; poems: Profile[]; inspect:(id:string,term:SearchTerm)=>void };
export function Keywords(props:Props) {
  return <Dataset<Reference[]> file="reference">{(ref,meta)=><Ranking {...props} reference={ref} referenceVersion={meta.corpus_version}/>}</Dataset>;
}
function Ranking({poems,inspect,reference,referenceVersion,corpusVersion}:Props & {reference:Reference[];referenceVersion:string}) {
  const [unit,setUnit]=useState<Representation>('lemmas'), [docs,setDocs]=useState(false);
  const [author,setAuthor]=useState(''), [query,setQuery]=useState(''),[word,setWord]=useState('ciało');
  const [direction,setDirection]=useState('all'), [spread,setSpread]=useState('all'), [page,setPage]=useState(0);
  const ref=useMemo(()=>reference.filter(r=>!author || author===r.author),[reference,author]);
  const rows=useMemo(()=>keyness(poems,ref,unit,docs),[poems,ref,unit,docs]);
  const filtered=rows.filter(r=>(spread==='all' || (r.targetCount>=5 && r.dp!==null && (spread==='spread' ? r.dp<.5 : r.dp>=.5))) && r.word.includes(query.toLowerCase().trim()) && (direction==='all'||(direction==='up' ? r.effect>0 : r.effect<0)));
  const last=Math.max(0,Math.ceil(filtered.length/15)-1), current=Math.min(page,last);
  const selected=rows.find(r=>r.word===word) ?? filtered[0];
  const term=selected?.word ?? '';
  const dp=useMemo(()=>dispersion(poems,unit,term),[poems,unit,term]);
  const hits=poems.filter(p=>count(p,unit,term));
  const representation=unit==='lemmas' ? 'lemma' : 'form';
  const plotted=rows.slice(0,150);
  const xmax=Math.max(1,...plotted.map(r=>Math.abs(r.effect)));
  const significance=(q:number)=>-Math.log10(Math.max(q,1e-300));
  const ymax=Math.max(1,...plotted.map(r=>significance(r.q)));
  const points=plotted.map(row=>({row,x:row.effect/xmax,y:significance(row.q)/ymax}));
  const plotX=(v:number,w:number)=>w/2+v*(w/2-24);
  const plotY=(v:number,h:number)=>h-31-v*(h-58);
  function pickPoint(x:number,y:number,w:number,h:number){
    let distance=22,nearest='';
    for(const point of points){
      const delta=Math.hypot(x-plotX(point.x,w),y-plotY(point.y,h));
      if(delta<distance){distance=delta;nearest=point.row.word;}
    }
    if(nearest)setWord(nearest);
  }
  function paint(p:p5){
    const w=p.width,h=p.height;
    p.background('#f5efe4');p.textFont('Georgia');p.textSize(13);
    for(const tick of [0,.5,1]){
      const y=plotY(tick,h);p.stroke('#d5caba');p.strokeWeight(.7);p.line(12,y,w-12,y);
    }
    p.stroke('#9f9282');p.line(w/2,16,w/2,h-24);
    p.noStroke();
    for(const pt of points){
      p.fill(pt.x>0?'#ab526daa':'#347570aa');
      p.circle(plotX(pt.x,w),plotY(pt.y,h),5.5);
    }
    const selectedPoint=points.find(pt=>pt.row.word===term);
    const labels=[...(selectedPoint?[selectedPoint]:[]),...points.slice(0,6)];
    const drawn:{x:number;y:number;width:number}[]=[];
    for(const pt of labels){
      const x=plotX(pt.x,w),y=plotY(pt.y,h),tw=p.textWidth(pt.row.word)+8;
      const left=Math.max(2,Math.min(w-tw-2,x-tw/2)),top=y-21;
      if(drawn.some(box=>left<box.x+box.width+3&&left+tw>box.x-3&&Math.abs(top-box.y)<17))continue;
      drawn.push({x:left,y:top,width:tw});
      p.noStroke();p.fill(pt===selectedPoint?'#713344':'#f5efe4ee');p.rect(left,top,tw,15,2);
      p.fill(pt===selectedPoint?'#fff5df':'#37413e');p.textAlign(p.CENTER,p.CENTER);p.text(pt.row.word,left+tw/2,top+7);
      if(pt===selectedPoint){p.noFill();p.stroke('#703541');p.strokeWeight(1.3);p.circle(x,y,11);}
    }
    p.textFont('monospace');p.textSize(10);p.fill('#665955');p.noStroke();
    p.textAlign(p.LEFT);p.text('−'+xmax.toFixed(1),10,h-10);
    p.textAlign(p.CENTER);p.text('0',w/2,h-10);
    p.textAlign(p.RIGHT);p.text('+'+xmax.toFixed(1),w-10,h-10);
  }
  function download() {
    const data={analysis_id:'keyness',analysis_version:'1.0.0',corpus_version:corpusVersion,unit:docs?'poem':'token',
      parameters:{representation:unit, reference_author:author||'all',target_ids:poems.map(p=>p.id),reference_version:referenceVersion},
      dependencies:{annotation:'pl_core_news_sm 3.8.0'},methodology_reference:'G², log ratio, BH, DP',
      validation:{bootstrap_poems:1000,seed:20261201,selected_term:term,...dp},results:rows};
    const url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download='wojaczek-keyness.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <section><h2>{t('Słowa kluczowe i dyspersja','Keyness and dispersion')}</h2>
    <p>{t('Porównaj wybrany zakres Wojaczka z trzema tomami polskiej poezji powojennej. Próba reprezentuje tych autorów i wydania.', 'Compare the selected Wojaczek texts to three volumes of Polish post-war poetry. The sample represents these authors and editions.')}</p>
    <div className="study-fields"><label>{t('Odniesienie','Reference sample')}<select value={author} onChange={e=>{setAuthor(e.target.value);setPage(0);}}>
      <option value="">{t('Wszystkie trzy tomy','All three volumes')}</option>{[...new Set(reference.map(r=>r.author))].map(a=><option key={a}>{a}</option>)}</select></label>
    <label>{t('Reprezentacja','Representation')}<select value={unit} onChange={e=>setUnit(e.target.value as Representation)}><option value="lemmas">{t('Lematy','Lemmas')}</option><option value="forms">{t('Formy','Forms')}</option></select></label>
    <label>{t('Jednostka porównania','Comparison unit')}<select value={docs?'docs':'words'} onChange={e=>setDocs(e.target.value==='docs')}><option value="words">{t('Wystąpienia słów','Word occurrences')}</option><option value="docs">{t('Utwory zawierające słowo','Poems containing the word')}</option></select></label></div>
    <p>{t('Utwory','Poems')} · {poems.length} / {ref.length}　{t('Słowa','Words')} · {poems.reduce((s,p)=>s+p.tokens,0)} / {ref.reduce((s,p)=>s+p.tokens,0)}</p>
    <FeaturedChart id="keywords" title={t('Słowa kluczowe','Key words')}>
    <figure><PlotCanvas label={t('Wykres kluczowości','Keyness plot')} ratio={1.85} paint={paint} pick={pickPoint}/>
      <figcaption>{t('Do 150 słów o najmniejszym p. Oś X: log₂ ilorazu częstości. Oś Y: −log₁₀(q). Wybierz punkt lub słowo z tabeli.','Up to 150 lowest-p words. X: log₂ frequency ratio. Y: −log₁₀(q). Select a point or a table entry.')}</figcaption></figure>
    {selected && <p className="plot-readout" aria-live="polite"><strong>{term}</strong> · {t('wystąpienia u Wojaczka / w odniesieniu','occurrences in Wojaczek / reference')} · {selected.targetCount} / {selected.referenceCount}</p>}
    </FeaturedChart>
    <div className="study-fields"><label>{t('Szukaj w rankingu','Search ranking')}<input value={query} onChange={e=>{setQuery(e.target.value);setPage(0);}}/></label><label>{t('Kierunek efektu','Effect direction')}<select value={direction} onChange={e=>{setDirection(e.target.value);setPage(0);}}>
      <option value="all">{t('Oba','Both')}</option><option value="up">{t('Częstsze u Wojaczka','More frequent in Wojaczek')}</option><option value="down">{t('Rzadsze u Wojaczka','Less frequent in Wojaczek')}</option></select></label></div>
    <label>{t('Rozproszenie w wybranym zakresie','Dispersion in target texts')}<select value={spread} onChange={e=>{setSpread(e.target.value);setPage(0);}}>
      <option value="all">{t('Wszystkie słowa','All words')}</option><option value="spread">{t('Rozproszone · ≥5 wystąpień i DP < 0,5','Dispersed · ≥5 occurrences and DP < 0.5')}</option>
      <option value="local">{t('Skupione lokalnie · ≥5 wystąpień i DP ≥ 0,5','Concentrated · ≥5 occurrences and DP ≥ 0.5')}</option></select></label>
    <div className="study-scroll"><table><thead><tr><th>{t('Słowo','Word')}</th><th>log₂</th><th>G²</th><th>q (BH)</th></tr></thead><tbody>{filtered.slice(current*15,current*15+15).map(r=><tr key={r.word}><td><button className="verse-link" onClick={()=>setWord(r.word)}>{r.word}</button></td><td>{fmt(r.effect,2)}</td><td>{fmt(r.g,1)}</td><td>{r.q.toExponential(2)}</td></tr>)}</tbody></table></div>
    <div className="study-fields"><button disabled={!current} onClick={()=>setPage(current-1)}>←</button><small>{filtered.length ? current+1 : 0} / {filtered.length ? last+1 : 0}</small><button disabled={current>=last} onClick={()=>setPage(current+1)}>→</button></div>
    {selected && <><h3>{term}</h3><p>{t('Wojaczek / odniesienie','Wojaczek / reference')} · {selected.targetCount} / {selected.referenceCount}　{t('na milion słów','per million words')} · {fmt(selected.targetPm,1)} / {fmt(selected.refPm,1)}　DF · {selected.df} / {selected.refDf}　p = {selected.p.toExponential(3)}</p>
    <p>{t('Zasięg wśród utworów','Prevalence among poems')} · {fmt(dp.df)} ({dp.dfCI?.map(x=>fmt(x)).join('–')})　DP · {fmt(dp.dp)} ({dp.dpCI?.map(x=>fmt(x)).join('–') ?? '—'})</p>
    <small>{t('DP bliskie zeru oznacza rozkład proporcjonalny do długości wierszy. Przedziały 95% z 1000 losowań całych utworów. DP określone w','Near-zero DP means occurrences track poem length. 95% intervals from 1,000 whole-poem resamples. Defined DP draws')} {dp.usable}/1000.</small>
    <div className="barcode" aria-hidden="true">{poems.map(p=><i key={p.id} style={{opacity:count(p,unit,term)?1:.12}}/>)}</div>
    <details open><summary>{t('Konkordancja Wojaczka','Wojaczek concordance')} ({hits.length})</summary><ul>{hits.map(p=><li key={p.id}><button className="verse-link" onClick={()=>inspect(p.id,{unit:representation,term})}>{p.title} · {count(p,unit,term)}</button></li>)}</ul></details></>}
    <button className="verse-link" onClick={download}>{t('Pobierz pełny ranking JSON','Download full ranking JSON')}</button><details><summary>{t('Źródła i metoda','Sources and method')}</summary><p>{t('G² obejmuje cztery komórki tabeli. Korekta BH obejmuje cały wspólny słownik (sumę zbiorów). Efekt używa poprawki 0,5. Źródłem obu reprezentacji jest ten sam polski model spaCy.','G² uses all four contingency cells. BH covers the union vocabulary. Effect sizes use a 0.5 correction. Both samples use the same Polish spaCy model.')}</p>
    <ul>{ref.map(r=><li key={r.url}><a href={r.url}>{r.author} · {r.volume} · {r.title}</a></li>)}</ul></details></section>;
}
