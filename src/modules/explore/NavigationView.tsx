import { streetViewLabel, streetViewParams } from './components/StopScene';
import { language, t, pointTitle } from '../../services/guide/settings';
/// <reference types="vite/client" />
import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'motion/react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Navigation, MapPin, X, Locate } from 'lucide-react';
import { useData } from '../../services/data/dataService';
import type { Point } from '../../types';

const PROXIMITY_THRESHOLD_METERS = 50;

function getDistanceMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

interface NavigationViewProps {
  targetPoint: Point;
  onClose: () => void;
  onPointReached: (point: Point) => void;
}

function GoogleTrailMap({ stop, previous }: { stop: Point; previous?: Point }) {
  const [mode, setMode] = useState<'directions' | 'streetview' | null>(null);
  const key = import.meta.env.VITE_GOOGLE_MAPS_EMBED_KEY;
  if (!key || !navigator.onLine) return null;

  const coords = (point: Point) => `${point.lat},${point.lng}`;
  const params = new URLSearchParams({ key, language });
  const walking = t('Trasa piesza od poprzedniego przystanku', 'Walking route from the previous stop');
  if (mode === 'directions' && previous) {
    params.set('origin', coords(previous));
    params.set('destination', coords(stop));
    params.set('mode', 'walking');
  } else if (mode === 'streetview') {
    for (const [name, value] of Object.entries(streetViewParams(stop))) params.set(name, value);
  }
  return (
    <section className="w-full mb-4">
      <div className="flex flex-wrap justify-center gap-2">
        {previous && <button className="btn-square px-3 py-2" aria-pressed={mode === 'directions'}
          onClick={() => setMode(mode === 'directions' ? null : 'directions')}>{walking}</button>}
        <button className="btn-square px-3 py-2" aria-pressed={mode === 'streetview'}
          onClick={() => setMode(mode === 'streetview' ? null : 'streetview')}>{streetViewLabel(stop)}</button>
      </div>
      {mode && <iframe className="mt-3 w-full border-0" height="280" allowFullScreen
        title={`${mode === 'directions' ? walking : streetViewLabel(stop)} · ${pointTitle(stop)}`}
        referrerPolicy="strict-origin-when-cross-origin"
        src={`https://www.google.com/maps/embed/v1/${mode}?${params}`} />}
    </section>
  );
}

const FallbackMap = ({ targetPoint, previous, onClose, onOpen, onShow3d }: { previous?: Point; onShow3d?: () => void; targetPoint: Point; onClose: () => void; onOpen: () => void }) => (
  <div className="absolute inset-0 flex flex-col items-center overflow-y-auto bg-white p-8 text-center">
    <MapPin size={48} className="text-seal mb-6 mt-auto shrink-0" />
    <h2 className="text-2xl font-cormorant font-bold mb-4">{pointTitle(targetPoint)}</h2>
    <p className="text-sm opacity-60 mb-8">{t("Otwórz trasę pieszą albo przejdź do opisu miejsca.", "Open walking directions or read about this stop.")}</p>
    <GoogleTrailMap key={targetPoint.id} stop={targetPoint} previous={previous} />
    <a
      href={`https://www.google.com/maps/dir/?api=1&destination=${targetPoint.lat},${targetPoint.lng}&travelmode=walking`}
      target="_blank"
      rel="noopener noreferrer"
      className="w-full py-4 bg-ink text-white label-ui no-radius mb-4 block text-center"
    >{t("Otwórz w Google Maps", "Open in Google Maps")}</a>
    {onShow3d && <button onClick={onShow3d} className="w-full py-4 btn-square label-ui">{t('Otwórz mapę 3D', 'Open 3D map')}</button>}
    <button onClick={onOpen} className="w-full py-4 label-ui">{t("Otwórz miejsce", "Open place")}</button>
    <button onClick={onClose} className="w-full mb-auto py-4 btn-square no-radius label-ui">{t("Zamknij", "Close")}</button>
  </div>
);

export const NavigationView = ({ targetPoint, onClose, onPointReached }: NavigationViewProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const userMarker = useRef<maplibregl.Marker | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [weakSignal, setWeakSignal] = useState(false);
  const [locationError, setLocationError] = useState(false);
  const { points } = useData();

  const [show3d, setShow3d] = useState(false);
  const [mapFailed, setMapFailed] = useState(false);

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || !show3d || mapFailed) return;

    try {
      map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: 'https://tiles.openfreemap.org/styles/liberty',
      center: [targetPoint.lng, targetPoint.lat],
      zoom: 15.5,
      pitch: 60,
      bearing: -20,
      attributionControl: false,
      });
    } catch {
      setMapFailed(true);
      return;
    }
    map.current.on('error', () => { if (!map.current?.getStyle()?.layers?.length) setMapFailed(true); });

    map.current.addControl(new maplibregl.AttributionControl({ compact: true }), 'top-right');
    map.current.addControl(new maplibregl.NavigationControl({ showCompass: true, showZoom: false }), 'top-right');

    map.current.on('load', () => {
      const m = map.current!;

      m.addSource('terrain', {
        type: 'raster-dem',
        tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],
        encoding: 'terrarium',
        tileSize: 256,
        maxzoom: 14,
        attribution: 'Elevation data © Mapzen contributors',
      });
      m.setTerrain({ source: 'terrain', exaggeration: 1.5 });

      // Trail line connecting all points
      const allCoords = points.map(p => [p.lng, p.lat]);
      m.addSource('trail', {
        type: 'geojson',
        data: {
          type: 'Feature',
          properties: {},
          geometry: { type: 'LineString', coordinates: allCoords },
        },
      });
      m.addLayer({
        id: 'trail-line',
        type: 'line',
        source: 'trail',
        paint: {
          'line-color': '#9b3530',
          'line-width': 2,
          'line-dasharray': [2, 2],
          'line-opacity': 0.85,
        },
      });
    });

    // Target marker (big red)
    const targetEl = document.createElement('div');
    targetEl.style.cssText = 'width:28px;height:28px;background:#c23030;border-radius:50%;border:3px solid white;box-shadow:0 3px 10px rgba(0,0,0,0.5);';
    new maplibregl.Marker(targetEl).setLngLat([targetPoint.lng, targetPoint.lat]).addTo(map.current);

    // Other points (small)
    points.filter(p => p.id !== targetPoint.id).forEach(p => {
      const el = document.createElement('div');
      el.style.cssText = 'width:14px;height:14px;background:rgba(255,255,255,0.7);border-radius:50%;border:2px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.3);';
      new maplibregl.Marker(el).setLngLat([p.lng, p.lat]).addTo(map.current!);
    });

    return () => { map.current?.remove(); map.current = null; userMarker.current = null; };
  }, [targetPoint.id, show3d, mapFailed]);

  // Handle location update
  const handleLocationUpdate = useCallback((lat: number, lng: number) => {
    const loc = { lat, lng };
    setUserLocation(loc);
    setLocationError(false);

    const dist = getDistanceMeters(loc.lat, loc.lng, targetPoint.lat, targetPoint.lng);
    setDistance(Math.round(dist));

    if (map.current) {
      if (!userMarker.current) {
        const el = document.createElement('div');
        el.style.cssText = 'width:16px;height:16px;background:#3b82f6;border-radius:50%;border:3px solid white;box-shadow:0 0 10px rgba(59,130,246,0.5);';
        userMarker.current = new maplibregl.Marker(el).setLngLat([lng, lat]).addTo(map.current);
      } else {
        userMarker.current.setLngLat([lng, lat]);
      }
    }

    if (dist <= PROXIMITY_THRESHOLD_METERS) {
      onPointReached(targetPoint);
    }
  }, [targetPoint, onPointReached]);

  // Watch user location — Web Geolocation API
  useEffect(() => {
    if (!navigator.geolocation) {
      setLocationError(true);
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const weak = pos.coords.accuracy > 30;
        setWeakSignal(weak);
        if (!weak) handleLocationUpdate(pos.coords.latitude, pos.coords.longitude);
      },
      () => setLocationError(true),
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [targetPoint, onPointReached, handleLocationUpdate]);

  if (!show3d || mapFailed) {
    return <><p role="status" className="relative z-10 text-center">{weakSignal ? t("Słaby sygnał GPS. Możesz otworzyć miejsce ręcznie.", "Weak GPS signal. You can open the stop manually.") : ''}</p><FallbackMap previous={points[points.findIndex(p => p.id === targetPoint.id) - 1]} onShow3d={!mapFailed && navigator.onLine ? () => setShow3d(true) : undefined} onOpen={() => onPointReached(targetPoint)} targetPoint={targetPoint} onClose={onClose} /></>;
  }

  return (
    <motion.div
      key="navigation"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-50"
    >
      <div ref={mapContainer} style={{ width: '100%', height: '100%' }} />

      {/* Close button */}
      <div className="absolute top-4 left-4 z-10">
        <button
          onClick={onClose}
          aria-label={t("Zamknij mapę 3D", "Close 3D map")}
          className="w-10 h-10 bg-white/90 backdrop-blur rounded-full shadow-lg flex items-center justify-center"
        >
          <X size={18} />
        </button>
      </div>

      {/* Bottom panel */}
      <div className="absolute bottom-0 left-0 right-0 bg-white/70 backdrop-blur-md border-t border-white/30 p-6 z-10 shadow-2xl rounded-t-2xl">
        <div className="flex items-center gap-4 mb-2">
          <div className="w-10 h-10 bg-seal/10 rounded-full flex items-center justify-center">
            <Navigation size={18} className="text-seal" />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-sm">{pointTitle(targetPoint)}</h3>
            <p className="label-ui text-[8px] opacity-50">
              {targetPoint.category} — Miejsce {points.findIndex(p => p.id === targetPoint.id) + 1} z {points.length}
            </p>
          </div>
          {distance !== null && (
            <span className="label-ui text-seal">
              {distance > 1000 ? `${(distance / 1000).toFixed(1)} km` : `${distance} m`}
            </span>
          )}
        </div>

        {locationError && (
          <p className="text-xs opacity-50 flex items-center gap-2">
            <Locate size={12} />
            Włącz lokalizację, aby zobaczyć trasę
          </p>
        )}

        {!locationError && !userLocation && (
          <p className="text-xs opacity-50 animate-pulse">Szukam lokalizacji...</p>
        )}

        {distance !== null && distance <= PROXIMITY_THRESHOLD_METERS && (
          <button
            onClick={() => onPointReached(targetPoint)}
            className="w-full py-3 bg-seal text-white label-ui no-radius mt-3"
          >
            Jesteś na miejscu — otwórz
          </button>
        )}
      </div>
    </motion.div>
  );
};
