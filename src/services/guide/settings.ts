import type { CardId } from '../../modules/archive/tableCollection';
import type { Point, ViewId } from '../../types';

const config = import.meta.env;
export const institution = config?.VITE_GUIDE_INSTITUTION?.trim() || '';
export const apiBase = (config?.VITE_API_URL || '').replace(/\/+$/, '');

function initialLanguage(): 'pl' | 'en' {
  if (typeof window === 'undefined') return 'pl';
  const language = new URLSearchParams(location.search).get('lang');
  if (language === 'pl' || language === 'en') return language;
  try { return localStorage.getItem('guide-language') === 'en' ? 'en' : 'pl'; }
  catch { return 'pl'; }
}

export const language = initialLanguage();
export const t = (polish: string, english: string) => language === 'en' ? english : polish;
export const guideTitle = institution
  ? (t(config?.VITE_GUIDE_TITLE, config?.VITE_GUIDE_TITLE_EN) || config?.VITE_GUIDE_TITLE || institution)
  : t('Śladami Wojaczka', 'In Wojaczek’s footsteps');

interface WalkLocation {
  view: ViewId;
  pointId?: string;
  onTrail: boolean;
  archivePath: CardId[];
  returnToArchive: boolean;
}

export const previousWalkLocation: WalkLocation | undefined = typeof history === 'undefined' ? undefined : history.state?.guideLanguageChange;
if (previousWalkLocation) {
  const { guideLanguageChange, ...state } = history.state;
  history.replaceState(state, '');
}

export function switchLanguage(current: WalkLocation) {
  const next = t('en', 'pl');
  try { localStorage.setItem('guide-language', next); } catch {}
  const url = new URL(location.href);
  url.searchParams.set('lang', next);
  history.replaceState({ ...history.state, guideLanguageChange: current }, '', url);
  location.reload();
}

export const pointTitle = (point: Point) => t(point.title, point.title_en || point.title);
export const pointDescription = (point: Point) => t(point.description, point.description_en || point.description);
