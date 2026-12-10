import { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useData } from '../../../services/data/dataService';
import { pointTitle, t } from '../../../services/guide/settings';
import type { Point } from '../../../types';

interface Props {
  targetPoint: Point;
  userLocation?: { lat: number; lng: number } | null;
  onUnavailable: () => void;
}

export default function StopMap3D({ targetPoint, userLocation, onUnavailable }: Props) {
  const { points } = useData();
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const userMarker = useRef<maplibregl.Marker | null>(null);

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current) return;

    try {
      map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: 'https://tiles.openfreemap.org/styles/liberty',
      center: [targetPoint.lng, targetPoint.lat],
      zoom: 16.5,
      pitch: 60,
      bearing: -20,
      attributionControl: false,
      });
    } catch {
      onUnavailable();
      return;
    }
    map.current.on('error', () => { if (!map.current?.getStyle()?.layers?.length) onUnavailable(); });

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

    const active = new maplibregl.Marker({ color: '#c23030', scale: 1.15 });
    const pin = active.getElement();
    pin.classList.add('trail-pin-active');
    pin.title = t('Wybrany przystanek: ', 'Selected stop: ') + pointTitle(targetPoint);
    pin.setAttribute('role', 'img');
    pin.setAttribute('aria-label', pin.title);
    active.setLngLat([targetPoint.lng, targetPoint.lat]).addTo(map.current);

    points.filter(p => p.id !== targetPoint.id).forEach(p => {
      const element = document.createElement('div');
      element.className = 'trail-pin-other';
      element.title = pointTitle(p);
      element.setAttribute('role', 'img');
      element.setAttribute('aria-label', element.title);
      new maplibregl.Marker({ element }).setLngLat([p.lng, p.lat]).addTo(map.current!);
    });

    return () => { map.current?.remove(); map.current = null; userMarker.current = null; };
  }, [targetPoint, points, onUnavailable]);

  useEffect(() => {
    if (!map.current || !userLocation) return;
    if (!userMarker.current) {
      const element = document.createElement('div');
      element.className = 'trail-pin-gps';
      element.setAttribute('role', 'img');
      element.setAttribute('aria-label', t('Twoja pozycja GPS', 'Your GPS position'));
      userMarker.current = new maplibregl.Marker({ element }).setLngLat([userLocation.lng, userLocation.lat]).addTo(map.current);
    } else {
      userMarker.current.setLngLat([userLocation.lng, userLocation.lat]);
    }
  }, [userLocation, targetPoint, points]);

  return <div ref={mapContainer} role="region" aria-label={t('Mapa 3D', '3D map') + ' · ' + pointTitle(targetPoint)}
    className="h-full w-full" />;
}
