import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { t } from '../../../services/guide/settings';
import type { FeaturedId } from './FeaturedVisuals';

export const FeaturedContext=createContext<{id:FeaturedId;back:()=>void}|null>(null);

// The chart may arrive after its data. Focus it only once it is actually mounted.
export function FeaturedChart({id,title,children,showTitle=true}:{id?:FeaturedId;showTitle?:boolean;title:string;children:ReactNode}) {
  const active=useContext(FeaturedContext);
  const selected=active!==null && active.id===id;
  const region=useRef<HTMLElement>(null);
  useEffect(()=>{
    if(!selected)return;
    const frame=requestAnimationFrame(()=>{
      region.current?.focus({preventScroll:true});
      region.current?.scrollIntoView({block:'start'});
    });
    return ()=>cancelAnimationFrame(frame);
  },[selected]);
  if(!selected)return <>{children}</>;
  return <section className="featured-chart" ref={region} tabIndex={-1} aria-label={title}>
    <button className="back-to-picks" onClick={active.back}><ArrowLeft size={15}/>{t('Wróć do wizualizacji','Back to visualisations')}</button>
    {showTitle && <h3>{title}</h3>}{children}
  </section>;
}
