import type { RngPort } from './rng';

export type SoloModeId =
  | 'persian-invasion'
  | 'kronos-extinction'
  | 'steelheart-automa'
  | 'agon-archons';

export interface SoloMapOverlay {
  readonly regionBadges: Readonly<Record<string, readonly string[]>>;
  readonly highlightedRegions: readonly string[];
  readonly arrows?: readonly {
    readonly from: string;
    readonly to: string;
    readonly label?: string;
  }[];
}

export interface SoloDirectiveStep {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly ruleRef?: string;
}

export interface SoloOutcome {
  readonly status: 'ongoing' | 'victory' | 'defeat';
  readonly reason?: string;
}

export interface SoloModePlugin<
  TState = unknown,
  TAction = unknown,
  TSetupConfig = Record<string, unknown>,
> {
  readonly id: SoloModeId;
  readonly name: string;
  readonly subtitle: string;
  readonly rulesetDependency: 'official' | 'up-3.2' | 'any';
  readonly supportsCoop: boolean;
  readonly mapSide: 'standard' | 'reverse-solo';
  readonly status: 'ready' | 'planned';

  createInitialState(config: TSetupConfig, rng: RngPort): TState;
  reduce(state: TState, action: TAction, rng: RngPort): TState;
  evaluateOutcome(state: TState): SoloOutcome;
  getCurrentDirectives(state: TState): readonly SoloDirectiveStep[];
  getMapOverlay(state: TState): SoloMapOverlay;
}
