import { ChevronLeft, ChevronRight } from 'lucide-react';
import { t } from '../services/guide/settings';

export interface HistoryControls {
  goBack: () => void;
  goForward: () => void;
  canBack: boolean;
  canForward: boolean;
}

export function HistoryArrows({ goBack, goForward, canBack, canForward }: HistoryControls) {
  const back = t('Poprzedni ekran', 'Previous screen');
  const forward = t('Dalej w historii', 'Forward in history');
  const style = 'grid min-h-11 w-11 place-items-center rounded-lg hover:bg-ink/5 disabled:opacity-25 disabled:hover:bg-transparent focus-visible:outline-seal';
  return <nav className="flex shrink-0" aria-label={t('Historia ekranów', 'Screen history')}>
    <button className={style} disabled={!canBack} onClick={goBack} aria-label={back} title={back}><ChevronLeft size={20} /></button>
    <button className={style} disabled={!canForward} onClick={goForward} aria-label={forward} title={forward}><ChevronRight size={20} /></button>
  </nav>;
}
