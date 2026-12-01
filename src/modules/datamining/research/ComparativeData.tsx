import { t } from '../../../services/guide/settings';
import { useResearchFile } from './data';
import type { ReactNode } from 'react';
export type Envelope<T> = { analysis_id:string; analysis_version:string; corpus_version:string; results:T };
export const fmt=(v:number|null|undefined,d=3)=>v==null ? '—' : v.toFixed(d);
export function Dataset<T>({file,children}:{file:string;children:(data:T,meta:Envelope<T>)=>ReactNode}) {
  const result=useResearchFile<Envelope<T>>(file,2);
  if (!result.data) return <p role="status">{result.failed ? <button onClick={result.retry}>{t('Ponów pobieranie','Retry download')}</button> : t('Wczytywanie danych…','Loading data…')}</p>;
  return <>{children(result.data.results,result.data)}<details className="study-method"><summary>{t('Dane i wersja obliczeń','Data and method version')}</summary>
    <p>{result.data.analysis_id} · {result.data.analysis_version}</p>
    <a className="verse-link" href={'/research/v2/'+file+'.json'} download>{t('Pobierz wyniki JSON','Download results as JSON')}</a>
    <small className="block break-all">SHA-256 · {result.data.corpus_version}</small></details></>;
}
