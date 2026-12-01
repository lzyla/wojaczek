import { useMemo, useState } from 'react';
import { t } from '../../../services/guide/settings';
import { FeaturedChart } from './FeaturedChart';
import { useResearchFile } from './data';
import type { Line, Profile } from './measures';

type Postings = Record<string, Record<string, number[]>>;
function Passage({ id, indices }: { id: string; indices: number[] }) {
  const file = useResearchFile<Line[]>('poems/' + id);
  if (!file.data) return <p>{file.failed ? <button onClick={file.retry}>{t('Ponów pobieranie','Retry')}</button> : '…'}</p>;
  return <div>{indices.map(i=><p key={i} lang="pl"><small>{i+1}　</small>{file.data![i].text}</p>)}</div>;
}

export function Parallels({ source, all, inspect }: { source: Profile; all: Profile[]; inspect: (id:string)=>void }) {
  const file = useResearchFile<Postings>('parallels');
  const [cutoff,setCutoff] = useState(10);
  const [choice,setChoice] = useState('');
  const ranked = useMemo(() => {
    const matches = new Map<string,{phrase:string; weight:number}[]>();
    for (const [phrase, positions] of Object.entries(file.data ?? {})) {
      if (!positions[source.id]) continue;
      const ids = Object.keys(positions);
      if (ids.length > cutoff) continue;
      for (const id of ids) {
        if (id===source.id) continue;
        if (!matches.has(id)) matches.set(id,[]);
        matches.get(id)!.push({phrase, weight:Math.log(all.length/ids.length)});
      }
    }
    return [...matches].map(([id,hits])=>({
      poem:all.find(p=>p.id===id)!, hits:hits.sort((a,b)=>b.weight-a.weight),
      score:hits.reduce((sum,h)=>sum+h.weight,0),
    })).sort((a,b)=>b.score-a.score || a.poem.id.localeCompare(b.poem.id));
  },[file.data,source.id,all,cutoff]);
  const active = ranked.find(r=>r.poem.id===choice) ?? ranked[0];
  return <><h2>{t('Kandydaci na paralele tekstowe','Textual parallel candidates')}</h2>
    <p>{t('Ranking w obrębie korpusu sumuje log(N/df) dla różnych wspólnych par kolejnych lematów w jednym wersie. N to liczba tekstów, df to liczba tekstów zawierających parę. Warianty tego samego utworu mogą znaleźć się wysoko. Próg częstości jest ustawieniem eksploracyjnym.', 'The ranking sums log(N/df) over distinct shared adjacent lemma pairs within lines. N is the number of corpus texts, df the number containing each pair. Variants can rank highly. The frequency threshold is exploratory.')}</p>
    <label>{t('Maksymalna liczba tekstów zawierających parę','Maximum texts containing a pair')}<select value={cutoff} onChange={e=>setCutoff(Number(e.target.value))}>
      {[2,5,10,25].map(n=><option key={n}>{n}</option>)}</select></label>
    {file.failed ? <button onClick={file.retry}>{t('Spróbuj ponownie','Retry')}</button> : !file.data ? <p>…</p> : active ? <>
      <FeaturedChart id="parallels" title={t('Ranking paralel','Ranked parallels')} showTitle={false}><figure className="parallel-bars"><figcaption><strong>{t('Najwyżej ocenione paralele','Highest-ranked parallels')}</strong><span>Σ log(N/df)</span></figcaption>
        {ranked.slice(0,6).map(r=><button key={r.poem.id} aria-pressed={r===active} onClick={()=>setChoice(r.poem.id)}>
          <span>{r.poem.title}</span><b>{r.score.toFixed(2)}</b><i aria-hidden="true" style={{width:100*r.score/ranked[0].score+'%'}}/></button>)}
      </figure></FeaturedChart>
      <label>{t('Kandydat według wyniku','Candidate by score')}<select value={active.poem.id} onChange={e=>setChoice(e.target.value)}>
        {ranked.map((r,i)=><option key={r.poem.id} value={r.poem.id}>{i+1}. {r.poem.title} · {r.score.toFixed(2)}</option>)}</select></label>
      <button className="verse-link" onClick={()=>inspect(active.poem.id)}>{t('Zbadaj drugi utwór','Inspect second poem')}</button>
      {active.hits.map(({phrase})=><details key={phrase} open={active.hits[0].phrase===phrase || undefined}>
        <summary>{phrase}</summary><div className="study-pair">
          {[source,active.poem].map(p=><section key={p.id}><h4>{p.title}</h4>
            <Passage id={p.id} indices={file.data![phrase][p.id]}/></section>)}</div></details>)}
    </> : <FeaturedChart id="parallels" title={t('Ranking paralel','Ranked parallels')}><p>{t('Brak wspólnych par przy tym progu.', 'No shared pairs at this threshold.')}</p></FeaturedChart>}</>;
}
