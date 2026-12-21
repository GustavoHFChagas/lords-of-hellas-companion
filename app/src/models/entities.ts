export type HeroId =
  | 'achilles'
  | 'heracles'
  | 'perseus'
  | 'helena'
  | 'leonidas'
  | 'odysseus'
  | 'cleito'
  | 'cassandra'
  | 'hector';

export type MonumentId =
  | 'zeus'
  | 'athena'
  | 'hermes'
  | 'poseidon'
  | 'hades'
  | 'hephaestus'
  | 'apollo'
  | 'atlas';

export type WeaponSymbol = 'sword' | 'spear' | 'axe' | 'bow' | 'mace' | 'torch' | 'shield' | 'any';

export type MonsterWeaponType = 'sword' | 'spear' | 'axe' | 'mace' | 'bow' | 'torch';

export type WoundRewardType = 'none' | 'priest' | 'artifact';

export interface MonsterWoundSlot {
  readonly id: string;
  readonly weapon: MonsterWeaponType;
  readonly reward: WoundRewardType;
}

export interface HeroSpec {
  readonly id: HeroId;
  readonly name: string;
  readonly ptBrName?: string;
  readonly source: 'base' | 'stretch-goal' | 'dark-ages' | 'kronos' | 'troy';
  readonly specialAbility: string;
  readonly startingBonus: string;
  readonly initialStatBoost?: {
    readonly leadership?: number;
    readonly strength?: number;
    readonly speed?: number;
  };
  readonly errataNote?: string;
  readonly up32Note?: string;
}

export interface MonsterSpec {
  readonly id: string;
  readonly name: string;
  readonly ptBrName?: string;
  readonly source: 'base' | 'dark-ages' | 'atlantis' | 'troy';
  readonly woundsToKill: number;
  readonly woundSlots: readonly MonsterWoundSlot[];
  readonly specialAttack: string;
  readonly regionAttack: string;
  readonly passive?: string;
  readonly rewardArtifact: string;
  readonly up32Level?: 1 | 2 | 3;
}

export interface MonumentLevelPower {
  readonly level: number;
  readonly title: string;
  readonly effect: string;
}

export interface MonumentSpec {
  readonly id: MonumentId;
  readonly name: string;
  readonly source: 'base' | 'dark-ages' | 'apollo' | 'atlas';
  readonly defaultRegion: string;
  readonly isMesseniaActiveOption: boolean;
  readonly simpleReplaces?: 'zeus' | 'athena' | 'hermes';
  readonly godArtifact: string;
  readonly levels: readonly MonumentLevelPower[];
}

export interface CombatCardSpec {
  readonly id: string;
  readonly name: string;
  readonly ptBrName?: string;
  readonly source: 'base' | 'dark-ages';
  readonly strength: number;
  readonly casualties: number;
  readonly weapon: WeaponSymbol;
  readonly huntEffect: string;
  readonly battleEffect: string;
}

export interface FaqEntry {
  readonly id: string;
  readonly category: 'general' | 'actions' | 'combat' | 'hunt' | 'monuments' | 'heroes' | 'victory';
  readonly question: string;
  readonly answer: string;
  readonly sourceRef: string;
}

export interface TeachingChapter {
  readonly step: number;
  readonly title: string;
  readonly durationMin: number;
  readonly summary: string;
  readonly bulletPoints: readonly string[];
  readonly tableTip: string;
}

export type CardExpansionSource =
  | 'base'
  | 'dark-ages'
  | 'atlantis'
  | 'troy'
  | 'apollo'
  | 'city-of-steel'
  | 'warlord'
  | 'terrain';

export interface BlessingSpec {
  readonly id: string;
  readonly name: string;
  readonly god: Exclude<MonumentId, 'atlas'>;
  readonly source: CardExpansionSource;
  readonly timing: 'passiva' | 'acao-especial' | 'batalha' | 'cacada' | 'recrutamento';
  readonly effect: string;
  readonly removedInUp32?: boolean;
  readonly up32Note?: string;
}

export interface ArtifactSpec {
  readonly id: string;
  readonly name: string;
  readonly category: 'god' | 'neutral' | 'monster';
  readonly source: CardExpansionSource;
  readonly origin: string;
  readonly reusable: boolean;
  readonly effect: string;
  readonly removedInUp32?: boolean;
}

export interface QuestSpec {
  readonly id: string;
  readonly name: string;
  readonly source: CardExpansionSource;
  readonly region: string;
  readonly up32AltRegion?: string;
  readonly requirements: string;
  readonly reward: string;
  readonly tableNote?: string;
}

export interface ArmyUpgradeSpec {
  readonly id: string;
  readonly name: string;
  readonly category: 'army-upgrade' | 'construct' | 'muse' | 'training' | 'terrain';
  readonly source: CardExpansionSource;
  readonly costOrTrigger: string;
  readonly effect: string;
}
