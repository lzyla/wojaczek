import { useEffect, useState } from 'react';
import { volumes } from '../../literature/volumes';
import type { Profile } from './measures';

export function groupsFor(poems: Profile[]) {
  const byId = new Map(poems.map(p => [p.id, p]));
  return volumes.map(v => ({
    title: v.title, total: v.items.length,
    positions: v.items.flatMap((item,i) => item.id && byId.has(item.id) ? [i] : []),
    poems: v.items.flatMap(item => item.id && byId.has(item.id) ? [byId.get(item.id)!] : []),
  })).filter(v => v.poems.length);
}

const cache = new Map<string, unknown>();
export function useResearchFile<T>(file: string, version = 1) {
  const name = `/research/v${version}/${file}.json`;
  const [result, setResult] = useState<{name: string; value?: T; error?: boolean}>();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (cache.has(name)) return;
    const controller = new AbortController();
    fetch(name, { signal: controller.signal }).then(async r => {
      if (!r.ok) throw Error();
      const value = await r.json() as T;
      if (!controller.signal.aborted) {
        cache.set(name, value);
        setResult({ name, value });
      }
    }).catch(() => { if (!controller.signal.aborted) setResult({ name, error: true }); });
    return () => controller.abort();
  }, [name, attempt]);
  return { data: (cache.get(name) as T | undefined) ?? (result?.name === name ? result.value : undefined),
    failed: result?.name === name && Boolean(result.error) && !cache.has(name),
    retry: () => { setResult(undefined); setAttempt(n => n + 1); } };
}
