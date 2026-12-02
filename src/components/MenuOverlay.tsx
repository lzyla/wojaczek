import { institution, t } from '../services/guide/settings';
import type { RefObject } from 'react';
import { X } from 'lucide-react';
import type { ViewId } from '../types';

interface MenuOverlayProps {
  dialogRef: RefObject<HTMLDialogElement | null>;
  onNavigate: (view: ViewId) => void;
}

const MENU_ITEMS: { id: ViewId; label: string }[] = [
  { id: 'biography', label: t('Życiorys', 'Biography') },
  { id: 'poems', label: t('Wiersze', 'Poems') },
  { id: 'archive', label: t('Stół archiwisty', 'Archive table') },
  { id: 'gallery', label: t('Galeria zdjęć', 'Photo gallery') },
  { id: 'list', label: t('Ślady', 'Walking guide') },
  { id: 'map', label: t('Mapa', 'Map') },
  { id: 'generate', label: t('Maszyna do wierszy', 'Poem generator') },
  { id: 'datamining', label: t('Eksploracja', 'Explore the corpus') },
  { id: 'info', label: t('O aplikacji', 'About') },
];

export const MenuOverlay = ({ dialogRef, onNavigate }: MenuOverlayProps) => (
  <dialog ref={dialogRef} id="main-menu" aria-label={t('Menu główne', 'Main menu')}
    className="fixed inset-0 m-auto h-dvh max-h-dvh w-full max-w-md overflow-y-auto bg-white text-ink">
    <div className="relative flex min-h-full flex-col px-12 py-16">
      <button aria-label={t('Zamknij menu', 'Close menu')} onClick={() => dialogRef.current?.close()}
        className="absolute top-4 right-6 w-12 h-12 flex items-center justify-center">
        <X size={20} strokeWidth={1.5} />
      </button>
      <nav aria-label={t('Sekcje aplikacji', 'Guide sections')} className="my-auto space-y-3">
        {MENU_ITEMS.filter(item => !institution || ['list', 'map'].includes(item.id)).map(item => (
          <button key={item.id} onClick={() => {
            dialogRef.current?.close();
            onNavigate(item.id);
          }} className="block min-h-11 text-left font-cormorant text-2xl font-bold tracking-tight hover:text-seal transition-colors">
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  </dialog>
);
