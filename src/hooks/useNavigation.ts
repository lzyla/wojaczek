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
  const resumePoint = points.find(point => point.id === previousWalkLocation?.pointId);
  const resumeView = previousWalkLocation?.view;
  const [state, setState] = useState(() => ({
    ...nav.createInitialState(),
    currentView: resumePoint && resumeView && ['navigation', 'detail', 'ar'].includes(resumeView)
      ? resumeView : getPersistedView(),
  }));
  const [selectedPoint, setSelectedPoint] = useState<Point | null>(resumePoint ?? null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Persist view to sessionStorage
  useEffect(() => {
    try {
      const url = new URL(location.href);
      if (state.currentView === 'archive') url.searchParams.set('widok', 'archiwum');
      else if (url.searchParams.get('widok') === 'generator' && state.currentView !== 'generate') url.searchParams.delete('widok');
      else if (url.searchParams.get('widok') === 'badania' && state.currentView !== 'datamining') url.searchParams.delete('widok');
      else if (url.searchParams.get('widok') === 'archiwum') url.searchParams.delete('widok');
      if (url.href !== location.href) history.replaceState(history.state, '', url);
      sessionStorage.setItem(VIEW_STORAGE_KEY, state.currentView);
    } catch {}
  }, [state.currentView]);

  const navigateTo = useCallback((to: ViewId) => {
    setState(prev => nav.navigate(prev, to));
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, []);

  const goBack = useCallback(() => {
    setState(prev => nav.goBack(prev));
  }, []);

  const selectPoint = useCallback((point: Point) => {
    setSelectedPoint(point);
    setState(prev => nav.navigate(prev, 'detail'));
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, []);

  const setPoint = useCallback((point: Point) => {
    setSelectedPoint(point);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, []);

  return {
    view: state.currentView,
    selectedPoint,
    scrollRef,
    navigateTo,
    goBack,
    selectPoint,
    setPoint,
  };
}
