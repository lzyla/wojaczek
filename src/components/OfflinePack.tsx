import { useEffect, useState } from 'react';

export function OfflinePack() {
  const [state, setState] = useState<'idle' | 'saving' | 'ready' | 'error'>('idle');
  const [size, setSize] = useState<number>();
  const supported = import.meta.env.PROD && 'serviceWorker' in navigator;
  useEffect(() => {
    if (!supported) return;
    navigator.serviceWorker.getRegistration().then(registration => {
      if (registration?.active?.scriptURL.endsWith('/offline.js')) setState('ready');
    }).catch(() => {});
    fetch('/offline-size.json').then(r => r.json()).then(data => setSize(Math.ceil(data.bytes / 1e6))).catch(() => {});
  }, [supported]);

  async function download() {
    setState('saving');
    try {
      const registration = await navigator.serviceWorker.register('/offline.js');
      const worker = registration.installing || registration.waiting || registration.active;
      if (!worker || !worker.scriptURL.endsWith('/offline.js')) throw new Error();
      const update = () => {
        if (['installed', 'activated'].includes(worker.state)) setState('ready');
        if (worker.state === 'redundant') setState('error');
      };
      worker.addEventListener('statechange', update);
      update();
    } catch { setState('error'); }
  }

  if (!supported) return null;
  return <section className="my-5 text-sm">
    <button className="underline min-h-11" onClick={download} disabled={state === 'ready' || state === 'saving'}>
      {state === 'saving' ? 'Pobieranie…' : state === 'ready' ? 'Trasa zapisana offline' : state === 'error' ? 'Ponów pobieranie' : 'Pobierz trasę offline'}
      {size && state === 'idle' ? ' · ' + size + ' MB' : ''}
    </button>
    <p role="status">{state === 'error' ? 'Nie udało się zapisać trasy. Sprawdź połączenie i wolne miejsce.' : 'Teksty, zdjęcia i nagrania na spacer. Mapy, filmy i eksploracja korpusu wymagają internetu.'}</p>
  </section>;
}
