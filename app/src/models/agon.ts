import type { HeroId, MonumentId } from './entities';
import type { MonumentBoardState, PlayerColor, RegionBoardState } from './competitive';
import type { RulesetId } from './ruleset';

export type AgonDifficulty = 'iniciado' | 'estrategos' | 'arconte' | 'olimpiano';

export type AgonDoctrineId =
  | 'hegemon'
  | 'cacador'
  | 'hierofante'
  | 'arquiteto'
  | 'talassocrata'
  | 'forjador'
  | 'espartano'
  | 'oraculo'
  | 'tirano'
  | 'mirmidao';

export type AgonSeal = 'ares' | 'dominion' | 'glory' | 'faith' | 'guile' | 'olympus';

export type AgonMovementDirective = 'EXPANSÃO' | 'OFENSIVA' | 'CONSOLIDAÇÃO' | 'OPORTUNISMO';

export type AgonPosture = 'Cauteloso' | 'Disciplinado' | 'Fúria' | 'Blefe';

export type AgonSpecialAction =
  | 'Recruit'
  | 'March'
  | 'Build Temple'
  | 'Prepare'
  | 'Usurp'
  | 'Hunt'
  | 'Build Monument';

export interface AgonOracleCard {
  readonly number: number; // 1..18
  readonly name: string;
  readonly seal: AgonSeal;
  readonly movement: AgonMovementDirective;
  readonly posture: AgonPosture;
  readonly olympusPulse: string; // ignorado em 'iniciado'
}

export interface AgonDoctrineSpec {
  readonly id: AgonDoctrineId;
  readonly name: string;
  readonly epithet: string;
  readonly primaryGoal: string;
  readonly secondaryGoal: string;
  readonly monumentOrder: string;
  readonly spatialTarget: string;
  readonly buildMonumentMinUsed: number; // 2 p/ Arquiteto, 3 p/ demais
  readonly sealMap: Readonly<
    Record<AgonSeal, { readonly primary: AgonSpecialAction; readonly fallback: AgonSpecialAction }>
  >;
}

export interface AgonHeroSignature {
  readonly heroId: HeroId;
  readonly heroName: string;
  readonly naturalDoctrine: AgonDoctrineId;
  readonly startingBonus: string;
  readonly aiSignatureRule: string;
}

export type AgonHubrisType = 'none' | 'king-of-kings' | 'temples' | 'lands' | 'monsters';

export interface AgonArchonState {
  readonly id: string;
  readonly name: string;
  readonly color: PlayerColor;
  readonly heroId: HeroId;
  readonly doctrineId: AgonDoctrineId;
  readonly usedActions: readonly AgonSpecialAction[];
  readonly handCardIds: readonly string[]; // Mão Oculta REAL de Combat Cards!
  readonly landsControlled: number;
  readonly templesControlled: number;
  readonly monstersSlain: number;
  readonly injuries: number;
  readonly lastCard: AgonOracleCard | null;
  readonly lastResolvedAction: AgonSpecialAction | null;
  readonly lastActionWasFallback: boolean;
}

export interface AgonRulesChapter {
  readonly id: string;
  readonly number: string;
  readonly title: string;
  readonly summary: string;
  readonly bullets: readonly string[];
}

export interface AgonHubrisEvaluation {
  readonly alert: AgonHubrisType;
  readonly note: string;
  readonly criticalRegionIds: readonly string[];
}

export interface AgonMapHighlight {
  readonly regionIds: readonly string[];
  readonly reason: string;
  readonly isHubris: boolean;
}

export interface AgonState {
  readonly sessionId: string;
  readonly difficulty: AgonDifficulty;
  readonly ruleset: RulesetId;
  readonly useAtlantisMap: boolean;
  readonly useTroyMap: boolean;
  readonly playerColor: PlayerColor;
  readonly playerLandsControlled: number;
  readonly playerTemplesControlled: number;
  readonly playerMonstersSlain: number;
  readonly roundNumber: number;
  readonly activeArchonIndex: number;
  readonly oracleDeck: readonly AgonOracleCard[];
  readonly oracleDiscard: readonly AgonOracleCard[];
  readonly hubrisAutoMode: boolean;
  readonly hubrisAlert: AgonHubrisType;
  readonly hubrisRegionNote: string;
  readonly archons: readonly AgonArchonState[];
  readonly regions: Readonly<Record<string, RegionBoardState>>;
  readonly monuments: Readonly<Record<string, MonumentBoardState>>;
  readonly lastClashSummary: string | null;
  readonly eventLog: readonly string[];
}

export interface AgonDuelDecisionInput {
  readonly archonHeroId: HeroId;
  readonly posture: AgonPosture;
  readonly difficulty: AgonDifficulty;
  readonly archonHoplites: number;
  readonly archonCurrentStrength: number;
  readonly playerCurrentStrength: number;
  readonly playerHasPassed: boolean;
  readonly archonIsDefender: boolean;
  readonly cardsPlayedSoFar: number;
  readonly casualtiesPlayedSoFar: number;
  readonly remainingHandCardIds: readonly string[];
  readonly maxCardsAllowed: number;
}

export interface AgonDuelDecisionResult {
  readonly decision: 'play' | 'pass';
  readonly cardId: string | null;
  readonly cardName: string | null;
  readonly addedStrength: number;
  readonly addedCasualties: number;
  readonly leonidasBonus: number;
  readonly reason: string;
}

export interface AgonClashResult {
  readonly attackerName: string;
  readonly defenderName: string;
  readonly attackerTotal: number;
  readonly defenderTotal: number;
  readonly attackerLosses: number;
  readonly defenderLosses: number;
  readonly winnerName: string;
  readonly summary: string;
}

export type AgonAction =
  | { readonly type: 'RUN_ARCHON_TURN'; readonly archonId: string }
  | { readonly type: 'RESET_ALL_TOKENS'; readonly triggeredBy: string }
  | { readonly type: 'SET_HUBRIS'; readonly alert: AgonHubrisType; readonly note: string }
  | { readonly type: 'SET_HUBRIS_AUTO' }
  | { readonly type: 'ADJUST_PLAYER_MONSTERS'; readonly delta: 1 | -1 }
  | {
      readonly type: 'ADJUST_ARCHON_STAT';
      readonly archonId: string;
      readonly stat: 'landsControlled' | 'templesControlled' | 'monstersSlain' | 'injuries';
      readonly delta: 1 | -1;
    }
  | { readonly type: 'DRAW_ARCHON_COMBAT_CARD'; readonly archonId: string }
  | { readonly type: 'CONSUME_ARCHON_COMBAT_CARD'; readonly archonId: string; readonly cardId: string }
  | {
      readonly type: 'RESOLVE_ARCHON_CLASH';
      readonly attackerId: string;
      readonly defenderId: string;
      readonly attackerHoplites: number;
      readonly defenderHoplites: number;
      readonly defenderFortBonus: 0 | 1 | 2;
    }
  | {
      readonly type: 'UPDATE_REGION';
      readonly regionId: string;
      readonly patch: Partial<RegionBoardState>;
    }
  | {
      readonly type: 'ADJUST_MONUMENT';
      readonly monumentId: MonumentId;
      readonly delta: 1 | -1;
    };
