import { useMemo, useState } from 'react';
import { matrixColor } from './matrixPalette';
import { PlotCanvas } from '../components/p5/PlotCanvas';
import type p5 from 'p5';
import { FeaturedChart } from './FeaturedChart';
import { t } from '../../../services/guide/settings';
import { aggregate, vectorSpace, orderTest, type Profile, type Space, type Line } from './measures';
import { groupsFor, useResearchFile } from './data';

function Excerpt({ poem, open }: { poem: Profile; open: (id: string) => void }) {
  const file = useResearchFile<Line[]>('poems/' + poem.id);
  return <section><h4>{poem.title}</h4>
    {file.failed ? <button onClick={file.retry}>{t('Ponów pobieranie', 'Retry')}</button> :
      <p lang="pl" className="whitespace-pre-line">{file.data?.slice(0,3).map(l => l.text).join('\n') ?? '…'}</p>}
    <button className="verse-link" onClick={() => open(poem.id)}>{t('Zbadaj wersy', 'Inspect lines')}</button>
  </section>;
}

export function Similarities({ all, poems, selected, groups, open, initialOrder = false }: {
  initialOrder?: boolean; all: Profile[]; poems: Profile[]; selected: string; groups: ReturnType<typeof groupsFor>; open: (id: string) => void;
}) {
  const [scope, setScope] = useState('poems');
  const [space, setSpace] = useState<Space>('forms');
  const [showOrder, setShowOrder] = useState(initialOrder);
  const [mfw, setMfw] = useState(50);
  const [left, setLeft] = useState(selected);
  const [right, setRight] = useState('');
  const books = useMemo(() => groups.map(v => aggregate(v.poems, v.title, v.title)), [groups]);
  const base = scope === 'books' ? books : all;
  const displayed = scope === 'books' ? books : poems;
  const ids = useMemo(() => new Map(base.map((p,i) => [p.id,i])), [base]);
  const names = [t('Słowa/wers','Words/line'),t('Odchylenie słów/wers','SD words/line'),t('Sylaby/wers','Syllables/line'),
    t('Odchylenie sylab/wers','SD syllables/line'),t('Udział interpunkcji końcowej','End punctuation rate'),t('Udział przeciętych granic','Boundary crossing rate')];
  const model = useMemo(() => vectorSpace(base, space, mfw, names), [base, space, mfw]);
  const a = displayed.find(p => p.id === left) || displayed[0];
  const ranked = useMemo(() => displayed.filter(p => p.id !== a.id).map(p => ({
    p, d: model.distance(ids.get(a.id)!, ids.get(p.id)!),
  })).sort((x,y) => (Number.isFinite(x.d) ? x.d : Infinity) - (Number.isFinite(y.d) ? y.d : Infinity)), [a, displayed, model, ids]);
  const b = displayed.find(p => p.id === right) || ranked[0]?.p || a;
  const d = model.distance(ids.get(a.id)!, ids.get(b.id)!);
  const labels = (p: Profile) => displayed.filter(x => x.title === p.title).length > 1 ? p.title + ' · ' + p.id : p.title;
  const matrix = useMemo(() => {
    const n = displayed.length, values = new Float32Array(n*n);
    const indices = displayed.map(p => ids.get(p.id)!);
    let max = 0;
    for (let i=0; i<n; i++) for (let j=i+1; j<n; j++) {
      const value = model.distance(indices[i], indices[j]);
      values[i*n+j] = values[j*n+i] = value;
      if (Number.isFinite(value)) max = Math.max(max, value);
    }
    return { n, values, max };
  }, [model, ids, displayed]);
  const group = groups.find(g => g.poems === poems);
  const order = useMemo(() => {
    if (!showOrder || scope !== 'poems' || !group) return null;
    const edges = group.positions.flatMap((position,i) => group.positions[i+1] === position+1 ? [i] : []);
    return orderTest(matrix.values,matrix.n,edges);
  }, [showOrder,scope,group,matrix]);
  const raster=useMemo(()=>{
    const bitmap=document.createElement('canvas');
    bitmap.width=bitmap.height=matrix.n;
    const ctx=bitmap.getContext('2d')!;
    const img=ctx.createImageData(matrix.n,matrix.n);
    matrix.values.forEach((value,i)=>img.data.set(matrixColor(value/(matrix.max||1)),i*4));
    ctx.putImageData(img,0,0);
    return bitmap;
  },[matrix]);
  function paintMatrix(p:p5){
    const c=p.drawingContext as CanvasRenderingContext2D;
    c.imageSmoothingEnabled=false;c.drawImage(raster,0,0,p.width,p.height);
    const x=(displayed.indexOf(b)+.5)*p.width/matrix.n,y=(displayed.indexOf(a)+.5)*p.height/matrix.n;
    p.stroke('#a14739');p.strokeWeight(1);p.line(x,0,x,p.height);p.line(0,y,p.width,y);
    p.noFill();p.stroke('#fff7d9');p.strokeWeight(2);p.circle(x,y,13);
    p.stroke('#72333c');p.strokeWeight(1);p.circle(x,y,16);
  }
  const format = (v: number) => Number.isFinite(v) ? v.toFixed(3) : '—';
  return <section className="similarity-study">
    <div className="study-fields"><label>{t('Porównaj','Compare')}<select value={scope} onChange={e => setScope(e.target.value)}>
      <option value="poems">{t('Wiersze z wyboru','Selected poems')}</option><option value="books">{t('Tomy i zbiory','Volumes and collections')}</option></select></label>
    <label>{t('Przestrzeń cech','Feature space')}<select value={space} onChange={e => setSpace(e.target.value as Space)}>
      <option value="forms">{t('Leksyka · Cosine Delta','Vocabulary · Cosine Delta')}</option>
      <option value="pos">{t('Części mowy','Parts of speech')}</option><option value="structure">{t('Budowa wersów','Verse structure')}</option></select></label>
    {space==='forms' && <label>{t('Najczęstsze formy','Most frequent forms')}<select value={mfw} onChange={e=>setMfw(Number(e.target.value))}>
      {[25,50,100].map(n=><option key={n}>{n}</option>)}</select></label>}</div>
    <FeaturedChart id="matrix" title={t('Podobieństwo wierszy','Poem similarity')+(group?' · '+group.title:'')}>
    <h3>{t('Macierz odległości','Distance matrix')}</h3>
    <p>{t('Te same teksty na obu osiach. Ciemniejsze pola oznaczają mniejszą odległość. Wybierz pole lub parę z list poniżej.', 'Both axes follow the same text order. Darker cells mean shorter distances. Choose a cell or use the selectors below.')}</p>
    <PlotCanvas className="matrix-canvas" ratio={1} label={t('Macierz odległości','Distance matrix')+' '+matrix.n+' × '+matrix.n} paint={paintMatrix}
      pick={(x,y,w,h)=>{
        const index=(v:number)=>Math.max(0,Math.min(matrix.n-1,Math.floor(v*matrix.n)));
        setLeft(displayed[index(y/h)].id);setRight(displayed[index(x/w)].id);
      }} scrub/>
    <p className="matrix-readout" aria-live="polite"><strong>{a.title} ↔ {b.title}</strong> · {format(d)}</p>
    <small>{matrix.n} × {matrix.n}　·　0 — {format(matrix.max)}　·　{t('szary = brak wyniku','grey = unavailable')}</small>
    </FeaturedChart>
    <div className="study-fields">{[a,b].map((p,i)=><label key={i}>{i ? t('Kolumna','Column') : t('Wiersz macierzy','Matrix row')}
      <select value={p.id} onChange={e=>i ? setRight(e.target.value) : setLeft(e.target.value)}>
        {displayed.map(x=><option value={x.id} key={x.id}>{labels(x)}</option>)}</select></label>)}</div>
    <p><strong>{t('Odległość','Distance')} · {format(d)}</strong></p>
    <p>{t('Największe różnice standaryzowanych cech','Largest differences in standardised features')} · {model.features.map((f,i)=>({
      f, v:Math.abs(model.vectors[ids.get(a.id)!][i]-model.vectors[ids.get(b.id)!][i]),
    })).sort((x,y)=>y.v-x.v).slice(0,4).map(x=>x.f+' ('+format(x.v)+')').join(', ')}</p>
    {scope==='poems' && <div className="study-pair"><Excerpt poem={a} open={open}/><Excerpt poem={b} open={open}/></div>}
    <details><summary>{t('Najbliższe teksty','Nearest texts')}</summary><ol>{ranked.slice(0,10).map(({p,d})=>
      <li key={p.id}><button className="verse-link" onClick={()=>setRight(p.id)}>{labels(p)}</button>　{format(d)}</li>)}</ol></details>
    {scope==='poems' && group && <section>
      <button className="verse-link" aria-expanded={showOrder} onClick={()=>setShowOrder(!showOrder)}>{t('Sprawdź kolejność tomu','Test volume order')}</button>
      {showOrder && (order ? <p>{t('Średnia odległość kolejnych utworów','Mean distance between neighbours')} · {format(order.observed)}
        <br/>{t('Średnia z 10 000 permutacji','Mean of 10,000 permutations')} · {format(order.expected)}
        <br/>{t('Liczba sąsiednich par','Adjacent pairs')} · {order.pairs}　p = {order.p.toFixed(4)}
        <small className="block">{group.title} · {['Sezon (1969)','Inna bajka (1970)'].includes(group.title)
          ? t('tom wydany za życia autora','volume published in the author’s lifetime')
          : t('układ wydania pośmiertnego lub działu redakcyjnego','posthumous volume or editorial section order')}</small>
        <svg className="research-chart" viewBox="0 0 250 65" role="img" aria-label={t('Histogram 10 000 losowych układów','Histogram of 10,000 random orders')}>
          {order.bins.map((n,i)=><rect key={i} x={5+i*10} width="9" y={58-50*n/Math.max(...order.bins)} height={50*n/Math.max(...order.bins)} fill="#bcaaa0"/>)}
          <line x1={5+240*(order.observed-order.min)/(order.max-order.min||1)} x2={5+240*(order.observed-order.min)/(order.max-order.min||1)} y1="3" y2="60" stroke="#812722" strokeWidth="2"/></svg>
        <small>{t('Linia wskazuje rzeczywisty układ. Zakres osi','Line marks the observed order. Axis range')} · {format(order.min)}–{format(order.max)}</small>
        <small className="block">{t('Test jednostronny sprawdza, jak często losowa kolejność daje równie małą lub mniejszą odległość. Zachowujemy miejsca brakujących utworów. Ziarno 20261201.', 'One-sided test of how often random order gives an equal or smaller distance. Missing slots stay fixed. Seed 20261201.')}</small></p> : <p>{t('Za mało porównywalnych sąsiadów.','Insufficient comparable neighbours.')}</p>)}
    </section>}
    <p>{t('Leksyka używa częstości względnych i odległości 1 − cosinus po standaryzacji. Pozostałe profile używają średniej kwadratowej różnic w skali z (z pierwiastkiem). W tomach leksykę i POS ważymy liczbą słów, budowę wersów uśredniamy po utworach. Krótkie teksty mogą silnie zmieniać sąsiedztwo przy zmianie liczby cech.', 'Vocabulary uses relative frequencies and 1 − cosine after standardisation. The other spaces use root mean squared z-score differences. Volume vocabulary and POS are token-weighted; verse structure averages poems equally. Short texts may change neighbours when feature counts change.')}</p>
  </section>;
}
