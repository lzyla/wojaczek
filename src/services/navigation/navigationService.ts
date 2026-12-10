import type { ViewId } from '../../types';
import type { CardId } from '../../modules/archive/tableCollection';

export interface Screen {
  view: ViewId;
  pointId?: string;
  previewId?: string;
  onTrail?: boolean;
  returnToArchive?: boolean;
  returnToMap?: boolean;
  archivePath: CardId[];
  researchId?: string;
  poemId?: string;
}

export interface GuideEntry {
  session: string;
  index: number;
  screen: Screen;
}

export function sameScreen(a: Screen, b: Screen) {
  return a.view === b.view && a.pointId === b.pointId && a.previewId === b.previewId &&
    a.onTrail === b.onTrail && a.returnToArchive === b.returnToArchive && a.returnToMap === b.returnToMap &&
    a.archivePath === b.archivePath && a.researchId === b.researchId && a.poemId === b.poemId;
}
