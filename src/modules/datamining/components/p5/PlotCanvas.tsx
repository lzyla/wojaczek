import { useEffect, useRef, useState, type PointerEvent } from 'react';
import type p5 from 'p5';
import { t } from '../../../../services/guide/settings';

type PlotProps = {
  label:string;
  ratio:number;
  paint:(p:p5,progress:number)=>void;
  pulseKey?:string|number;
  pick?:(x:number,y:number,width:number,height:number)=>void;
  scrub?:boolean;
  className?:string;
};

/** A single responsive instance per plot. Data and selection redraw the existing canvas. */
export function PlotCanvas(props:PlotProps) {
  const host=useRef<HTMLDivElement>(null);
  const latest=useRef(props);
  const began=useRef(0);
  const refresh=useRef<()=>void>(()=>{});
  const gesture=useRef<{x:number;y:number;horizontal:boolean}|null>(null);
  const [failed,setFailed]=useState(false);
  useEffect(()=>{
    if(latest.current.pulseKey!==props.pulseKey)began.current=performance.now();
    latest.current=props;
    refresh.current();
  },[props]);

  useEffect(()=>{
    const element=host.current!;
    let disposed=false,ready=false,view=false,frame=0;
    let instance:p5|undefined;
    function schedule(){
      if(disposed||!ready||!view||frame)return;
      frame=requestAnimationFrame(()=>{
        frame=0;
        const p=instance;
        if(!p||!element.clientWidth)return;
        const width=element.clientWidth,height=Math.max(1,Math.round(width/latest.current.ratio));
        if(p.width!==width||p.height!==height)p.resizeCanvas(width,height,true);
        p.redraw();
      });
    }
    refresh.current=schedule;
    let started=false;
    const visibility=new IntersectionObserver(async ([entry])=>{
      view=entry.isIntersecting;
      if(!view||started){schedule();return;}
      started=true;
      try{
        const {default:P5}=await import('./plotRuntime');
        if(disposed)return;
        instance=new P5(p=>{
          p.setup=()=>{
            if(disposed)return;
            p.pixelDensity(Math.min(window.devicePixelRatio||1,2));
            const width=Math.max(1,element.clientWidth);
            const canvas=p.createCanvas(width,Math.round(width/latest.current.ratio));
            canvas.elt.setAttribute('aria-hidden','true');
            p.noLoop();
            ready=true;began.current=performance.now();
            schedule();
          };
          p.draw=()=>{
            if(disposed||!ready)return;
            p.push();
            const animate=latest.current.pulseKey!==undefined && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            const progress=animate?Math.min(1,(performance.now()-began.current)/440):1;
            latest.current.paint(p,progress);
            if(progress<1)schedule();
            p.pop();
          };
        },element);
      }catch{if(!disposed)setFailed(true);}
    },{rootMargin:'100px'});
    const size=new ResizeObserver(schedule);
    size.observe(element);
    visibility.observe(element);
    return ()=>{
      disposed=true;
      refresh.current=()=>{};
      visibility.disconnect();
      size.disconnect();
      cancelAnimationFrame(frame);
      instance?.remove();
    };
  },[]);

  function pick(event:PointerEvent<HTMLDivElement>){
    const bounds=event.currentTarget.getBoundingClientRect();
    props.pick?.(event.clientX-bounds.left,event.clientY-bounds.top,bounds.width,bounds.height);
  }
  return <div ref={host} className={'p5-plot '+(props.className??'')} style={{aspectRatio:props.ratio}}
    role="img" aria-label={props.label}
    onPointerDown={event=>{if(event.isPrimary && event.button===0)gesture.current={x:event.clientX,y:event.clientY,horizontal:false};}}
    onPointerMove={event=>{
      const start=gesture.current;
      if(!start||!props.scrub||!event.isPrimary)return;
      const dx=Math.abs(event.clientX-start.x),dy=Math.abs(event.clientY-start.y);
      if(!start.horizontal && dy>7 && dy>dx){gesture.current=null;return;}
      if(dx>5)start.horizontal=true;
      if(start.horizontal)pick(event);
    }}
    onPointerUp={event=>{
      const start=gesture.current;
      gesture.current=null;
      if(start && (start.horizontal||Math.hypot(event.clientX-start.x,event.clientY-start.y)<12))pick(event);
    }}
    onPointerCancel={()=>{gesture.current=null;}} onPointerLeave={()=>{gesture.current=null;}}>
    {failed&&<span>{t('Rysunek jest niedostępny. Wyniki znajdziesz pod wykresem.','Drawing unavailable. Results are listed below the plot.')}</span>}
  </div>;
}
