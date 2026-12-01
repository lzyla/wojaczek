import type { Marker } from 'leaflet';

export function enableMarkerKeyboard(marker: Marker, label: string) {
  const element = marker.getElement();
  if (!element) return;
  element.setAttribute('aria-label', label);
  element.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) element.click();
    }
  });
}
