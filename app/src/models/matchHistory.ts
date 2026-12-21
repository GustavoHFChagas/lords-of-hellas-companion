import type { HeroId } from './entities';
import type { RulesetId } from './ruleset';

export type HistoryModeId =
  | 'competitive'
  | 'competitive-up32'
  | 'persian-invasion'
  | 'kronos-extinction'
  | 'steelheart-automa'
  | 'agon-archons';

export type MatchHistoryOutcome = 'victory' | 'defeat';

export interface MatchHistoryEntry {
  readonly id: string;
  readonly playedAtIso: string;
  readonly modeId: HistoryModeId;
  readonly ruleset: RulesetId;
  readonly heroId: HeroId;
  readonly outcome: MatchHistoryOutcome;
  readonly victoryCondition: string;
  readonly rounds: number;
  readonly opponentsSummary: string;
  readonly notes: string;
}

export interface HeroHistorySummary {
  readonly heroId: HeroId;
  readonly played: number;
  readonly wins: number;
  readonly winRatePct: number;
}

export interface ModeHistorySummary {
  readonly modeId: HistoryModeId;
  readonly played: number;
  readonly wins: number;
  readonly winRatePct: number;
}

export interface MatchHistoryStats {
  readonly totalMatches: number;
  readonly victories: number;
  readonly defeats: number;
  readonly winRatePct: number;
  readonly bestWinStreak: number;
  readonly favoriteHeroId: HeroId | null;
  readonly byHero: readonly HeroHistorySummary[];
  readonly byMode: readonly ModeHistorySummary[];
}
