import { useData } from '../../../services/data/dataService';
import { pointTitle, t } from '../../../services/guide/settings';
import type { Point } from '../../../types';

export function NextStopButton({ point, onWalkTo }: { point: Point; onWalkTo: (stop: Point) => void }) {
  const { points } = useData();
  const index = points.findIndex(stop => stop.id === point.id);
  const next = index >= 0 ? points[index + 1] : undefined;
  if (!next) return null;
  return <button type="button" className="w-full py-4 btn-square" onClick={() => onWalkTo(next)}>
    {t('Idź dalej · ', 'Walk on · ')}{pointTitle(next)}
  </button>;
}
