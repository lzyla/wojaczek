import { guideTitle, t } from '../services/guide/settings';
import { Menu } from 'lucide-react';

interface HeaderProps {
  onLogoClick: () => void;
  onLanguageClick: () => void;
  onMenuClick: () => void;
}

export const Header = ({ onLogoClick, onMenuClick, onLanguageClick }: HeaderProps) => (
  <header className="absolute top-0 left-0 right-0 h-16 flex items-center justify-between px-8 z-40 bg-white border-b border-ink/5">
    <button onClick={onLogoClick} className="font-dm font-semibold uppercase tracking-[0.1em] text-[14px] hover:text-seal transition-colors">{guideTitle}</button>
    <div className="flex items-center">
    <button lang={t('en', 'pl')} className="px-2 min-h-11 text-xs" onClick={onLanguageClick}>{t('English', 'Polski')}</button>
    <button aria-label={t('Otwórz menu', 'Open menu')} aria-haspopup="dialog" aria-controls="main-menu" onClick={onMenuClick} className="grid min-h-11 min-w-11 place-items-center hover:text-seal transition-colors">
      <Menu size={20} strokeWidth={1.5} />
    </button>
    </div>
  </header>
);
