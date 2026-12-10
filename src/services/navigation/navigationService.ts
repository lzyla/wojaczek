import type { ViewId } from '../../types';
import type { CardId } from '../../modules/archive/tableCollection';

export interface Screen {
  view: ViewId;
  pointId?: string;
  previewId?: string;
  onTrail?: boolean;
  returnToArchive?: boolean;
  archivePath: CardId[];
  researchId?: string;
  poemId?: string;
}

export interface NavigationState {
  entries: Screen[];
  index: number;
  restored: boolean;
}

export function navigate(state: NavigationState, screen: Screen): NavigationState {
  const current = state.entries[state.index];
  if (current.view === screen.view && current.pointId === screen.pointId &&
      current.previewId === screen.previewId && current.onTrail === screen.onTrail &&
      current.returnToArchive === screen.returnToArchive && current.archivePath === screen.archivePath &&
      current.researchId === screen.researchId && current.poemId === screen.poemId) return state;
  return { entries: [...state.entries.slice(0, state.index + 1), screen], index: state.index + 1, restored: false };
}

export function move(state: NavigationState, offset: number): NavigationState {
  const index = state.index + offset;
  return index < 0 || index >= state.entries.length ? state : { ...state, index, restored: true };
}
