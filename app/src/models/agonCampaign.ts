import type { HeroId } from './entities';
import type { RulesetId } from './ruleset';
import type { AgonDifficulty, AgonDoctrineId } from './agon';

export type AgonCampaignLength = 3 | 5;

export type AgonVictoryMethod = 'lands' | 'temples' | 'monsters' | 'king-of-kings';

export type AgonScarType = 'golden-bastion' | 'consecrated-shrine' | 'blood-lair' | 'divine-pedestal';

export interface AgonRelicSpec {
  readonly id: string;
  readonly name: string;
  readonly godOrigin: string;
  readonly effect: string;
  readonly tableReminder: string;
}

export interface AgonNemesisTraitSpec {
  readonly id: string;
  readonly title: string;
  readonly triggerMethod: AgonVictoryMethod | 'any';
  readonly bonusRule: string;
}

export interface AgonActDecreeSpec {
  readonly id: string;
  readonly actNumber: number;
  readonly title: string;
  readonly epigraph: string;
  readonly tableRule: string;
  readonly bonusDifficultyNote: string;
}

export interface AgonCampaignArchon {
  readonly id: string;
  readonly name: string;
  readonly heroId: HeroId;
  readonly doctrineId: AgonDoctrineId;
  readonly victories: number;
  readonly defeats: number;
  readonly traitIds: readonly string[];
}

export interface AgonMapScar {
  readonly id: string;
  readonly actNumber: number;
  readonly regionId: string;
  readonly type: AgonScarType;
  readonly ownerTag: 'player' | 'archon';
  readonly ownerName: string;
  readonly summary: string;
}

export interface AgonActRecord {
  readonly actNumber: number;
  readonly actTitle: string;
  readonly decreeId: string;
  readonly winner: 'player' | 'archon';
  readonly winningArchonId: string | null;
  readonly winningArchonName: string | null;
  readonly victoryMethod: AgonVictoryMethod;
  readonly roundsPlayed: number;
  readonly relicChosenId: string | null;
  readonly scarRegionId: string;
  readonly scarType: AgonScarType;
}

export interface AgonCampaignSummaryScore {
  readonly totalGlory: number;
  readonly playerWins: number;
  readonly archonWins: number;
  readonly distinctVictoryMethods: number;
  readonly title: string;
  readonly verdict: string;
}

export interface AgonCampaignState {
  readonly campaignId: string;
  readonly title: string;
  readonly playerHeroId: HeroId;
  readonly length: AgonCampaignLength;
  readonly baseDifficulty: AgonDifficulty;
  readonly ruleset: RulesetId;
  readonly archonsPerAct: 2 | 3;
  readonly useAtlantisMap: boolean;
  readonly useTroyMap: boolean;
  readonly currentAct: number; // 1..length (ou length + 1 quando finalizada)
  readonly completed: boolean;
  readonly activeDecreeId: string;
  readonly pendingRelicChoices: readonly string[]; // preenchido após vitória até o jogador escolher 1
  readonly vengeanceTokens: number; // ganho ao perder um Ato -> +1 Combat Card inicial no próximo Ato
  readonly unlockedRelicIds: readonly string[];
  readonly nemesisRoster: readonly AgonCampaignArchon[];
  readonly mapScars: readonly AgonMapScar[];
  readonly actHistory: readonly AgonActRecord[];
  readonly activeActSessionLaunched: boolean;
  readonly log: readonly string[];
}

export interface AgonCampaignSetupConfig {
  readonly campaignId?: string;
  readonly title?: string;
  readonly playerHeroId: HeroId;
  readonly length: AgonCampaignLength;
  readonly baseDifficulty: AgonDifficulty;
  readonly ruleset: RulesetId;
  readonly archonsPerAct: 2 | 3;
  readonly useAtlantisMap: boolean;
  readonly useTroyMap: boolean;
}

export type AgonCampaignAction =
  | { readonly type: 'MARK_ACT_LAUNCHED' }
  | {
      readonly type: 'RECORD_ACT_RESULT';
      readonly winner: 'player' | 'archon';
      readonly winningArchonId: string | null;
      readonly victoryMethod: AgonVictoryMethod;
      readonly roundsPlayed: number;
      readonly scarRegionId: string;
    }
  | { readonly type: 'CLAIM_RELIC'; readonly relicId: string }
  | { readonly type: 'REROLL_NEXT_ACT_ROSTER' };
