import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { MouseEvent, ReactNode } from 'react';
import { FeaturedChart } from './FeaturedChart';
import type { MoreVisualId } from './FeaturedVisuals';
import { t } from '../../../services/guide/settings';

type Props={
  title:string; featureId?:MoreVisualId; unit:string; ends?:[string,string]; values:(number|null)[]; label:(index:number)=>string;
  selected:number; onSelect:(index:number)=>void; children?:ReactNode;
};

// One measured observation per position. Keep missing observations distinct from zero.
export function SequenceProfile({title,featureId,unit,ends,values,label,selected,onSelect,children}:Props) {
  if(!values.length)return null;
  const last=values.length-1, index=Math.max(0,Math.min(selected,last));
  const measured=values.filter((v):v is number=>v!==null && Number.isFinite(v));
  const maximum=Math.max(0,...measured), scale=maximum||1;
  const step=266/values.length, barWidth=Math.min(25,step*.76);
  const x=(i:number)=>30+(i+.5)*step;
  const format=(v:number|null)=>v==null?'—':Number(v.toFixed(2)).toLocaleString(t('pl','en'));
  const readout=label(index)+' · '+unit+' · '+format(values[index]);
  function pick(event:MouseEvent<SVGSVGElement>) {
    const matrix=event.currentTarget.getScreenCTM();
    if(!matrix)return;
    const point=new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse());
    onSelect(Math.max(0,Math.min(last,Math.floor((point.x-30)/step))));
  }
  return <FeaturedChart id={featureId} title={title} showTitle={false}><figure className="sequence-profile">
    <figcaption><strong>{title}</strong><span>{unit}</span></figcaption>
    <svg viewBox="0 0 302 91" role="img" aria-label={title} onClick={pick}>
      <g fill="#61564f" fontSize="9"><text x="26" textAnchor="end" y="12">{format(maximum)}</text><text x="26" textAnchor="end" y="69">0</text>
      <text x="30" y="85">{ends?.[0]??1}</text>{last>0&&<text x="296" y="85" textAnchor="end">{ends?.[1]??values.length}</text>}</g>
      <path d="M30 9H296 M30 67H296" fill="none" stroke="#cec4b8" strokeWidth=".7"/>
      {values.map((v,i)=>v===null ? <path key={i} d={`M${x(i)-2} 70l4 4m0 -4l-4 4`} stroke="#827b77"/> :
        <rect key={i} x={x(i)-barWidth/2} y={67-58*v/scale} width={barWidth} height={Math.max(1,58*v/scale)} fill={i===index?'#762b37':'#668781'}/>)}
      <path d={`M${x(index)} 5V68`} stroke="#762b37" strokeWidth="1" strokeDasharray="2 2"/>
      <circle cx={x(index)} cy={values[index]==null?72:67-58*values[index]!/scale} r="2.7" fill="#762b37"/>
    </svg>
    <div className="sequence-controls"><button type="button" disabled={!index} aria-label={t('Poprzednia pozycja','Previous position')} onClick={()=>onSelect(index-1)}><ArrowLeft size={17}/></button>
      <output aria-live="polite">{readout}</output>
      <button type="button" disabled={index===last} aria-label={t('Następna pozycja','Next position')} onClick={()=>onSelect(index+1)}><ArrowRight size={17}/></button></div>
    {values.some(v=>v===null) && <small>{t('× oznacza brak pomiaru.','× indicates a missing measurement.')}</small>}
    {children}
  </figure></FeaturedChart>;
}
