import { apiBase } from './settings';

export function recordTrailEvent(event: 'start' | 'visit' | 'finish', point: string) {
  if (!apiBase || !navigator.onLine || import.meta.env.VITE_TRAIL_ANALYTICS !== 'true') return;
  void fetch(apiBase + '/trail-events/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ event, point }),
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    keepalive: true,
  }).catch(() => {});
}
