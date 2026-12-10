import { useEffect, useRef, useState, useCallback, lazy, Suspense } from 'react';
import { Camera, Footprints, LocateFixed, Map as MapIcon, ScanEye } from 'lucide-react';
import { ArchiveFigure } from '../../archive/ArchiveFigure';
import { trailImages } from '../../archive/collection';
import { useData } from '../../../services/data/dataService';
import { institution, language, pointTitle, t } from '../../../services/guide/settings';
import type { Point } from '../../../types';
import { MiniMap } from './MiniMap';

const StopMap3D = lazy(() => import('./StopMap3D'));

interface Panorama {
  caption: string;
  params?: Record<string, string>;
  embed?: string;
}

const scenes: Record<NonNullable<Point['scene']>, Panorama> = {
  home: {
    caption: t('Brama pod ósemką · 2013', 'Doorway at number eight · 2013'),
    params: { pano: 'tVTFWMP_Krzc-TqA-p8ucg', heading: '132', pitch: '-2', fov: '69' },
  },
  bench: {
    caption: t('Rynek przed ustawieniem pomnika · 2013', 'Square before the monument · 2013'),
    params: { pano: '1b7Bsm_XRmsuvO78By6IoQ', heading: '309.91', pitch: '-12', fov: '60' },
  },
  square: {
    caption: t('Widok z Rynku · czerwiec 2013', 'From the market square · June 2013'),
    params: { pano: 'csym8fSNxU77S4vU5iNe6w', heading: '0', pitch: '0', fov: '90' },
  },
  school: {
    caption: t('Wewnątrz liceum · październik 2016', 'Inside the school · October 2016'),
    embed: 'https://www.google.com/maps/embed?pb=!4v1796901663173!6m8!1m7!1sCAoSF0NJSE0wb2dLRUlDQWdJREUtOEtNaXdF!2m2!1d50.16772234627938!2d18.89387487762034!3f100!4f0!5f0.7820865974627469',
  },
  culture: {
    caption: t('Sala wystawowa MDK · luty 2017', 'Exhibition room · February 2017'),
    embed: 'https://www.google.com/maps/embed?pb=!4v1796901666426!6m8!1m7!1sCAoSF0NJSE0wb2dLRUlDQWdJREUtNExwNGdF!2m2!1d50.16959113560173!2d18.90434391103555!3f280!4f0!5f0.7820865974627469',
  },
  park: {
    caption: t('Widok od ulicy Planty · wrzesień 2026', 'View from Planty Street · September 2026'),
    params: { pano: 'ZGo8StXwy1kul2jrZKBAog', heading: '24.98', pitch: '0', fov: '60' },
  },
  street: {
    caption: t('Ulica Rafała Wojaczka · wrzesień 2026', 'Rafał Wojaczek Street · September 2026'),
    params: { pano: 'HJGBhgtDOFmI0IkjhjoVug', heading: '0', pitch: '0', fov: '90' },
  },
};

type Mode = 'photo' | 'panorama' | 'map' | 'walk';
const coords = (p: Point) => p.lat + ',' + p.lng;
const mapsKey = import.meta.env.VITE_GOOGLE_MAPS_EMBED_KEY;

function EmbeddedMap({ mode, params, title }: { mode: string; params: Record<string, string>; title: string }) {
  const query = new URLSearchParams({ key: mapsKey, language, ...params });
  return <iframe key={mode + query.toString()} title={title} className="stop-frame" referrerPolicy="strict-origin-when-cross-origin"
    allowFullScreen src={'https://www.google.com/maps/embed/v1/' + mode + '?' + query} />;
}

function WalkingRoute({ point, previous }: { point: Point; previous?: Point }) {
  const [origin, setOrigin] = useState(previous ? coords(previous) : '');
  const [address, setAddress] = useState('');
  const [message, setMessage] = useState('');
  const [locating, setLocating] = useState(false);
  const request = useRef(0);
  useEffect(() => () => { request.current++; }, []);
  function fromHere() {
    if (!navigator.geolocation) { setMessage(t('Wpisz adres początkowy.', 'Enter a starting address.')); return; }
    const id = ++request.current;
    setLocating(true);
    setMessage('');
    navigator.geolocation.getCurrentPosition(({ coords: location }) => {
      if (id !== request.current) return;
      setOrigin(location.latitude + ',' + location.longitude);
      setMessage(t('Start z Twojej pozycji.', 'Starting from your position.'));
      setLocating(false);
    }, () => {
      if (id !== request.current) return;
      setLocating(false);
      setMessage(t('Nie udało się odczytać pozycji. Wpisz adres początkowy.', 'Location unavailable. Enter a starting address.'));
    }, { timeout: 10000, maximumAge: 30000 });
  }
  function choose(start: string) { request.current++; setLocating(false); setMessage(''); setOrigin(start); }
  return <div className="space-y-3">
    {previous && <button className="stop-action" aria-pressed={origin === coords(previous)} onClick={() => choose(coords(previous))}>
      {t('Od przystanku', 'From stop')} · {pointTitle(previous)}</button>}
    <button className="stop-action" disabled={locating} onClick={fromHere}><LocateFixed size={16} />
      {locating ? t('Ustalam pozycję…', 'Locating…') : t('Z mojej pozycji', 'From my location')}</button>
    <form className="flex items-stretch gap-2" onSubmit={e => { e.preventDefault(); if (address.trim()) choose(address.trim()); }}>
      <input className="min-w-0 flex-1 border border-ink/25 rounded-lg px-3 text-base" aria-label={t('Adres początkowy', 'Starting address')}
        placeholder={t('Adres początkowy', 'Starting address')} value={address} onChange={e => setAddress(e.target.value)} />
      <button className="stop-action" disabled={!address.trim()}>{t('Wyznacz', 'Get route')}</button>
    </form>
    {message && <p aria-live="polite" className="text-sm">{message}</p>}
    {origin && <EmbeddedMap mode="directions" title={t('Trasa piesza do', 'Walking route to') + ' ' + pointTitle(point)}
      params={{ origin, destination: coords(point), mode: 'walking', units: 'metric' }} />}
  </div>;
}

const benchPhoto = 'https://fotopolska.eu/foto/2893/2893459.webp';
function BenchPhoto() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [failed, setFailed] = useState(false);
  return <figure>
    {failed ? <p className="p-3 text-sm">{t('Zdjęcie jest chwilowo niedostępne.', 'The photo is temporarily unavailable.')}</p> :
      <button className="block w-full" aria-label={t('Powiększ zdjęcie rzeźby', 'Enlarge the sculpture photo')} onClick={() => dialog.current?.showModal()}>
        <img className="w-full" src={benchPhoto} onError={() => setFailed(true)} alt={t('Rafał Wojaczek siedzący na ławce', 'The sculpture of Rafał Wojaczek on a bench')} />
      </button>}
    <figcaption className="mt-2 text-sm">7.05.2025 · Ewqa100 / <a className="underline" href="https://fotopolska.eu/2893459,foto.html" target="_blank" rel="noreferrer">Fotopolska</a></figcaption>
    <dialog ref={dialog} className="archive-dialog" aria-label={t('Zdjęcie pomnika', 'Monument photo')}>
      <button className="stop-action m-2" onClick={() => dialog.current?.close()}>{t('Zamknij zdjęcie', 'Close photo')}</button>
      <img className="w-full h-[80%] object-contain" src={benchPhoto} loading="lazy" alt={t('Ławeczka Wojaczka', 'Wojaczek’s bench')} />
    </dialog>
  </figure>;
}

export function StopScene({ point, navigating = false }: { point: Point; navigating?: boolean }) {
  const { points } = useData();
  const previous = points[points.findIndex(p => p.id === point.id) - 1];
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update); window.addEventListener('offline', update);
    return () => { window.removeEventListener('online', update); window.removeEventListener('offline', update); };
  }, []);
  const archive = !institution && trailImages[point.title];
  const bench = point.scene === 'bench';
  const frame = point.scene && scenes[point.scene];
  const photo = Boolean(archive || bench || !frame);
  const [selected, setSelected] = useState<Mode>(navigating ? (previous ? 'walk' : 'map') : photo ? 'photo' : 'panorama');
  const [mapType, setMapType] = useState<'roadmap' | 'satellite' | '3d'>('roadmap');
  const [unavailable3D, setUnavailable3D] = useState(false);
  const onUnavailable = useCallback(() => { setUnavailable3D(true); setMapType('roadmap'); }, []);
  const google = Boolean(online && mapsKey);
  const mode = !google && (selected === 'walk' || selected === 'panorama') ? (photo ? 'photo' : 'map') : selected;
  const options = [
    { id: 'photo', label: t('Zdjęcie', 'Photo'), icon: Camera, show: photo },
    { id: 'panorama', label: 'Street View', icon: ScanEye, show: frame && google },
    { id: 'map', label: t('Mapa', 'Map'), icon: MapIcon, show: true },
    { id: 'walk', label: t('Dojście', 'Walk'), icon: Footprints, show: google },
  ] as const;
  const title = pointTitle(point);
  return <section className="stop-explorer" aria-label={t('Odkryj miejsce', 'Explore this stop') + ' · ' + title}>
    <div className="stop-switch" role="group" aria-label={t('Widok miejsca', 'Stop view')}>
      {options.filter(o => o.show).map(({ id, label, icon: Icon }) => <button key={id} type="button" aria-pressed={mode === id}
        onClick={() => setSelected(id)}><Icon size={17} aria-hidden="true"/><span>{label}</span></button>)}
    </div>
    <div className="stop-content">
      {mode === 'photo' && (archive ? <ArchiveFigure item={archive} /> : bench ? <BenchPhoto /> : <img className="w-full" src={point.imageUrl} alt={title} />)}
      {mode === 'panorama' && frame && <>
        <p className="stop-caption">{frame.caption}</p>
        {frame.embed ? <iframe className="stop-frame" title={'Street View · ' + title} allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin" src={frame.embed} /> :
          frame.params && <EmbeddedMap mode="streetview" title={'Street View · ' + title} params={frame.params} />}
        {bench && <p className="mt-2 text-sm">{t('Kamera stała około 8 m od miejsca, gdzie w 2022 roku ustawiono ławkę.', 'The camera was about 8 m from the site where the bench was installed in 2022.')}</p>}
      </>}
      {mode === 'map' && (online ? <>
        <div className="mb-2 flex flex-wrap gap-2" role="group" aria-label={t('Rodzaj mapy', 'Map type')}>
          <button type="button" className="stop-action" aria-pressed={mapType === 'roadmap'} onClick={() => setMapType('roadmap')}>{t('Plan ulic', 'Street map')}</button>
          {google && <button type="button" className="stop-action" aria-pressed={mapType === 'satellite'} onClick={() => setMapType('satellite')}>{t('Satelita', 'Satellite')}</button>}
          <button type="button" className="stop-action" disabled={unavailable3D} aria-pressed={mapType === '3d'} onClick={() => setMapType('3d')}>3D</button>
        </div>
        {unavailable3D && <p role="status" className="mb-2 text-sm">{t('Widok 3D jest niedostępny. Wyświetlam plan ulic.', '3D view is unavailable. Showing the street map.')}</p>}
        {mapType === '3d' ? <div className="stop-frame overflow-hidden">
          <Suspense fallback={<p className="p-3 text-sm">{t('Ładowanie mapy 3D…', 'Loading 3D map…')}</p>}>
            <StopMap3D targetPoint={point} onUnavailable={onUnavailable} />
          </Suspense>
        </div> : google ? <EmbeddedMap mode="place" title={t('Mapa miejsca', 'Stop map') + ' · ' + title}
          params={{ q: coords(point), center: coords(point), zoom: '18', maptype: mapType }} /> : <MiniMap lat={point.lat} lng={point.lng} interactive />}
      </> : <p className="text-sm">{t('Położenie przystanku', 'Stop coordinates')} · {point.lat.toFixed(5)}, {point.lng.toFixed(5)}</p>)}
      {mode === 'walk' && <WalkingRoute point={point} previous={previous} />}
      {!online && <p className="mt-2 text-sm">{t('Mapa i trasy piesze wymagają internetu.', 'Maps and walking directions require an internet connection.')}</p>}
    </div>
  </section>;
}
