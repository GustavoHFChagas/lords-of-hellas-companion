import type { ModeTeachingGuide, TeachingModeId } from '../models/teaching';
import { ALL_MODE_TEACHING_GUIDES } from '../logic/data/modeTeachingGuides';

export function listAllTeachingGuides(): readonly ModeTeachingGuide[] {
  return ALL_MODE_TEACHING_GUIDES;
}

export function getTeachingGuideByMode(modeId: TeachingModeId): ModeTeachingGuide {
  return (
    ALL_MODE_TEACHING_GUIDES.find((g) => g.modeId === modeId) ?? ALL_MODE_TEACHING_GUIDES[0]!
  );
}
