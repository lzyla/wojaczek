import { apiBase, institution, t } from '../guide/settings';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Point, Poem, GalleryImage, TimelineEvent, Letter } from '../../types';
import { POINTS, POEMS, GALLERY_IMAGES, TIMELINE_EVENTS, LETTERS } from '../../constants';

interface DataState {
  points: Point[];
  poems: Poem[];
  gallery: GalleryImage[];
  timeline: TimelineEvent[];
  letters: Letter[];
}

interface DataContextValue extends DataState {
  fromCms: boolean;
  loading: boolean;
  error: string | null;
}

const DataContext = createContext<DataContextValue | null>(null);

const FALLBACK_DATA: DataState = {
  points: POINTS,
  poems: POEMS,
  gallery: GALLERY_IMAGES,
  timeline: TIMELINE_EVENTS,
  letters: LETTERS,
};

async function fetchJSON<T>(endpoint: string): Promise<T> {
  const res = await fetch(`${apiBase}/${endpoint}/`, { signal: AbortSignal.timeout(6000) });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<DataState | null>(null);
  const [fromCms, setFromCms] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {

    // If no API URL configured, use local data immediately (PWA/offline mode)
    if (!apiBase || !navigator.onLine) {
      if (institution) setError(t('Połącz się z serwerem tej instytucji.', 'Connect to this institution’s content server.'));
      else setData(FALLBACK_DATA);
      setLoading(false);
      return;
    }

    Promise.all([
      fetchJSON<Point[]>('points'),
      fetchJSON<Poem[]>('poems'),
      fetchJSON<GalleryImage[]>('gallery'),
      fetchJSON<TimelineEvent[]>('timeline'),
      fetchJSON<Letter[]>('letters'),
    ])
      .then(([points, poems, gallery, timeline, letters]) => {
        setFromCms(true);
        setData({
          points: points.map(p => ({ ...p, id: String(p.id) })),
          poems: poems.map(p => ({ ...p, id: String(p.id) })),
          gallery: gallery.map(g => ({ ...g, id: String(g.id) })),
          timeline,
          letters: letters.map(l => ({ ...l, id: String(l.id) })),
        });
      })
      .catch(() => {
        if (institution) setError(t('Połącz się z serwerem tej instytucji.', 'Connect to this institution’s content server.'));
        else setData(FALLBACK_DATA);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-white">
        <div className="text-center space-y-4">
          {institution ? (
            <div className="w-8 h-8 border-2 border-ink/20 border-t-ink rounded-full animate-spin mx-auto" />
          ) : (
            <img className="mx-auto rounded-xl" src="/icons/wojaczek.svg" width="64" height="64" alt="" />
          )}
          <p className="label-ui text-mist">{t('Ładowanie…', 'Loading…')}</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="h-screen flex items-center justify-center bg-white p-8">
        <div className="text-center space-y-4">
          <p className="text-lg font-cormorant font-bold">{t('Błąd połączenia', 'Connection error')}</p>
          <p className="text-sm opacity-60">{error || 'Nie udało się załadować danych'}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-ink text-white label-ui"
          >
            {t('Spróbuj ponownie', 'Retry')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <DataContext.Provider value={{ ...data, fromCms, loading: false, error: null }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
