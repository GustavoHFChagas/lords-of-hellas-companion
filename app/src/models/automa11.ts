import type { HeroId } from './entities';

export type AutomaSpecialActionId =
  | 'prepare'
  | 'hunt'
  | 'usurp'
  | 'build-temple'
  | 'recruit'
  | 'march'
  | 'build-monument';

export type AutomaPriorityKey = 'leadership' | 'strength' | 'speed';

export interface AutomaHeroTableRow {
  readonly heroId: HeroId;
  readonly heroName: string;
  readonly initialPriority: Readonly<Record<AutomaPriorityKey, number>>;
  readonly startingRegions: {
    readonly flameOrBoth: string;
    readonly arrow: string;
    readonly empty: string;
  };
  readonly startingBonusNote: string;
}

export interface AutomaBoardInputs {
  readonly performedQuestStepThisTurn: boolean;
  readonly monstersOnBoard: number;
  readonly slayerUnwinnable: boolean;
  readonly allTemplesBuilt: boolean;
  readonly hoplitesInSupply: number;
  readonly hoplitesOnBoard: number;
  readonly maxArmyInOneRegion: number;
  readonly regionsWith2PlusHoplites: number;
  readonly injuries: number;
  readonly combatCardsInHand: number;
  readonly chargedArtifacts: number;
  readonly gloryTokens: number;
  readonly controlTokensOnMap: number;
  readonly citiesControlled: number;
  readonly shrinesControlled: number;
  readonly templesControlled: number;
  readonly totalTemplesAllPlayers: number;
  readonly draftOnNextTempleSlot: boolean;
  readonly priestsInPool: number;
  readonly monstersSlain: number;
  readonly leadership: number;
  readonly strength: number;
  readonly speed: number;
  readonly usedActions: readonly AutomaSpecialActionId[];
}

export interface AutomaActionScoreResult {
  readonly actionId: AutomaSpecialActionId;
  readonly label: string;
  readonly isTopRow: boolean;
  readonly score: number;
  readonly unavailableReason: string | null;
  readonly reasons: readonly string[];
  readonly alignedPriority: AutomaPriorityKey | null;
}

export interface AutomaPlannedTurnResult {
  readonly dieFace: 'flame' | 'both' | 'arrow' | 'empty' | 'auto-build';
  readonly dieLabel: string;
  readonly topThree: readonly AutomaActionScoreResult[];
  readonly plannedAction: AutomaSpecialActionId;
  readonly supportingAction: AutomaSpecialActionId | null;
  readonly autoBuildMonumentTriggered: boolean;
  readonly scores: readonly AutomaActionScoreResult[];
}

export interface AutomaVpInput {
  readonly playerName: string;
  readonly isAutoma: boolean;
  readonly totalControlledPopulation: number; // 1 VP cada
  readonly regionsInFullLands: number; // 2 VP cada
  readonly templesControlled: number; // 3 VP cada
  readonly gloryTokens: number; // 5 VP cada
  readonly monstersSlain: number; // 8 VP cada
}

export interface AutomaVpResult {
  readonly playerName: string;
  readonly isAutoma: boolean;
  readonly totalVp: number;
  readonly breakdown: string;
}

export interface Automa11State {
  readonly sessionId: string;
  readonly heroId: HeroId;
  readonly priorities: Readonly<Record<AutomaPriorityKey, number>>;
  readonly startingRegionRolled: string | null;
  readonly failedActionsOnHero: readonly AutomaSpecialActionId[];
  readonly failedMarkersRemaining: number; // começa em 2
  readonly inputs: AutomaBoardInputs;
  readonly lastPlan: AutomaPlannedTurnResult | null;
  readonly lastRealignmentNote: string | null;
  readonly eventLog: readonly string[];
}

export type Automa11Action =
  | { readonly type: 'SELECT_HERO'; readonly heroId: HeroId }
  | { readonly type: 'ROLL_STARTING_REGION' }
  | { readonly type: 'UPDATE_INPUTS'; readonly patch: Partial<AutomaBoardInputs> }
  | { readonly type: 'TOGGLE_USED_ACTION'; readonly actionId: AutomaSpecialActionId }
  | { readonly type: 'ADJUST_PRIORITY'; readonly key: AutomaPriorityKey; readonly delta: 1 | -1 }
  | { readonly type: 'PLAN_TURN' }
  | { readonly type: 'MARK_ACTION_FAILED'; readonly actionId: AutomaSpecialActionId }
  | { readonly type: 'RESET_ROUND_TOKENS' };
