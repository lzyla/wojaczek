import { institution, previousWalkLocation } from '../services/guide/settings';
import { useState, useCallback, useRef, useEffect, useLayoutEffect } from 'react';
import type { ViewId, Point } from '../types';
import { sameScreen, type GuideEntry, type Screen } from '../services/navigation/navigationService';

const VIEW_STORAGE_KEY = institution ? 'guide-view:' + institution : 'wojaczek_current_view';
const STANDALONE_VIEWS = new Set<ViewId>([
  'intro',
  'list',
  'map',
  'trail',
  'mockups',
  'biography',
  'reflections',
  'info',
  'poems',
  'gallery',
  'archive',
  'timeline',
  'letters',
  'generate',
  'interpretations',
  'datamining',
]);

function getPersistedView(): ViewId {
  try {
    const requested = new URLSearchParams(location.search).get('widok');
    if (!institution && requested === 'archiwum') return 'archive';
    if (!institution && requested === 'generator') return 'generate';
    if (!institution && requested === 'badania') return 'datamining';
    const stored = sessionStorage.getItem(VIEW_STORAGE_KEY);
    if (stored && (!institution || ['intro', 'list', 'trail', 'map'].includes(stored)) && STANDALONE_VIEWS.has(stored as ViewId)) return stored as ViewId;
  } catch {}
  return 'intro';
}

export function useNavigation(points: Point[]) {
  const [entry, setEntry] = useState<GuideEntry>(() => {
    const saved: GuideEntry | undefined = history.state?.wojaczekScreen;
    if (saved?.screen && (!saved.screen.pointId || points.some(p => p.id === saved.screen.pointId))) return saved;
    const resume = previousWalkLocation;
    const validPoint = points.some(p => p.id === resume?.pointId);
    const screen: Screen = {
      view: resume && (!['navigation', 'detail', 'ar'].includes(resume.view) || validPoint) ? resume.view : getPersistedView(),
      pointId: validPoint ? resume?.pointId : undefined,
      onTrail: resume?.onTrail || undefined, returnToArchive: resume?.returnToArchive || undefined,
      archivePath: resume?.archivePath ?? ['edward-1961'],
    };
    return { session: crypto.randomUUID(), screen, index: 0 };
  });
  const current = useRef(entry);
  const end = useRef(entry.index);
  const [restored, setRestored] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const screen = entry.screen;
  const selectedPoint = points.find(p => p.id === screen.pointId) ?? null;
  const storageKey = VIEW_STORAGE_KEY + ':history:' + entry.session;
  useLayoutEffect(() => {
    const start = current.current;
    try { end.current = Math.max(start.index, Number(sessionStorage.getItem(storageKey)) || 0); } catch {}
    history.replaceState({ ...history.state, wojaczekScreen: start }, '');
    const restore = (event: PopStateEvent) => {
      const target: GuideEntry | undefined = event.state?.wojaczekScreen;
      if (!target || target.session !== start.session) return;
      current.current = target;
      setRestored(true);
      setEntry(target);
    };
    window.addEventListener('popstate', restore);
    // Refresh the forward button after reloading an entry in the middle of the walk.
    if (end.current > start.index) setEntry({ ...start });
    return () => window.removeEventListener('popstate', restore);
  }, [storageKey]);

  const navigateTo = useCallback((view: ViewId, options: Partial<Omit<Screen, 'view'>> = {}) => {
    const last = current.current;
    const screen: Screen = { archivePath: last.screen.archivePath, view, ...options };
    if (sameScreen(last.screen, screen)) return;
    const next = { session: last.session, index: last.index + 1, screen };
    const url = new URL(location.href);
    if (view === 'archive') url.searchParams.set('widok', 'archiwum');
    else if (['generator', 'badania', 'archiwum'].includes(url.searchParams.get('widok') || '')) url.searchParams.delete('widok');
    history.pushState({ ...history.state, wojaczekScreen: next }, '', url);
    current.current = next;
    end.current = next.index;
    try { sessionStorage.setItem(storageKey, String(next.index)); } catch {}
    setRestored(false);
    setEntry(next);
  }, [storageKey]);

  useEffect(() => {
    try { sessionStorage.setItem(VIEW_STORAGE_KEY, screen.view); } catch {}
    if (scrollRef.current && !screen.previewId) scrollRef.current.scrollTop = 0;
  }, [screen]);
  const historyControls = {
    canBack: entry.index > 0,
    canForward: entry.index < end.current,
    goBack: () => { if (current.current.index > 0) history.back(); },
    goForward: () => { if (current.current.index < end.current) history.forward(); },
  };
  return { screen, selectedPoint, scrollRef, navigateTo, restored, historyControls };
}
