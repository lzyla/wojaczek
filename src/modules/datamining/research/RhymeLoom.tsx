import { useState } from 'react';
import type p5 from 'p5';
import { t } from '../../../services/guide/settings';
import { PlotCanvas } from '../components/p5/PlotCanvas';
import type { Line, rhymes } from './measures';

type Match=ReturnType<typeof rhymes>['matches'][number];
export function RhymeLoom({lines,matches,open}:{lines:Line[];matches:Match[];open:(i:number)=>void}) {
  const [selected,setSelected]=useState(0);
  const current=matches[Math.min(selected,matches.length-1)];
  const count=Math.min(12,lines.length);
  const start=Math.min(lines.length-count,Math.floor(current.i/count)*count);
  const first=Math.max(start,current.j-count+1);
  const y=(line:number,h:number)=>18+(line-first+.5)*(h-36)/count;
  const visible=matches.filter(m=>m.i>=first && m.j<first+count);
  // Cubic control points are shared by rendering and touch hit-testing.
  function curve(m:Match,w:number,h:number){
    const from=y(m.i,h),to=y(m.j,h);
    return [w*.39,from,w*.56,from,w*.44,to,w*.61,to];
  }
  function pick(px:number,py:number,w:number,h:number){
    let best:Match|undefined,dist=24;
    for(const m of visible){
      const c=curve(m,w,h);
      for(let k=0;k<=24;k++){
        const a=k/24,b=1-a;
        const coord=(axis:number)=>b**3*c[axis]+3*b*b*a*c[axis+2]+3*b*a*a*c[axis+4]+a**3*c[axis+6];
        const d=Math.hypot(coord(0)-px,coord(1)-py);
        if(d<dist){dist=d;best=m;}
      }
      const dy=Math.abs(py-y(px<w/2?m.i:m.j,h));
      if((px<w*.39||px>w*.61)&&dy<dist){dist=dy;best=m;}
    }
    if(best)setSelected(matches.indexOf(best));
  }
  function paint(p:p5){
    const w=p.width,h=p.height;
    p.background('#f5ece1');
    p.textFont('Georgia');p.textAlign(p.CENTER,p.CENTER);
    const word=(i:number)=>{
      let text=lines[i].wordEnd??'—';
      while(text.length>1&&p.textWidth(text)>w*.31)text=text.slice(0,-2)+'…';
      return text;
    };
    for(let i=first;i<first+count;i++){
      const yy=y(i,h);
      p.stroke('#d5c9b9');p.strokeWeight(.6);p.line(w*.386,yy,w*.614,yy);
      p.noStroke();p.textSize(Math.min(15,(h-36)/count*.78));
      const left=visible.some(m=>m.i===i),right=visible.some(m=>m.j===i);
      if(!left&&!right){
        p.textSize(10);p.fill('#756a61');p.textAlign(p.CENTER,p.CENTER);p.text(String(i+1),w*.5,yy);continue;
      }
      p.fill(i===current.i?'#752437':'#365f59');p.textAlign(p.RIGHT,p.CENTER);if(left)p.text(word(i),w*.36,yy);
      p.fill(i===current.j?'#752437':'#365f59');p.textAlign(p.LEFT,p.CENTER);if(right)p.text(word(i),w*.64,yy);
    }
    function thread(m:Match,active:boolean){
      const [x0,y0,x1,y1,x2,y2,x3,y3]=curve(m,w,h);
      const color=active?'#8a3248':'#44827c';
      p.noFill();p.stroke(color+'35');p.strokeWeight(active?8:5);p.bezier(x0,y0,x1,y1,x2,y2,x3,y3);
      p.stroke(color);p.strokeWeight(active?2.3:1.4);p.bezier(x0,y0,x1,y1,x2,y2,x3,y3);
      p.fill(active?'#fff3cd':color);p.circle(x0,y0,active?7:4);p.circle(x3,y3,active?7:4);
    }
    for(const m of visible)if(m!==current)thread(m,false);
    thread(current,true);
  }
  return <div className="rhyme-loom">
    <PlotCanvas ratio={Math.max(1.05,Math.min(3.2,15/count))} label={t('Połączenia między rymującymi się wersami','Connections between rhyming lines')} paint={paint} pick={pick}/>
    <label>{t('Para rymowa','Rhyme pair')}<select value={selected} onChange={e=>setSelected(+e.target.value)}>
      {matches.map((m,i)=><option key={i} value={i}>{m.i+1} ↔ {m.j+1} · {lines[m.i].wordEnd} / {lines[m.j].wordEnd}</option>)}</select></label>
    <div className="rhyme-pair-links">{[current.i,current.j].map(i=><button key={i} onClick={()=>open(i)}
      aria-label={t('Przejdź do wersu','Go to line')+' '+(i+1)+' · '+lines[i].wordEnd}><small>{t('Wers','Line')} {i+1}</small>{lines[i].wordEnd} ↗</button>)}</div>
  </div>;
}
