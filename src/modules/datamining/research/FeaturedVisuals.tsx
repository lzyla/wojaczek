import { useEffect, useRef } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { matrixColor } from './matrixPalette';
import { PlotCanvas } from '../components/p5/PlotCanvas';
import type p5 from 'p5';
import { t } from '../../../services/guide/settings';
import data from './featured-previews.json';

export type MoreVisualId=typeof visualMethods[number][0];
export type FeaturedId='rhyme'|'matrix'|'keywords'|'fractal'|MoreVisualId;
export const featuredExample = data;

const coverBranches=data.fractal.paths.map(([path,color])=>({path:new Path2D(path),color}));
function treeCover(p:p5,progress:number){
  p.background('#1b252b');
  p.translate(p.width*.62,p.height*.54);p.scale(p.height/146);
  p.rotate(-.07*(1-progress));p.noFill();p.stroke('#435254');p.strokeWeight(.5);
  for(const r of [36,63,88])p.circle(0,0,r*2);
  const ctx=p.drawingContext as CanvasRenderingContext2D;
  ctx.lineWidth=.85;
  for(const b of coverBranches){ctx.strokeStyle=b.color;ctx.stroke(b.path);}
}

function RhymePreview() {
  const y=(line:number)=>12+line*21;
  return <svg viewBox="0 0 135 88" aria-hidden="true">
    {data.rhyme.arcs.map(([a,b],i)=><path key={a} d={`M30 ${y(a)} C${-1-i*7} ${y(a)}, ${-1-i*7} ${y(b)}, 30 ${y(b)}`}
      stroke={i?'#ddac91':'#f6dfbd'} fill="none" strokeWidth="1.7"/>)}
    {data.rhyme.ends.map((word,i)=><g key={i}><circle cx="30" cy={y(i)} r="2.4" fill="#f3d9b8"/>
      <text x="39" y={y(i)+4} fill="#fff5e8" fontFamily="Georgia, serif" fontSize="13">{word}</text></g>)}
  </svg>;
}
function MatrixPreview() {
  const canvas=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const ctx=canvas.current?.getContext('2d');
    if(!ctx)return;
    const {size,pixels}=data.matrix;
    const image=ctx.createImageData(size,size);
    const decoded=atob(pixels);
    for(let i=0;i<decoded.length;i++){
      const level=decoded.charCodeAt(i)/255;
      image.data.set(matrixColor(level),i*4);
    }
    ctx.putImageData(image,0,0);
  },[]);
  return <canvas aria-hidden="true" ref={canvas} width={data.matrix.size} height={data.matrix.size}/>;
}
function KeynessPreview() {
  return <svg viewBox="0 0 156 82" aria-hidden="true"><path d="M78 4V75M5 75H151" fill="none" stroke="#a19c90" strokeWidth=".8"/>
    {data.keywords.points.map(([x,y],i)=><circle key={i} cx={78+x*.71} cy={74-y*.66} r="1.65" fill={x>0?'#ab526d':'#347570'}/>)}</svg>;
}

const visualMethods=[
  ['poem',t('Profil wersu','Line profile')],['repeat',t('Rozmieszczenie powtórzeń','Repetition pattern')],
  ['boundary',t('Mapa granic wersów','Line boundary map')],['dispersion',t('Rozproszenie słowa','Word dispersion')],
  ['surprisal',t('Zaskoczenie w kolejnych wersach','Surprisal across lines')],['diversity',t('Długość próbki a słownictwo','Sample length and vocabulary')],
  ['parallels',t('Ranking paralel','Ranked parallels')],['relations',t('Dwie miary podobieństwa','Two measures of similarity')],
  ['collation',t('Mapa zmian w przekazach','Witness change map')],['chronology',t('Oś czasu tomów','Volume timeline')],
  ['pca',t('Wiersze na osiach PCA','Poems on PCA axes')],
] as const;
export function FeaturedVisuals({open,toggle,choose,browse}:{open:boolean;toggle:()=>void;choose:(id:FeaturedId)=>void;browse:(id:MoreVisualId)=>void}) {
  const directory=useRef<HTMLElement>(null);
  const direct=new URLSearchParams(location.search).get('analiza')==='wykresy';
  useEffect(()=>{
    if(!direct)return;
    const frame=requestAnimationFrame(()=>{
      directory.current?.focus({preventScroll:true});
      directory.current?.scrollIntoView({block:'start'});
    });
    return ()=>cancelAnimationFrame(frame);
  },[direct]);
  return <section className="visual-picks" aria-labelledby="visual-picks-title">
    <h2 id="visual-picks-title"><button id="visual-picks-toggle" aria-expanded={open} aria-controls="visual-picks-list" onClick={toggle}>
      {t('Polecane wizualizacje','Featured visualisations')}<ChevronDown size={18}/></button></h2>
    <div id="visual-picks-list" className="visual-pick-grid" hidden={!open}>
      <button className="visual-pick pick-fractal" onClick={()=>choose('fractal')}>
        <div className="pick-copy"><strong>{t('Drzewo fraktalne','Fractal tree')}</strong><span>{data.fractal.count} {t('teksty archiwalne','archive texts')}</span></div>
        <div aria-hidden="true" className="fractal-cover"><PlotCanvas ratio={1.45} label="" paint={treeCover} pulseKey="cover"/></div>
        <ArrowUpRight className="pick-arrow" size={16}/>
      </button>
      <button className="visual-pick pick-rhyme" onClick={()=>choose('rhyme')}>
        <div className="pick-copy"><strong>{t('Mapa rymów','Rhyme map')}</strong><span>„{data.rhyme.title}”</span></div>
        <RhymePreview/><ArrowUpRight className="pick-arrow" size={16}/>
      </button>
      <button className="visual-pick pick-matrix" onClick={()=>choose('matrix')}>
        <div className="pick-art"><MatrixPreview/></div><div className="pick-copy"><strong>{t('Podobieństwo wierszy','Poem similarity')}</strong>
          <span>{t('Tom „Sezon”','The volume Sezon')} · {data.matrix.size} × {data.matrix.size}</span></div><ArrowUpRight className="pick-arrow" size={16}/>
      </button>
      <button className="visual-pick pick-words" onClick={()=>choose('keywords')}>
        <div className="pick-art"><KeynessPreview/></div><div className="pick-copy"><strong>{t('Słowa kluczowe','Key words')}</strong>
          <span>{t('Wojaczek na tle 3 tomów','Wojaczek and 3 other volumes')}</span></div><ArrowUpRight className="pick-arrow" size={16}/>
      </button>

    </div>
    <div hidden={!open}><details className="visual-directory" open={direct||undefined}>
      <summary ref={directory}>{t('Więcej wykresów','More charts')} <span>({visualMethods.length})</span></summary>
      <div>{visualMethods.map(([id,label])=><button key={id} id={'visual-method-'+id} onClick={()=>browse(id)}>{label}<ArrowUpRight size={14}/></button>)}</div>
    </details></div>
  </section>;
}
