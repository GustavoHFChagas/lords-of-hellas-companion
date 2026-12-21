export type TeachingModeId =
  | 'agon-archons'
  | 'competitive'
  | 'competitive-up32'
  | 'persian-invasion'
  | 'kronos-extinction'
  | 'steelheart-automa';

export interface TeachingLessonStep {
  readonly id: string;
  readonly stepNumber: number;
  readonly title: string;
  readonly durationLabel: string;
  readonly coreIdea: string;
  readonly tableSteps: readonly string[];
  readonly commonMistake: string;
  readonly practicalExample?: string;
}

export interface ModeTeachingGuide {
  readonly modeId: TeachingModeId;
  readonly title: string;
  readonly badge: string;
  readonly estimatedTime: string;
  readonly boardUsed: string;
  readonly summary: string;
  readonly steps: readonly TeachingLessonStep[];
}
