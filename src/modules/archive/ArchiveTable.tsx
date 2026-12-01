import { pointTitle, t } from '../../services/guide/settings';
import { useRef, type Dispatch, type SetStateAction } from 'react';
import { ArrowLeft, ArrowRight, MapPin } from 'lucide-react';
import { useData } from '../../services/data/dataService';
import type { Point } from '../../types';
import { ArchiveFigure } from './ArchiveFigure';
import { groups, tableCards, type CardId } from './tableCollection';

interface Props {
  path: CardId[];
  setPath: Dispatch<SetStateAction<CardId[]>>;
  onPlace: (point: Point) => void;
}

export default function ArchiveTable({ path, setPath, onPlace }: Props) {
  const { points } = useData();
  const heading = useRef<HTMLHeadingElement>(null);
  const current = tableCards.find(card => card.id === path[path.length - 1]) ?? tableCards[0];
  const place = current.place && points.find(point => point.title === current.place);
  const groupName = (group: typeof groups[number]) => t(group, { Ludzie: 'People', Miasto: 'Town', Pracownia: 'Studio' }[group]);
  function select(id: CardId) {
    if (id !== current.id) setPath(previous => [...previous, id]);
    heading.current?.focus();
    heading.current?.scrollIntoView({ block: 'nearest' });
  }

  return <section className="space-y-5 pt-10">
    <h1 className="font-cormorant text-4xl font-bold">{t("Stół archiwisty", "Archive table")}</h1>
    <div role="group" aria-label={t("Zbiory", "Collections")} className="flex border-y border-ink/20">
      {groups.map(group => <button key={group} aria-pressed={group === current.group}
        className="flex-1 py-3 text-sm aria-pressed:bg-ink aria-pressed:text-white"
        onClick={() => select(tableCards.find(card => card.group === group)!.id)}>{groupName(group)}</button>)}
    </div>
    <article>
      <h2 tabIndex={-1} ref={heading} className="scroll-mt-20 font-cormorant text-3xl font-semibold">{current.title}</h2>
      <ArchiveFigure key={current.id} item={current.image} />
      <nav aria-label={t("Powiązane obiekty", "Related objects")} className="border-t border-ink/20">
        {current.links.map(([id, label]) => <button key={id} onClick={() => select(id)}
          className="flex w-full items-center justify-between gap-4 border-b border-ink/20 py-3 text-left">
          {label}<ArrowRight size={16} aria-hidden="true" className="shrink-0" />
        </button>)}
      </nav>
      {place && <button className="flex items-center gap-2 min-h-11 underline" onClick={() => onPlace(place)}>
        <MapPin size={16} aria-hidden="true" />{t('Na trasie: ', 'On the trail: ')}{pointTitle(place)}
      </button>}
      {path.length > 1 && <button className="flex items-center gap-2 min-h-11 text-sm" onClick={() => {
        setPath(previous => previous.slice(0, -1));
        heading.current?.focus();
      }}><ArrowLeft size={16} aria-hidden="true" />{t("Poprzedni obiekt", "Previous object")}</button>}
    </article>
    <section aria-label={t('Obiekty w zbiorze ', 'Objects in ') + groupName(current.group)}>
      <h3 className="font-cormorant text-2xl mb-3">{t('Ze zbioru', 'Collection')} · {groupName(current.group)}</h3>
      <div className="grid grid-cols-2 gap-3">
        {tableCards.filter(card => card.group === current.group).map(card =>
          <button key={card.id} aria-pressed={card.id === current.id} onClick={() => select(card.id)}
            className="text-left border border-ink/15 aria-pressed:border-ink">
            <img className="filter-none h-20 w-full object-contain bg-mist-light/25" src={'/images/archiwum/' + card.id + '.jpg'} loading="lazy" alt="" />
            <span className="block p-2 text-sm">{card.title}</span>
          </button>)}
      </div>
    </section>
  </section>;
}
