import { useState } from 'react';
import { ArchiveFigure } from '../../archive/ArchiveFigure';
import { trailImages } from '../../archive/collection';
import { language, t } from '../../../services/guide/settings';
import type { Point } from '../../../types';

const frames = {
  home: { pano: 'tVTFWMP_Krzc-TqA-p8ucg', heading: '132', pitch: '-2', fov: '69' },
  bench: { pano: '1b7Bsm_XRmsuvO78By6IoQ', heading: '336', pitch: '-5', fov: '75' },
};

export function streetViewParams(point: Point) {
  return point.scene ? frames[point.scene] : { location: `${point.lat},${point.lng}` };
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
        {home ? t('Fotografia · 1985', 'Photograph · 1985') : t('Rzeźba · 2025', 'Sculpture · 2025')}
      </button>
      <button className="btn-square px-3 min-h-11" aria-pressed={panorama} onClick={() => setPanorama(true)}>Street View · 2013</button>
    </div>}
    {panorama ? <iframe className="w-full border-0" height="320" allowFullScreen title={title + ' · Street View'}
      referrerPolicy="strict-origin-when-cross-origin" src={`https://www.google.com/maps/embed/v1/streetview?${params}`} />
      : home ? <ArchiveFigure item={trailImages['Dom Rodzinny']} />
      : <figure>
          <a href={photoPage} target="_blank" rel="noopener noreferrer" className="block underline">
            {!photoFailed && navigator.onLine && <img src="https://fotopolska.eu/foto/m/2893/2893459.jpg" onError={() => setPhotoFailed(true)}
              className="mx-auto max-w-full object-contain filter-none" alt={t('Rafał Wojaczek siedzący na ławce', 'The sculpture of Rafał Wojaczek on a bench')} />}
            {t('Obejrzyj zdjęcie rzeźby', 'Open the photograph of the sculpture')}
          </a>
          <figcaption className="mt-1 text-sm">7.05.2025 · Ewqa100 / Fotopolska</figcaption>
        </figure>}
    <p className="text-sm">{home ? t('Porównaj kształt bramy i położenie numeru 8 na obu zdjęciach.', 'Compare the shape of the doorway and the position of number 8 in both images.')
      : t('Panorama pokazuje Rynek w 2013 roku. Rzeźba pojawiła się tu w 2022 roku.', 'The panorama shows the square in 2013. The sculpture was installed here in 2022.')}</p>
  </section>;
}
