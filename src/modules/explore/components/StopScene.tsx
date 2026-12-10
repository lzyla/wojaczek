import { useState } from 'react';
import { ArchiveFigure } from '../../archive/ArchiveFigure';
import { trailImages } from '../../archive/collection';
import { language, t } from '../../../services/guide/settings';
import type { Point } from '../../../types';

export function streetViewLabel(point: Point) {
  if (point.scene === 'bench') return t('Street View · Rynek przed ustawieniem pomnika · 2013', 'Street View · Square before the monument · 2013');
  return point.scene === 'home' ? 'Street View · 2013' : 'Street View';
}

export function streetViewParams(point: Point): Record<string, string> {
  if (point.scene === 'home') {
    return { pano: 'tVTFWMP_Krzc-TqA-p8ucg', heading: '132', pitch: '-2', fov: '69' };
  }
  if (point.scene === 'bench') {
    return { pano: '1b7Bsm_XRmsuvO78By6IoQ', heading: '309.91', pitch: '-12', fov: '60' };
  }
  return { location: `${point.lat},${point.lng}` };
}

export function StopScene({ point }: { point: Point }) {
  const [panorama, setPanorama] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);
  const key = import.meta.env.VITE_GOOGLE_MAPS_EMBED_KEY;
  const home = point.scene === 'home';
  const params = new URLSearchParams({ key, language, ...streetViewParams(point) });
  const photoPage = 'https://fotopolska.eu/2893459,foto.html';
  const title = home ? t('Brama pod ósemką', 'The doorway at number eight') : t('Ławka na Rynku', 'The bench in the square');
  return <section className="space-y-3">
    <h3 className="text-2xl">{title}</h3>
    {key && navigator.onLine && <div className="flex flex-wrap gap-2">
      <button className="btn-square px-3 min-h-11" aria-pressed={!panorama} onClick={() => setPanorama(false)}>
        {home ? t('Fotografia · 1985', 'Photograph · 1985') : t('Zdjęcie pomnika · 2025', 'Monument photo · 2025')}
      </button>
      <button className="btn-square px-3 min-h-11" aria-pressed={panorama} onClick={() => setPanorama(true)}>{streetViewLabel(point)}</button>
    </div>}
    {panorama ? <iframe className="w-full border-0" height="320" allowFullScreen title={streetViewLabel(point) + ' · ' + title}
      referrerPolicy="strict-origin-when-cross-origin" src={`https://www.google.com/maps/embed/v1/streetview?${params}`} />
      : home ? <ArchiveFigure item={trailImages['Dom Rodzinny']} />
      : <figure>
          <a href={photoPage} target="_blank" rel="noopener noreferrer" className="block underline">
            {!photoFailed && navigator.onLine && <img src="https://fotopolska.eu/foto/2893/2893459.webp" onError={() => setPhotoFailed(true)}
              className="w-full h-auto object-contain filter-none" alt={t('Rafał Wojaczek siedzący na ławce', 'The sculpture of Rafał Wojaczek on a bench')} />}
            {t('Powiększ zdjęcie rzeźby', 'Enlarge the photograph of the sculpture')}
          </a>
          <figcaption className="mt-1 text-sm">7.05.2025 · Ewqa100 / Fotopolska</figcaption>
        </figure>}
    <p className="text-sm">{home ? t('Porównaj kształt bramy i położenie numeru 8 na obu zdjęciach.', 'Compare the shape of the doorway and the position of number 8 in both images.')
      : panorama ? t('Widok w stronę miejsca, gdzie dziś stoi ławka. Google wykonał tę panoramę w czerwcu 2013 roku, około 8 m od obecnej pinezki pomnika.', 'Looking toward the site of the bench. Google captured this panorama in June 2013, about 8 m from the current monument pin.')
      : t('Ławeczka z Rafałem Wojaczkiem stoi na mikołowskim Rynku od 2022 roku.', 'The sculpture of Rafał Wojaczek has stood in Mikołów’s market square since 2022.')}</p>
  </section>;
}
