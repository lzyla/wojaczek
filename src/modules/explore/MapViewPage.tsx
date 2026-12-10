import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { getTileLayer } from '../../services/map/mapService';
import { enableMarkerKeyboard } from '../../services/map/keyboardMarker';
import { pointTitle } from '../../services/guide/settings';
import { useData } from '../../services/data/dataService';
import type { Point } from '../../types';

const HIT_SIZE = 44;

// Move overlapping badges in screen pixels. Each leader ends at the stop's real coordinates.
function labelPosition(origin: L.Point, occupied: L.Point[]) {
  for (let ring = 0; ; ring++) {
    for (let y = -ring; y <= ring; y++) {
      for (let x = -ring; x <= ring; x++) {
        if (Math.max(Math.abs(x), Math.abs(y)) !== ring) continue;
        const candidate = origin.add([x * HIT_SIZE, y * HIT_SIZE]);
        if (occupied.every(p => Math.abs(p.x - candidate.x) >= HIT_SIZE || Math.abs(p.y - candidate.y) >= HIT_SIZE)) return candidate;
      }
    }
  }
}

interface MapViewPageProps {
  onSelectPoint: (point: Point) => void;
  focusId?: string;
}

export const MapViewPage = ({ onSelectPoint, focusId }: MapViewPageProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const { points } = useData();

  useEffect(() => {
    if (!mapContainer.current) return;
    const map = L.map(mapContainer.current);
    getTileLayer().addTo(map);
    const coords = points.map(p => L.latLng(p.lat, p.lng));
    const bounds = L.latLngBounds(coords);
    if (bounds.isValid()) map.fitBounds(bounds, { padding: [64, 64], maxZoom: 17 });
    else map.setView([0, 0], 2);

    if (coords.length > 1) L.polyline(coords, { color: '#82352e', weight: 2, dashArray: '5, 6', interactive: false }).addTo(map);
    const leaders = L.layerGroup().addTo(map);
    const markers = points.map((point, index) => {
      const marker = L.marker(coords[index], {
        title: pointTitle(point),
        autoPanOnFocus: false,
        icon: L.divIcon({ className: 'overview-stop', iconSize: [HIT_SIZE, HIT_SIZE],
          iconAnchor: [HIT_SIZE / 2, HIT_SIZE / 2], html: '<span>' + (index + 1) + '</span>' }),
      }).addTo(map);
      enableMarkerKeyboard(marker, (index + 1) + '. ' + pointTitle(point));
      marker.on('click', () => onSelectPoint(point));
      return marker;
    });

    function layout() {
      leaders.clearLayers();
      const occupied: L.Point[] = [];
      markers.forEach((marker, index) => {
        const origin = map.project(coords[index]);
        const badge = labelPosition(origin, occupied);
        occupied.push(badge);
        const position = map.unproject(badge);
        marker.setLatLng(position);
        if (!badge.equals(origin)) L.polyline([coords[index], position], {
          color: '#71352f', weight: 2, opacity: 0.9, interactive: false,
        }).addTo(leaders);
      });
    }
    layout();
    map.on('zoomend', layout);
    const previous = points.findIndex(p => p.id === focusId);
    if (previous >= 0) markers[previous].getElement()?.focus({ preventScroll: true });
    return () => { map.remove(); };
  }, [points, onSelectPoint, focusId]);

  return <motion.div key="map" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
    className="absolute inset-x-0 bottom-0 top-16 z-10">
    <div ref={mapContainer} className="h-full w-full" />
  </motion.div>;
};
