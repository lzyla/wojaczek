import { institution, t } from '../../services/guide/settings';
import { useId, useRef, useState } from 'react';
import { Expand } from 'lucide-react';
import { trailImages, type ArchiveItem } from './collection';

export function ArchiveFigure({ item }: { item: ArchiveItem }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(false);
  const src = '/images/archiwum/' + item.file + '.jpg';

  return <figure className="my-6">
    <button className="relative block w-full bg-mist-light/25" aria-label={t('Obejrzyj: ', 'View: ') + item.caption} onClick={() => {
      setOpen(true);
      dialog.current?.showModal();
    }}>
      <img src={src} alt={item.alt} loading="lazy" className="filter-none w-full h-56 object-contain" />
      <Expand size={18} aria-hidden="true" className="absolute right-2 bottom-2 bg-white box-content p-2" />
    </button>
    <figcaption className="mt-2 text-sm">{item.caption}<small className="block text-ink/65">{item.source}</small></figcaption>
    <dialog ref={dialog} aria-labelledby={titleId} className="archive-dialog" onClose={() => { setOpen(false); setZoom(false); }}>
      {open && <div className="flex flex-col h-full">
        <header className="flex items-center justify-between gap-4 px-4 py-2 border-b border-mist-light">
          <button className="min-h-11 underline" onClick={() => setZoom(!zoom)} aria-pressed={zoom}>{zoom ? t("Dopasuj do ekranu", "Fit to screen") : t("Powiększ", "Enlarge")}</button>
          <button autoFocus className="min-h-11" onClick={() => dialog.current?.close()}>{t("Zamknij", "Close")}</button>
        </header>
        <div className="flex-1 min-h-0 overflow-auto bg-mist-light/25" tabIndex={0} aria-label={t("Obraz archiwalny", "Archival image")}>
          <img src={src} alt={item.alt} className={zoom ? 'filter-none block w-auto max-w-none min-w-[150%]' : 'filter-none w-full h-full object-contain'} />
        </div>
        <div className="p-4"><p id={titleId}>{item.caption}</p><small>{item.source}</small></div>
      </div>}
    </dialog>
  </figure>;
}

export function TrailArchive({ place }: { place: string }) {
  const item = !institution && trailImages[place];
  return item ? <ArchiveFigure item={item} /> : null;
}
