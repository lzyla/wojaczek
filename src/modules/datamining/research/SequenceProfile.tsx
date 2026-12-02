import { ArrowLeft, ArrowRight, Play, Pause } from 'lucide-react';
import { useState, useEffect, type ReactNode } from 'react';
import { FeaturedChart } from './FeaturedChart';
import type { MoreVisualId } from './FeaturedVisuals';
import { PlotCanvas } from '../components/p5/PlotCanvas';
import type p5 from 'p5';
import { t } from '../../../services/guide/settings';

type Props={
  title:string; featureId?:MoreVisualId; unit:string; ends?:[string,string]; values:(number|null)[]; label:(index:number)=>string;
  selected:number; onSelect:(index:number)=>void; children?:ReactNode;
};

// One measured observation per position. Keep missing observations distinct from zero.
export function SequenceProfile({title,featureId,unit,ends,values,label,selected,onSelect,children}:Props) {
  const [playing,setPlaying]=useState(false);
  const verseSequence=featureId==='poem'||featureId==='repeat'||featureId==='boundary'||featureId==='surprisal';
  useEffect(()=>{
    if(!playing)return;
    const stopWhenHidden=()=>{if(document.hidden)setPlaying(false);};
    document.addEventListener('visibilitychange',stopWhenHidden);
    const timer=window.setTimeout(()=>{
      if(document.hidden||selected+1>=values.length)setPlaying(false);
      else onSelect(selected+1);
    },1250);
    return ()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',stopWhenHidden);};
  },[playing,selected,values.length,onSelect]);
  if(!values.length)return null;
  const last=values.length-1, index=Math.max(0,Math.min(selected,last));
  const measured=values.filter((v):v is number=>v!==null && Number.isFinite(v));
  const maximum=Math.max(0,...measured), scale=maximum||1;
  const format=(v:number|null)=>v==null?'—':Number(v.toFixed(2)).toLocaleString(t('pl','en'));
  const readout=label(index)+' · '+unit+' · '+format(values[index]);
  function pick(px:number,_py:number,w:number){
    setPlaying(false);
    const step=(w-50)/values.length;
    onSelect(Math.max(0,Math.min(last,Math.floor((px-36)/step))));
  }
  function paint(p:p5,progress:number){
    p.background('#f5f0e5');
    const w=p.width,h=p.height,base=h-24,top=18,step=(w-50)/values.length;
    const x=(i:number)=>36+(i+.5)*step, y=(v:number)=>base-v/scale*(base-top);
    p.textFont('monospace');p.textSize(10);
    for(const tick of [0,.5,1]){
      const yy=y(tick*scale);
      p.stroke('#cfc8ba');p.strokeWeight(.6);p.line(34,yy,w-12,yy);
      if(tick!==.5 && (maximum>0||tick===0)){
        p.noStroke();p.fill('#645b4e');p.textAlign(p.RIGHT);p.text(format(tick*scale),30,yy+3);
      }
    }
    // Break the silhouette at unmeasured positions; horizontal steps preserve discrete observations.
    let first=0;
    while(first<values.length){
      if(values[first]==null){
        const xx=x(first);p.stroke('#847f74');p.line(xx-2,base-3,xx+2,base+1);p.line(xx+2,base-3,xx-2,base+1);
        first++;continue;
      }
      let end=first+1;
      while(end<values.length&&values[end]!=null)end++;
      for(let layer=5;layer>=1;layer--){
        const inks=['#36645f','#4a7770','#658b7e','#94ad96','#bdc8aa'];
        p.noStroke();p.fill(inks[layer-1]);p.beginShape();
        p.vertex(x(first)-step/2,base);
        for(let i=first;i<end;i++){
          const yy=y(values[i]!*layer/5);
          p.vertex(x(i)-step/2,yy);p.vertex(x(i)+step/2,yy);
        }
        p.vertex(x(end-1)+step/2,base);p.endShape(p.CLOSE);
      }
      first=end;
    }
    p.stroke('#a1493d');p.strokeWeight(1.2);p.line(x(index),top-6,x(index),base+5);
    const yy=values[index]==null?base:y(values[index]!);
    if(progress<1){p.noFill();p.stroke(163,73,61,(1-progress)*125);p.circle(x(index),yy,10+12*progress);p.stroke('#a1493d');}
    p.fill('#f9efce');p.circle(x(index),yy,9);p.noStroke();p.fill('#a1493d');p.circle(x(index),yy,4);
    p.fill('#645b4e');p.textAlign(p.LEFT);p.text(String(ends?.[0]??1),34,h-7);
    if(last>0){p.textAlign(p.RIGHT);p.text(String(ends?.[1]??values.length),w-12,h-7);}
  }
  return <FeaturedChart id={featureId} title={title} showTitle={false}><figure className="sequence-profile">
    <figcaption><strong>{title}</strong><span>{unit}</span></figcaption>
    <PlotCanvas ratio={2.25} label={title} paint={paint} pick={pick} pulseKey={index} scrub/>
    <div className="sequence-controls"><button type="button" disabled={!index} aria-label={t('Poprzednia pozycja','Previous position')} onClick={()=>{setPlaying(false);onSelect(index-1);}}><ArrowLeft size={17}/></button>
      <output aria-live="polite">{readout}</output>
      <button type="button" disabled={index===last} aria-label={t('Następna pozycja','Next position')} onClick={()=>{setPlaying(false);onSelect(index+1);}}><ArrowRight size={17}/></button></div>
    {values.some(v=>v===null) && <small>{t('× oznacza brak pomiaru.','× indicates a missing measurement.')}</small>}
    {verseSequence&&last>0&&<button type="button" className="verse-play" aria-pressed={playing} onClick={()=>{
      if(!playing&&index===last)onSelect(0);
      setPlaying(!playing);
    }}>{playing?<Pause size={15}/>:<Play size={15}/>} {playing?t('Zatrzymaj przebieg','Pause sequence'):t('Odtwórz wers po wersie','Play line by line')}</button>}
    {children&&<div className="sequence-source" onClickCapture={()=>setPlaying(false)}>{children}</div>}
  </figure></FeaturedChart>;
}
