import { institution, previousWalkLocation } from '../services/guide/settings';
import { useState, useCallback, useRef, useEffect } from 'react';
import type { ViewId, Point } from '../types';
import * as nav from '../services/navigation/navigationService';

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
  const [state, setState] = useState<nav.NavigationState>(() => {
    const resume = previousWalkLocation;
    const validPoint = points.some(p => p.id === resume?.pointId);
    const screen: nav.Screen = {
      view: resume && (!['navigation', 'detail', 'ar'].includes(resume.view) || validPoint) ? resume.view : getPersistedView(),
      pointId: validPoint ? resume?.pointId : undefined,
      onTrail: resume?.onTrail || undefined, returnToArchive: resume?.returnToArchive || undefined,
      archivePath: resume?.archivePath ?? ['edward-1961'],
    };
    return { entries: [screen], index: 0, restored: false };
  });
  const screen = state.entries[state.index];
  const selectedPoint = points.find(p => p.id === screen.pointId) ?? null;
  const scrollRef = useRef<HTMLDivElement>(null);

  // Persist view to sessionStorage
  useEffect(() => {
    try {
      const url = new URL(location.href);
      if (screen.view === 'archive') url.searchParams.set('widok', 'archiwum');
      else if (url.searchParams.get('widok') === 'generator' && screen.view !== 'generate') url.searchParams.delete('widok');
      else if (url.searchParams.get('widok') === 'badania' && screen.view !== 'datamining') url.searchParams.delete('widok');
      else if (url.searchParams.get('widok') === 'archiwum') url.searchParams.delete('widok');
      if (url.href !== location.href) history.replaceState(history.state, '', url);
      sessionStorage.setItem(VIEW_STORAGE_KEY, screen.view);
    } catch {}
  }, [screen.view]);

  const navigateTo = useCallback((view: ViewId, options: Partial<Omit<nav.Screen, 'view'>> = {}) => {
    setState(current => nav.navigate(current, { archivePath: current.entries[current.index].archivePath, view, ...options }));
  }, []);
  const goBack = useCallback(() => setState(current => nav.move(current, -1)), []);
  const goForward = useCallback(() => setState(current => nav.move(current, 1)), []);
  useEffect(() => {
    if (scrollRef.current && !screen.previewId) scrollRef.current.scrollTop = 0;
  }, [screen]);
  return { screen, selectedPoint, scrollRef, navigateTo, restored: state.restored,
    historyControls: { goBack, goForward, canBack: state.index > 0, canForward: state.index + 1 < state.entries.length } };
}
