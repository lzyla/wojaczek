import { useMemo, useState } from 'react';
import { t } from '../../../../services/guide/settings';
import { FeaturedChart } from '../../research/FeaturedChart';
import { PlotCanvas } from '../p5/PlotCanvas';
import { ZoomIn, ZoomOut } from 'lucide-react';
import type p5 from 'p5';
import { treeGeometry, type BranchRecord } from '../../research/fractalGeometry';

export type ScalePoint={logWin:number;logFluc:number};
export function ScalingPlot({points}:{points?:ScalePoint[]}) {
  const values=(points??[]).filter(p=>Number.isFinite(p.logWin)&&Number.isFinite(p.logFluc)).sort((a,b)=>a.logWin-b.logWin);
  if(values.length<2)return <p>{t('Za mało skal do wykresu DFA.','Too few scales for a DFA plot.')}</p>;
  const xs=values.map(p=>p.logWin), ys=values.map(p=>p.logFluc);
  const x=(v:number)=>44+240*(v-xs[0])/(xs.at(-1)!-xs[0]||1);
  const ymin=Math.min(...ys), ymax=Math.max(...ys);
  const y=(v:number)=>101-85*(v-ymin)/(ymax-ymin||1);
  return <figure><svg className="research-chart" viewBox="0 0 310 136" role="img" aria-label={t('Skalowanie DFA','DFA scaling')}>
    <path d="M42 12V103H286" stroke="#766961" fill="none"/>
    <polyline points={values.map(p=>x(p.logWin)+','+y(p.logFluc)).join(' ')} stroke="#7d3439" strokeWidth="2" fill="none"/>
    {values.map(p=><circle key={p.logWin} cx={x(p.logWin)} cy={y(p.logFluc)} r="3" fill="#723036"/>)}
    <g fill="#4a413e" fontSize="11"><text x="4" y="13">ln F</text><text x="4" y="30">{ymax.toFixed(1)}</text><text x="4" y="102">{ymin.toFixed(1)}</text>
    <text x="40" y="120">{xs[0].toFixed(1)}</text><text x="270" y="120">{xs.at(-1)!.toFixed(1)}</text><text x="144" y="128">ln n</text></g>
  </svg><figcaption>{t('Każdy punkt odpowiada jednej długości okna n. Fluktuację F po usunięciu trendu pokazano na skali logarytmicznej obu osi.',
  'Each point represents one window length n. The fluctuation F after detrending is plotted on logarithmic axes.')}</figcaption></figure>;
}

export function FractalTree({poems,onSelectPoem}:{poems:BranchRecord[];onSelectPoem?:(id:string)=>void}) {
  const branches=useMemo(()=>treeGeometry(poems),[poems]);
  const options=useMemo(()=>[...branches].sort((a,b)=>a.poem.title.localeCompare(b.poem.title,'pl')),[branches]);
  const [id,setId]=useState('sezon');
  const [zoom,setZoom]=useState(false);
  const active=branches.find(b=>b.poem.id===id)??options[0];
  if(!active)return <p>{t('Brak wyników dla drzewa.','No results for the tree.')}</p>;
  const scale=(w:number)=>w/(zoom?110:202);
  function origin(w:number,h:number){
    const s=scale(w);
    return {x:w/2-(zoom?active.x*s*.78:0),y:h/2-(zoom?active.y*s*.78:0)};
  }
  function pick(px:number,py:number,w:number,h:number){
    const center=origin(w,h),s=scale(w);
    const x=(px-center.x)/s,y=(py-center.y)/s;
    const distance=(b:typeof active)=>Math.hypot(x-b.x,y-b.y);
    const nearest=branches.reduce((a,b)=>distance(a)<distance(b)?a:b);
    if(distance(nearest)*s<=24)setId(nearest.poem.id);
  }
  function paint(p:p5,progress:number){
    p.background('#1b252b');
    const s=scale(p.width),center=origin(p.width,p.height);
    p.translate(center.x,center.y);p.scale(s);
    p.noFill();p.strokeWeight(.35);
    const longest=Math.max(1,...branches.map(b=>b.poem.wordCount??0));
    for(const n of [50,200,500]){
      if(n>longest)continue;
      const r=18+70*Math.sqrt(n/longest);
      p.stroke('#414a4c');p.circle(0,0,r*2);
    }
    function branch(b:typeof active,highlight:boolean){
      const [a,c,d,e]=b.stem;
      p.noFill();p.stroke(highlight?'#fff5cf':b.color+(zoom?'66':'9c'));
      p.strokeWeight(highlight?1.15:.42);
      p.bezier(a[0],a[1],c[0],c[1],d[0],d[1],e[0],e[1]);
      for(const f of b.forks)p.line(f.x,f.y,f.tx,f.ty);
    }
    for(const b of branches)branch(b,false);
    branch(active,true);
    p.fill('#1b252b');p.stroke('#fff1bd');p.strokeWeight(.8/s);p.circle(active.x,active.y,13/s);
    if(progress<1){p.noFill();p.stroke(255,235,172,140*(1-progress));p.circle(active.x,active.y,(14+24*progress)/s);}
    p.noStroke();p.fill('#fff1bd');p.circle(active.x,active.y,5/s);
  }
  const ZoomIcon=zoom?ZoomOut:ZoomIn;
  return <FeaturedChart id="fractal" title={t('Drzewo fraktalne','Fractal tree')}>
    <figure className="tree-figure"><div className="tree-stage">
      <PlotCanvas className="tree-canvas" ratio={1} label={t('Drzewo fraktalne','Fractal tree')+' · '+branches.length} paint={paint} pick={pick} pulseKey={active.poem.id}/>
      <button type="button" className="tree-zoom" aria-pressed={zoom} aria-label={t('Zbliżenie gałęzi','Branch close-up')} onClick={()=>setZoom(!zoom)}><ZoomIcon size={18}/></button>
      </div>
      <div className="tree-readout" aria-live="polite"><strong>{active.poem.title}</strong><span>H = {active.poem.hurst}　·　DFA α = {active.poem.alpha??'—'}</span></div>
      <figcaption>{t('Jedna gałąź odpowiada jednemu tekstowi. Długość zależy od liczby słów, rozgałęzienia od wartości H, a kolor od archiwalnej etykiety emocji. Dotknij końcówki lub wybierz tytuł.',
    'Each branch represents one text. Its length depends on word count, its branching on H, and its colour on the archival emotion label. Tap a tip or select a title.')}</figcaption></figure>
    <label>{t('Tekst na drzewie','Text on the tree')}<select value={active.poem.id} onChange={e=>setId(e.target.value)}>
    {options.map(b=><option key={b.poem.id} value={b.poem.id}>{b.poem.title}</option>)}</select></label>
    <p>{t('Liczba wersów','Lines')} · {active.poem.lines}　{t('Liczba słów','Words')} · {active.poem.wordCount??'—'}　{active.poem.emotion}</p>
    {onSelectPoem && <button className="verse-link" onClick={()=>onSelectPoem(active.poem.id)}>{t('Zobacz pomiar tego tekstu','View this text’s measurements')}</button>}
  </FeaturedChart>;
}
