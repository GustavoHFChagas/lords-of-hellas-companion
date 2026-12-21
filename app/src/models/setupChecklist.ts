import type { AgonDifficulty } from './agon';
import type { RulesetId } from './ruleset';
import type { KronosDifficulty } from './kronosExtinction';

export type PhysicalSetupModeId =
  | 'agon-archons'
  | 'persian-invasion'
  | 'kronos-extinction'
  | 'steelheart-automa';

export type SetupStepCategory = 'board' | 'minis' | 'cards' | 'tokens';

export interface PhysicalSetupStep {
  readonly id: string;
  readonly category: SetupStepCategory;
  readonly title: string;
  readonly detail: string;
  readonly highlightNote?: string;
}

export interface ModePhysicalSetupSpec {
  readonly modeId: PhysicalSetupModeId;
  readonly title: string;
  readonly boardSide: string;
  readonly estimatedMinutes: string;
  readonly steps: readonly PhysicalSetupStep[];
}

export interface PhysicalSetupContext {
  readonly agonArchonCount?: number;
  readonly agonDifficulty?: AgonDifficulty;
  readonly agonRuleset?: RulesetId;
  readonly useAtlantisMap?: boolean;
  readonly useTroyMap?: boolean;
  readonly kronosDifficulty?: KronosDifficulty;
  readonly kronosPlayerCount?: 1 | 2 | 3;
  readonly automaHeroName?: string;
}
