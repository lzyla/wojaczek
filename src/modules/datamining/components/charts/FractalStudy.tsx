import { useMemo, useState, type MouseEvent } from 'react';
import { t } from '../../../../services/guide/settings';
import { FeaturedChart } from '../../research/FeaturedChart';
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
  const [id,setId]=useState('');
  const active=branches.find(b=>b.poem.id===id)??options[0];
  if(!active)return <p>{t('Brak wyników dla drzewa.','No results for the tree.')}</p>;
  function pick(event:MouseEvent<SVGSVGElement>) {
    const screen=event.currentTarget.getScreenCTM();
    if(!screen)return;
    const point=new DOMPoint(event.clientX,event.clientY).matrixTransform(screen.inverse());
    const nearest=branches.reduce((a,b)=>Math.hypot(point.x-b.x,point.y-b.y)<Math.hypot(point.x-a.x,point.y-a.y)?b:a);
    if(Math.hypot(point.x-nearest.x,point.y-nearest.y)<18)setId(nearest.poem.id);
  }
  return <FeaturedChart id="fractal" title={t('Drzewo fraktalne','Fractal tree')}>
    <figure><svg viewBox="-114 -114 228 228" className="fractal-tree" role="img" aria-label={t('Drzewo fraktalne','Fractal tree')+' · '+branches.length} onClick={pick}>
    {[35,65,95].map(r=><circle key={r} r={r} fill="none" stroke="#e1d7c9" strokeWidth=".55"/>)}
    {branches.map(b=><path key={b.poem.id} d={b.path} fill="none" stroke={b.color} strokeWidth=".75" opacity=".8"/>)}
    <path d={active.path} fill="none" stroke="#362324" strokeWidth="1.2"/><circle cx={active.x} cy={active.y} r="2.8" fill="#fffdf8" stroke="#39272a"/>
    </svg><figcaption>{t('Jedna gałąź odpowiada jednemu tekstowi. Długość zależy od liczby słów, rozgałęzienia od wartości H, a kolor od archiwalnej etykiety emocji. Dotknij końcówki lub wybierz tytuł.',
    'Each branch represents one text. Its length depends on word count, its branching on H, and its colour on the archival emotion label. Tap a tip or select a title.')}</figcaption></figure>
    <label>{t('Tekst na drzewie','Text on the tree')}<select value={active.poem.id} onChange={e=>setId(e.target.value)}>
    {options.map(b=><option key={b.poem.id} value={b.poem.id}>{b.poem.title}</option>)}</select></label>
    <p aria-live="polite"><strong>{active.poem.title}</strong> · H = {active.poem.hurst} · DFA α = {active.poem.alpha??'—'} · {t('liczba wersów','lines')} {active.poem.lines}</p>
    {onSelectPoem && <button className="verse-link" onClick={()=>onSelectPoem(active.poem.id)}>{t('Zobacz pomiar tego tekstu','View this text’s measurements')}</button>}
  </FeaturedChart>;
}
