import { StopScene } from './components/StopScene';
import { t, pointTitle } from '../../services/guide/settings';
/// <reference types="vite/client" />
import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { motion } from 'motion/react';
import { Navigation, MapPin, X, Locate } from 'lucide-react';
import { useData } from '../../services/data/dataService';
import type { Point } from '../../types';

const StopMap3D = lazy(() => import('./components/StopMap3D'));

const PROXIMITY_THRESHOLD_METERS = 50;

function getDistanceMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

interface NavigationViewProps {
  autoOpen: boolean;
  targetPoint: Point;
  onClose: () => void;
  onPointReached: (point: Point) => void;
}

const FallbackMap = ({ targetPoint, onClose, onOpen, onShow3d }: { onShow3d?: () => void; targetPoint: Point; onClose: () => void; onOpen: () => void }) => (
  <div className="absolute inset-0 flex flex-col items-center overflow-y-auto bg-white px-5 py-5 text-center">
    <MapPin size={24} className="text-seal mb-2 shrink-0" />
    <h2 className="text-2xl font-cormorant font-bold mb-4">{pointTitle(targetPoint)}</h2>
    <StopScene key={targetPoint.id} point={targetPoint} navigating />
    <button onClick={onOpen} className="w-full my-3 py-4 bg-ink text-white label-ui">{t("Otwórz miejsce", "Open place")}</button>
    {onShow3d && <button onClick={onShow3d} className="w-full py-4 btn-square label-ui">{t('Otwórz mapę 3D', 'Open 3D map')}</button>}
    <button onClick={onClose} className="w-full mb-auto py-4 btn-square no-radius label-ui">{t("Zamknij", "Close")}</button>
  </div>
);

export const NavigationView = ({ targetPoint, onClose, onPointReached, autoOpen }: NavigationViewProps) => {
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [weakSignal, setWeakSignal] = useState(false);
  const [locationError, setLocationError] = useState(false);
  const { points } = useData();

  const [show3d, setShow3d] = useState(false);
  const [mapFailed, setMapFailed] = useState(false);
  const onUnavailable = useCallback(() => setMapFailed(true), []);

  // Handle location update
  const handleLocationUpdate = useCallback((lat: number, lng: number) => {
    const loc = { lat, lng };
    setUserLocation(loc);
    setLocationError(false);

    const dist = getDistanceMeters(loc.lat, loc.lng, targetPoint.lat, targetPoint.lng);
    setDistance(Math.round(dist));

    if (autoOpen && dist <= PROXIMITY_THRESHOLD_METERS) {
      onPointReached(targetPoint);
    }
  }, [targetPoint, onPointReached, autoOpen]);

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
    return <><p role="status" className="relative z-10 text-center">{weakSignal ? t("Słaby sygnał GPS. Możesz otworzyć miejsce ręcznie.", "Weak GPS signal. You can open the stop manually.") : ''}</p><FallbackMap onShow3d={!mapFailed && navigator.onLine ? () => setShow3d(true) : undefined} onOpen={() => onPointReached(targetPoint)} targetPoint={targetPoint} onClose={onClose} /></>;
  }

  return (
    <motion.div
      key="navigation"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-50"
    >
      <Suspense fallback={<p>{t('Ładowanie mapy 3D…', 'Loading 3D map…')}</p>}>
        <StopMap3D targetPoint={targetPoint} userLocation={userLocation} onUnavailable={onUnavailable} />
      </Suspense>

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
