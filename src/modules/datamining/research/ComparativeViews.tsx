import { useState } from 'react';
import { t } from '../../../services/guide/settings';
import { volumes } from '../../literature/volumes';
import { FeaturedChart } from './FeaturedChart';
import { SequenceProfile } from './SequenceProfile';
import { Dataset, fmt } from './ComparativeData';
import { useResearchFile } from './data';
import type { Profile, Line } from './measures';
import type { Representation } from './keyness';

const featureNames:Record<string,string> = {
  'words/line':t('Słowa na wers','Words per line'), 'words SD':t('Zmienność liczby słów','Word count SD'),
  'syllables/line':t('Sylaby na wers','Syllables per line'), 'syllables SD':t('Zmienność liczby sylab','Syllable count SD'),
  punctuation:t('Interpunkcja końcowa','End punctuation'),crossing:t('Przecięcia granic wersów','Line boundary crossings'),
  negation:t('Udział lematu „nie”','Proportion of lemma „nie”'),
};
type Values=(number|null)[];
type Diversity=Record<Representation,{poems:Record<string,Values[]>;groups:Record<string,{micro:Values[];macro:Values;ci:(number[]|null)[];eligible:number[]}>}>;
const metricNames=['N',t('Typy','Types'),'TTR','MTLD','HD-D₂₅','MATTR₂₅'];
export function DiversityStudy({id,group}:{id:string;group:string}) {
  const [unit,setUnit]=useState<Representation>('forms');
  const [measure,setMeasure]=useState(2),[portion,setPortion]=useState(3);
  return <Dataset<Diversity> file="diversity">{data=>{
    const sample=data[unit].poems[id],aggregate=data[unit].groups[group||'*'];
    return <><h2>{t('Różnorodność leksykalna','Lexical diversity')}</h2>
      <label>{t('Reprezentacja słownictwa','Vocabulary representation')}<select value={unit} onChange={e=>setUnit(e.target.value as Representation)}><option value="forms">{t('Formy','Forms')}</option><option value="lemmas">{t('Lematy','Lemmas')}</option></select></label>
      <p>{t('Średnia utworowa daje każdemu kwalifikującemu się tekstowi równą wagę. Agregacja tokenowa zachowuje kolejność i łączy teksty w wybranym zakresie.','The poem mean weights eligible texts equally. Pooled scores concatenate texts in scope order.')}</p>
      <div className="study-scroll"><table><thead><tr>{[t('Miara','Measure'),t('Wiersz','Poem'),t('Połączone teksty','Pooled texts'),t('Średnia utworowa [95%]','Poem mean [95%]'),t('Liczba tekstów','Eligible texts')].map(x=><th key={x}>{x}</th>)}</tr></thead>
      <tbody>{metricNames.map((name,j)=><tr key={name}><th>{name}</th><td>{fmt(sample[3][j],j<2?0:3)}</td><td>{fmt(aggregate.micro[3][j],j<2?0:3)}</td><td>{fmt(aggregate.macro[j])} [{aggregate.ci[j]?.map(v=>fmt(v)).join('–')??'—'}]</td><td>{aggregate.eligible[j]}</td></tr>)}</tbody></table></div>
      <h3>{t('Co zmienia skrócenie wiersza?','What changes when the poem is shortened?')}</h3>
      <label>{t('Miara na wykresie','Plotted measure')}<select value={measure} onChange={e=>setMeasure(+e.target.value)}>{metricNames.slice(2).map((name,i)=><option key={name} value={i+2}>{name}</option>)}</select></label>
      <SequenceProfile featureId="diversity" title={t('Różnorodność a długość próbki','Diversity by sample length')} unit={metricNames[measure]}
        values={sample.map(row=>row[measure])} selected={portion} onSelect={setPortion} ends={['25%','100%']} label={i=>(25*(i+1))+'% · N = '+sample[i][0]}/>
      <div className="study-scroll"><table><thead><tr><th>%</th>{metricNames.map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{sample.map((row,i)=><tr key={i}><th>{25*(i+1)}</th>{row.map((v,j)=><td key={j}>{fmt(v,j<2?0:3)}</td>)}</tr>)}</tbody></table></div>
      <details><summary>{t('Stabilność w korpusie','Corpus stability')}</summary><p>{t('Mediana bezwzględnej zmiany względnej po skróceniu do 25% długości, wśród tekstów z wynikiem wszystkich miar.', 'Median absolute relative change after truncation to 25% length, among texts with all measures defined.')}</p>
        {(()=>{const eligible=Object.values(data[unit].poems).filter(rows=>rows.every(r=>r.every(v=>v!=null)));
          const median=(values:number[])=>{const a=values.sort((x,y)=>x-y),n=a.length;return n?(a[Math.floor(n/2)]+a[Math.floor((n-1)/2)])/2:null;};
          return <p>n = {eligible.length} · {metricNames.slice(2).map((name,k)=>name+' '+fmt(median(eligible.map(r=>100*Math.abs(r[0][k+2]!/r[3][k+2]!-1))),1)+'%').join(' · ')}</p>;
        })()}</details>
      <small>{t('HD-D wymaga 25 słów. MATTR w oknie 25 i dwukierunkowe MTLD (próg 0,72) pokazujemy od 50 słów. Kreska oznacza za małą próbę lub nieokreśloną miarę. Przedziały średniej pochodzą z 1000 losowań wierszy.','HD-D requires 25 words. MATTR with window 25 and bidirectional MTLD (threshold 0.72) require 50. A dash means insufficient data or an undefined score. Mean intervals use 1,000 poem resamples.')}</small></>;
  }}</Dataset>;
}

type LanguageAudit={aggregates:Record<string,{tokens:number;poems:number;micro:number[];macro:number[]}>;comparison:{n:number;heldout:number[];in_sample:number[]}[]};
type Prediction={excluded:string[];training:number;globalLines:number[][][];local:Record<string,{training:number;lines:number[][][]}>};
export function PredictionStudy({id,group}:{id:string;group:string}) {
  const [order,setOrder]=useState(1),[lineNo,setLineNo]=useState(0);
  const source=useResearchFile<Line[]>('poems/'+id);
  return <Dataset<Prediction> file={'surprisal/'+id}>{data=>{
    if(!source.data) return <p>{source.failed?<button onClick={source.retry}>{t('Ponów pobieranie tekstu','Reload text')}</button>:'…'}</p>;
    const lines=source.data, localGroup=group||Object.keys(data.local)[0], local=data.local[localGroup];
    const chosen=Math.min(lineNo,lines.length-1);
    const total=(scores:number[][])=>scores.reduce((s,w)=>s+w[order],0);
    const words=lines[chosen].tokens.filter(w=>w.word), bits=data.globalLines[chosen], summed=total(bits);
    const bytes=words.reduce((s,w)=>s+new TextEncoder().encode(w.form.toLowerCase()).length+1,0);
    return <><h2>{t('Przewidywalność języka','Language surprisal')}</h2><label>{t('Model przyczynowy','Causal model')}<select value={order} onChange={e=>setOrder(Number(e.target.value))}><option value={0}>{t('Kontekst 1 bajtu','1-byte context')}</option><option value={1}>{t('Kontekst 3 bajtów','3-byte context')}</option></select></label>
      <p>{t('Wybierz wers. Wynik to liczba bitów potrzebnych do przewidzenia słów z poprzedzających je bajtów. Dodatnia różnica oznacza większe zaskoczenie w modelu tomu.','Choose a line. Scores measure the bits needed to predict words from preceding bytes. A positive difference means greater surprisal for the volume model.')}</p>
      <p>{t('Model całego korpusu','Corpus model')} · {data.training}　{local?localGroup+' · '+local.training:t('Brak przypisania do tomu','No volume assignment')}</p>
      <SequenceProfile featureId="surprisal" title={t('Zaskoczenie w kolejnych wersach','Surprisal across lines')} unit={t('bity na słowo','bits per word')}
        selected={chosen} onSelect={setLineNo} label={i=>t('Wers','Line')+' '+(i+1)}
        values={data.globalLines.map(scores=>scores.length?total(scores)/scores.length:null)}/>
      <blockquote>{lines[chosen].text}</blockquote>
      <p>{t('Słowa / bajty / bajty na słowo','Words / bytes / bytes per word')} · {words.length} / {bytes} / {fmt(words.length?bytes/words.length:null,2)}　Σ bit · {fmt(summed,2)}　{t('Bity na bajt','Bits per byte')} · {fmt(bytes?summed/bytes:null)}
     　{t('Bity na słowo · globalnie / lokalnie / różnica','Bits per word · global / local / difference')} · {fmt(words.length?summed/words.length:null)} / {fmt(words.length&&local?total(local.lines[chosen])/words.length:null)} / {fmt(words.length&&local?(total(local.lines[chosen])-summed)/words.length:null)}</p>
      <div className="study-scroll"><table><thead><tr><th>{t('Słowo','Word')}</th><th>{t('Cały korpus','Corpus')}</th><th>{t('Tom','Volume')}</th><th>Δ bit</th></tr></thead><tbody>{words.map((w,i)=>{
        const value=bits[i][order],other=local?.lines[chosen][i][order];
        return <tr key={i}><td>{w.form}</td><td style={{background:'rgba(165,65,41,'+Math.min(.5,value/100)+')'}}>{fmt(value,2)}</td><td>{fmt(other,2)}</td><td>{fmt(other==null?null:other-value,2)}</td></tr>;
      })}</tbody></table></div>
      <details><summary>{t('Agregacja i test pamięci modelu','Aggregation and memorisation check')}</summary>
        <Dataset<LanguageAudit> file="language-validation">{audit=><><ul>{['*',...(local?[localGroup]:[])].map(g=>{
          const a=audit.aggregates[g];return <li key={g}>{g==='*'?t('Cały korpus','Corpus'):g} · {a.poems} / {a.tokens} · {t('bity na słowo łącznie / średnia utworowa','pooled bits per word / poem mean')} · {fmt(a.micro[order])} / {fmt(a.macro[order])}</li>;
        })}</ul><p>{t('Kontrola na co trzynastym tekście. Bity na słowo przy włączeniu tekstu do treningu / po wyłączeniu tekstu i bliskich przekazów','Every thirteenth text was scored with the test text in training / with the text and near duplicates held out (bits per word)')} · {(['in_sample','heldout'] as const).map(k=>fmt(audit.comparison.reduce((s,p)=>s+p[k][order],0)/audit.comparison.reduce((s,p)=>s+p.n,0))).join(' / ')} · n = {audit.comparison.length}.</p></>}</Dataset></details>
      <details><summary>{t('Kontekst i kontrola przecieku','Context and leakage controls')}</summary><p>{t('Byte-LM v1. Dwa modele interpolowane, kontekst do 1 lub 3 poprzednich bajtów. Tokenizer UTF-8 v1 koduje małe litery i spację po słowie. Kontekst przechodzi przez granice wersów. Z treningu wyłączono badany tekst i bliskie przekazy. Lista wyłączeń','Byte-LM v1. Two interpolated models condition on up to 1 or 3 prior bytes. UTF-8 v1 encodes lowercased words plus a space. Context continues across lines. Training excludes the test poem and near duplicates. Excluded records')} · {data.excluded.join(', ')}.</p></details></>;
  }}</Dataset>;
}

type Period={name:string;slope:number;p:number;q:number;points:{volume:string;year:number;n:number;mean:number;ci:number[]}[]};
export function ChronologyStudy() {
  const [axis,setAxis]=useState(0),[volume,setVolume]=useState(0);
  return <Dataset<Period[]> file="chronology">{rows=>{
    const row=rows[axis], max=Math.max(...row.points.map(p=>p.ci[1]))||1;
    const px=(year:number)=>12+(year-1969)*275/47, py=(v:number)=>98-v*90/max;
    return <><h2>{t('Chronologia publikacji','Publication chronology')}</h2><p>{t('Oś pokazuje rok wydania tomu. Dwa tomy ukazały się w 1972 roku. Zbiór bez roku pominięto. Trend obejmuje również decyzje pośmiertnych wydawców.','The axis uses volume publication years. Two volumes appeared in 1972. The undated section is omitted. The trend also reflects posthumous editorial decisions.')}</p>
      <label>{t('Cecha w czasie','Feature over time')}<select value={axis} onChange={e=>setAxis(+e.target.value)}>{rows.map((r,i)=><option value={i} key={r.name}>{featureNames[r.name]}</option>)}</select></label>
      <FeaturedChart id="chronology" title={t('Oś czasu tomów','Volume timeline')}><svg viewBox="0 0 300 123" className="research-chart" role="img" aria-label={t('Średnie i przedziały 95% według roku wydania','Means and 95% intervals by publication year')}>
        <polyline fill="none" stroke="#92524b" points={row.points.map(p=>[px(p.year),py(p.mean)].join(',')).join(' ')}/>{row.points.map((p,i)=><g key={p.volume} onClick={()=>setVolume(i)}><line stroke="#632523" x1={px(p.year)} x2={px(p.year)} y1={py(p.ci[0])} y2={py(p.ci[1])}/><circle fill="transparent" r="9" cx={px(p.year)} cy={py(p.mean)}/><circle fill={i===volume?'#792c39':'#577971'} cx={px(p.year)} cy={py(p.mean)} r={i===volume?4:3}><title>{p.volume}</title></circle></g>)}<g fontSize="9" fill="#584c44">{[1969,1999,2016].map(year=><text key={year} x={px(year)} y="117" textAnchor="middle">{year}</text>)}</g></svg>
      <label>{t('Tom na osi czasu','Volume on the timeline')}<select value={volume} onChange={e=>setVolume(+e.target.value)}>{row.points.map((p,i)=><option key={p.volume} value={i}>{p.volume}</option>)}</select></label>
      <p aria-live="polite">{featureNames[row.name]} · {fmt(row.points[volume].mean)}　95% [{row.points[volume].ci.map(v=>fmt(v)).join('–')}] · n = {row.points[volume].n}</p></FeaturedChart>
      <ul>{row.points.map(p=><li key={p.volume}>{p.volume} · n={p.n} · {fmt(p.mean)} [{p.ci.map(x=>fmt(x)).join('–')}]</li>)}</ul>
      <p>{t('Zmiana na rok publikacji','Change per publication year')} · {fmt(row.slope,5)}　p = {fmt(row.p,4)}　q = {fmt(row.q,4)}.</p><small>{t('Dwustronny test 9999 permutacji. BH dla trzech cech. Przedziały 95% z 1000 losowań utworów w tomie.','Two-sided test with 9,999 permutations. BH for three features. 95% intervals from 1,000 within-volume poem resamples.')}</small></>;
  }}</Dataset>;
}

type Relative=Record<string,{cluster:number;stability:number;pairs:[string,number,number][]}>;
export function RelationsStudy({id,all,inspect}:{id:string;all:Profile[];inspect:(id:string)=>void}) {
  return <Dataset<Relative> file="profiles">{results=>{
    const title=(i:string)=>all.find(p=>p.id===i)?.title??i;
    const row=results[id];
    return <><h2>{t('Relacyjne profile wierszy','Relational poem profiles')}</h2>
      <p>{t('Podobieństwo relacyjne mierzy, czy dwa wiersze przypominają te same pozostałe utwory. Punktem wyjścia jest 24-wymiarowa reprezentacja lematów LSA. Dotknij tytułu na wykresie, aby sprawdzić wiersz.','Relational similarity measures whether two poems resemble the same other poems. It starts with a 24-dimensional latent semantic representation of lemmas. Tap a title on the chart to inspect the poem.')}</p>
      <p>{t('Grupa','Cluster')} {row.cluster}/8　{t('Stabilność pierwszych 10 sąsiadów po losowaniu cech','Top-ten neighbour stability under feature resampling')} · {fmt(row.stability*100,1)}%</p>
      <FeaturedChart id="relations" title={t('Dwie miary podobieństwa','Two measures of similarity')} showTitle={false}><figure className="neighbor-plot"><figcaption><strong>{t('Dwie miary podobieństwa','Two measures of similarity')}</strong>
        <span><i className="direct-dot"/> {t('bezpośrednie','direct')}　<i className="relative-dot"/> {t('relacyjne','relational')}</span></figcaption>
        <div className="neighbor-axis"><span>−1</span><span>0</span><span>1</span></div>
        {row.pairs.map(([other,d,r])=><button key={other} onClick={()=>inspect(other)}><span>{title(other)}</span>
          <span className="neighbor-track" aria-hidden="true"><i className="neighbor-link" style={{left:(1+Math.min(d,r))*50+'%',width:Math.abs(r-d)*50+'%'}}/>
            <i className="direct-dot" style={{left:(1+d)*50+'%'}}/><i className="relative-dot" style={{left:(1+r)*50+'%'}}/></span>
          <small>{fmt(d)} / {fmt(r)}</small></button>)}</figure></FeaturedChart>
      <details><summary>{t('Utwory z tej grupy','Other poems in this cluster')}</summary><ul>{all.filter(p=>results[p.id].cluster===row.cluster).map(p=><li key={p.id}><button className="verse-link" onClick={()=>inspect(p.id)}>{p.title}</button></li>)}</ul></details></>;
  }}</Dataset>;
}

type PCA={features:string[];loadings:number[][];intervals:number[][][];variance:number[];length:number[];scores:Record<string,number[]>};
export function AxesStudy({poems,id,inspect}:{poems:Profile[];id:string;inspect:(id:string)=>void}) {
  return <Dataset<PCA> file="pca">{d=>{
    const extent=Math.max(1,...Object.values(d.scores).flat().map(Math.abs));
    const x=(v:number)=>150+v*133/extent,y=(v:number)=>100-v*90/extent;
    function pickPoem(event:React.MouseEvent<SVGSVGElement>) {
      const matrix=event.currentTarget.getScreenCTM();
      if(!matrix)return;
      let distance=22,nearest='';
      for(const p of poems){
        const [a,b]=d.scores[p.id];
        const at=new DOMPoint(x(a),y(b)).matrixTransform(matrix);
        const delta=Math.hypot(event.clientX-at.x,event.clientY-at.y);
        if(delta<distance){distance=delta;nearest=p.id;}
      }
      if(nearest)inspect(nearest);
    }
    return <><h2>{t('Osie poetyki · PCA','Poetic dimensions · PCA')}</h2><p>{t('Punkty oznaczają wiersze z wyboru na dwóch osiach wyznaczonych dla całego korpusu. Wektory wskazują kierunki cech. Kliknij punkt, aby otworzyć tekst.','Points are selected poems projected onto two axes fitted across the corpus. Vectors indicate feature directions. Select a point to open its poem.')}</p>
      <FeaturedChart id="pca" title={t('Wiersze na osiach PCA','Poems on PCA axes')}><svg className="research-chart" viewBox="0 0 300 200" onClick={pickPoem} role="img" aria-label={t('Wiersze na osiach PCA','Poems on PCA axes')}><path d="M5 100H295M150 5V195" fill="none" stroke="#bbb"/>
        {d.features.map((f,j)=><line key={f} x1={150} y1={100} x2={150+d.loadings[0][j]*125} y2={100-d.loadings[1][j]*90} stroke="#396979"><title>{featureNames[f]??f}</title></line>)}
        {poems.map(p=><circle key={p.id} cx={x(d.scores[p.id][0])} cy={y(d.scores[p.id][1])} r={p.id===id?4:2.5} fill={p.id===id?'#222':'#9b433a'}><title>{p.title}</title></circle>)}</svg>
      <p>{t('Współrzędne wybranego wiersza','Selected poem coordinates')} · {d.scores[id].map(v=>fmt(v)).join(' / ')}</p>
      <button className="verse-link" onClick={()=>inspect(id)}>{t('Zbadaj zaznaczony wiersz','Inspect the highlighted poem')}</button></FeaturedChart>
      <ul>{d.variance.map((v,k)=><li key={k}>PC{k+1} · {fmt(100*v,1)}% {t('wariancji','variance')} · r(N) = {fmt(d.length[k])}</li>)}</ul>
      <div className="study-scroll"><table><thead><tr><th>{t('Cecha','Feature')}</th><th>PC1 [95%]</th><th>PC2 [95%]</th></tr></thead><tbody>{d.features.map((f,j)=><tr key={f}><th>{featureNames[f]??f}</th>{[0,1].map(k=><td key={k}>{fmt(d.loadings[k][j],2)} [{d.intervals.map(v=>fmt(v[k][j],2)).join('–')}]</td>)}</tr>)}</tbody></table></div>
      <small>{t('Współczynniki osi po standaryzacji. Zakresy stabilności obejmują środkowe 95% z 200 podprób zawierających po 85% wierszy. r(N) to korelacja osi z długością utworu.','Standardised component coefficients. Stability ranges span the middle 95% of 200 subsamples containing 85% of poems. r(N) correlates each axis with text length.')}</small></>;
  }}</Dataset>;
}

type Pair={work_id:string;witnesses:string[];changes:{type:string;a:string;b:string;aLine:number;bLine:number}[]};
const opNames:Record<string,string>={replace:t('Substytucja','Substitution'),insert:t('Dodanie','Insertion'),delete:t('Usunięcie','Deletion'),line:t('Zmieniona pozycja wersu','Changed line position'),punct:t('Interpunkcja','Punctuation'),case:t('Grafia','Case'),move:t('Przestawienie','Transposition')};
function Witness({id,n}:{id:string;n:number}){
  const file=useResearchFile<Line[]>('poems/'+id);
  const volume=volumes.find(v=>v.items.some(i=>i.id===id));
  const page=volume?.items.find(i=>i.id===id)?.page;
  return <section><h4>{id}</h4><small>{volume?<a href={volume.url}>{volume.title}{page?' · s. '+page:''}</a>:t('Transkrypcja czytnika, wydanie nieustalone','Reader transcription, edition unidentified')}</small><blockquote>{file.data?.[n-1]?.text??'…'}</blockquote>
    {file.failed&&<button onClick={file.retry}>{t('Ponów pobieranie','Retry')}</button>}<small>{t('Wers','Line')} {n}</small></section>;
}
export function WitnessStudy(){
  const [pairNo,setPair]=useState(0),[difference,setDifference]=useState(0);
  return <Dataset<Pair[]> file="collation">{pairs=>{
    const pair=pairs[pairNo],diff=pair.changes[difference];
    return <><h2>{t('Kolacja przekazów','Witness collation')}</h2><p>{t('Porównaj zapis dwóch transkrypcji tego samego utworu. Identyfikatory świadków i informacje o wydaniu towarzyszą obu odczytaniom.','Compare two transcriptions of the same work. Each reading has its witness identifier and available edition metadata.')}</p>
      <label>{t('Para przekazów','Witness pair')}<select value={pairNo} onChange={e=>{setPair(+e.target.value);setDifference(0);}}>{pairs.map((p,i)=><option key={p.work_id} value={i}>{p.witnesses.join(' / ')}</option>)}</select></label>
      <FeaturedChart id="collation" title={t('Mapa zmian w przekazach','Witness change map')} showTitle={false}>
      {diff && <figure className="variant-map"><figcaption><strong>{t('Mapa zmian w przekazach','Witness change map')}</strong></figcaption>
        <div>{pair.changes.map((c,i)=><button key={i} aria-pressed={i===difference} onClick={()=>setDifference(i)}><small>{opNames[c.type]} · {c.aLine} → {c.bLine}</small>
          <span><del>{c.a||'∅'}</del><span aria-hidden="true"> → </span><ins>{c.b||'∅'}</ins></span></button>)}</div></figure>}
      {diff ? <label>{t('Miejsce różnicy','Difference to inspect')}<select value={difference} onChange={e=>setDifference(+e.target.value)}>{pair.changes.map((c,i)=><option key={i} value={i}>{i+1}. {opNames[c.type]} · {c.aLine}/{c.bLine}</option>)}</select></label>:<p>{t('W wyrównaniu słów i interpunkcji nie wykryto różnic.','The word and punctuation alignment found no differences.')}</p>}</FeaturedChart>
      <div className="study-pair">{pair.witnesses.map((id,i)=><Witness key={id} id={id} n={(i?diff?.bLine:diff?.aLine)??1}/>)}</div>
      {diff&&<p>{opNames[diff.type]} · {diff.a||'∅'} → {diff.b||'∅'}</p>}
      <small>{t('Wyrównanie zachowuje wielkość liter, interpunkcję i odsyłacze do wersów. Ustalenie kolejności redakcji wymaga oceny tekstologa.','Alignment retains case, punctuation and source-line references. Establishing the order of revisions requires editorial review.')}</small></>;
  }}</Dataset>;
}
