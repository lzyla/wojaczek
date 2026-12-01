import { t } from '../services/guide/settings';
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
      {state === 'saving' ? t("Pobieranie…", "Downloading…") : state === 'ready' ? t("Trasa zapisana offline", "Walk saved offline") : state === 'error' ? t("Ponów pobieranie", "Retry download") : t("Pobierz trasę offline", "Download walk for offline use")}
      {size && state === 'idle' ? ' · ' + size + ' MB' : ''}
    </button>
    <p role="status">{state === 'error' ? t("Nie udało się zapisać trasy. Sprawdź połączenie i wolne miejsce.", "The walk could not be saved. Check your connection and free storage.") : t("Teksty, zdjęcia i nagrania na spacer. Mapy, filmy i eksploracja korpusu wymagają internetu.", "Save texts, photos and recordings for the walk. Map tiles, videos and corpus analysis require internet access.")}</p>
  </section>;
}
