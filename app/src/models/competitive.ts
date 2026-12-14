import type { HeroId, MonumentId } from './entities';
import type { ExpansionId, RulesetId } from './ruleset';
import type { Up32MarketState } from './up32';

export type PlayerColor = 'red' | 'blue' | 'yellow' | 'green' | 'purple' | 'orange';

export type RegularActionId = 'hero-move' | 'hoplite-move' | 'prayer' | 'use-artifacts';

export type SpecialActionId =
  | 'recruit'
  | 'march'
  | 'build-temple'
  | 'prepare'
  | 'usurp'
  | 'hunt'
  | 'build-monument';

export type OptionalModuleId =
  | 'army-upgrades'
  | 'orichalkum-constructs'
  | 'chiron-training'
  | 'additional-combat-cards'
  | 'apollo-muses'
  | 'terrain-3d';

export interface CompetitivePlayerConfig {
  readonly id: string;
  readonly name: string;
  readonly color: PlayerColor;
  readonly heroId: HeroId;
}

export interface CompetitiveSetupConfig {
  readonly ruleset: RulesetId;
  readonly playerCount: 2 | 3 | 4 | 5 | 6;
  readonly expansions: readonly ExpansionId[];
  readonly useAtlantisMap: boolean;
  readonly useTroyMap: boolean;
  readonly optionalModules: readonly OptionalModuleId[];
  readonly selectedMonsterIds: readonly string[];
  readonly selectedQuests: readonly string[];
  readonly messeniaGod: MonumentId | null;
  readonly players: readonly CompetitivePlayerConfig[];
}

export interface CompetitivePlayerState {
  readonly id: string;
  readonly name: string;
  readonly color: PlayerColor;
  readonly heroId: HeroId;
  readonly leadership: number;
  readonly strength: number;
  readonly speed: number;
  readonly injuries: number;
  readonly priestsPool: number;
  readonly monstersSlain: number;
  readonly gloryTokens: number;
  readonly usedSpecialActions: readonly SpecialActionId[];
}

export interface RegionBoardState {
  readonly ownerPlayerId: string | null;
  readonly hoplites: number;
  readonly fortified: boolean;
  readonly hasTemple: boolean;
  readonly monsterId: string | null;
  readonly hasQuest: boolean;
}

export interface MonumentBoardState {
  readonly id: MonumentId;
  readonly regionId: string;
  readonly level: number; // 0..5 (Oficial) ou 0..3 (UP 3.2)
  readonly priestsPlaced: number; // 0..2
  readonly activated: boolean;
  readonly activatedByPlayerId: string | null;
  readonly activationTokensLeft: number; // 3 -> 0 (King of Kings)
  readonly isMesseniaActive?: boolean; // UP 3.2: já começa completo & ativo em Messenia
}

export interface ActiveMonsterState {
  readonly monsterId: string;
  readonly regionId: string | null;
  readonly wounds: number;
  readonly defeatedByPlayerId: string | null;
}

export interface SetupChecklistItem {
  readonly id: string;
  readonly label: string;
  readonly detail: string;
}

export interface CompetitiveMatchState {
  readonly matchId: string;
  readonly ruleset: RulesetId;
  readonly playerCount: 2 | 3 | 4 | 5 | 6;
  readonly expansions: readonly ExpansionId[];
  readonly useAtlantisMap: boolean;
  readonly useTroyMap: boolean;
  readonly optionalModules: readonly OptionalModuleId[];
  readonly selectedMonsterIds: readonly string[];
  readonly selectedQuests: readonly string[];
  readonly messeniaGod: MonumentId | null;
  readonly roundNumber: number;
  readonly activePlayerIndex: number;
  readonly regularActionsDone: readonly RegularActionId[];
  readonly players: readonly CompetitivePlayerState[];
  readonly regions: Readonly<Record<string, RegionBoardState>>;
  readonly monuments: Readonly<Record<string, MonumentBoardState>>;
  readonly activeMonsters: readonly ActiveMonsterState[];
  readonly templesTrackMax: 6 | 8;
  readonly templesTrackBuilt: number;
  readonly blessingDraftPending: boolean;
  readonly setupChecklistDone: readonly string[];
  readonly eventLog: readonly string[];
  readonly up32Market?: Up32MarketState | null;
}

export interface PlayerVictoryProgress {
  readonly playerId: string;
  readonly playerName: string;
  readonly color: PlayerColor;
  readonly landsControlled: number;
  readonly landsTarget: number;
  readonly controlledLandIds: readonly string[];
  readonly templesControlled: number;
  readonly templesTarget: number;
  readonly monstersSlain: number;
  readonly monstersTarget: number;
  readonly kingOfKingsActive: boolean;
  readonly kingOfKingsTurnsLeft: number | null;
  readonly isWinner: boolean;
  readonly winCondition: 'lands' | 'temples' | 'monsters' | 'king-of-kings' | null;
  readonly isThreateningWin: boolean;
}

export interface BattleSideInput {
  readonly heroId: HeroId | null;
  readonly heroPresent: boolean;
  readonly heroSpeed: number;
  readonly heroStrength: number;
  readonly heroLeadership: number;
  readonly hoplites: number;
  readonly fortifiedBonus: 0 | 1 | 2;
  readonly extraStrengthBonus: number;
  readonly cardIds: readonly string[];
}

export interface BattleSideBreakdown {
  readonly hopliteStrength: number;
  readonly fortificationStrength: number;
  readonly cardBaseStrength: number;
  readonly heroAbilityBonus: number;
  readonly extraBonus: number;
  readonly totalStrength: number;
  readonly totalCasualties: number;
  readonly casualtyLimitExceeded: boolean;
  readonly cardLimitExceeded?: boolean;
  readonly notes: readonly string[];
}

export interface BattleResolutionResult {
  readonly attacker: BattleSideBreakdown;
  readonly defender: BattleSideBreakdown;
  readonly winner: 'attacker' | 'defender' | 'tie-defender';
  readonly attackerTotalLosses: number;
  readonly defenderTotalLosses: number;
}
