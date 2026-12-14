export type PersianAct = 'prologue' | 'act1' | 'aftermath' | 'act2' | 'finished';

export type PopulationAttitude = 'hostile' | 'wary' | 'neutral' | 'loyal';

export type PersianLandId = 'red' | 'yellow' | 'blue' | 'orange' | 'gray';

export type SoloSpecialActionId =
  | 'recruit'
  | 'march'
  | 'build-temple'
  | 'prepare'
  | 'usurp'
  | 'hunt'
  | 'pass';

export interface PersianPrologueMonsterEntry {
  readonly minToken: number;
  readonly maxToken: number;
  readonly monsterId: string;
  readonly monsterName: string;
  readonly regionId: string;
}

export interface PersianQuestSpec {
  readonly id: string;
  readonly minToken: number;
  readonly maxToken: number;
  readonly name: string;
  readonly regionId: string;
  readonly story: string;
  readonly failedPenaltyTitle: string;
  readonly failedPenaltyEffect: string;
}

export interface PersianScriptSpec {
  readonly number: number; // 1..24
  readonly act: 1 | 2;
  readonly story: string;
  readonly effectText: string;
  readonly mobilizationDelta: number;
  readonly invasionDelta: number;
  readonly monsterPhase: boolean;
  readonly spyingPhase?: boolean;
  readonly spyRegion?: string;
  readonly monsterSpawn?: { readonly monsterId: string; readonly regionId: string };
  readonly reducesInvasionIfBehind?: boolean;
  readonly lowersNorthAttitude?: boolean;
  readonly lowersPersianLandAttitude?: boolean;
}

export interface SoloMonsterDieResult {
  readonly face: 'terror' | 'clash' | 'move' | 'clash-and-move';
  readonly label: string;
  readonly instruction: string;
}

export interface PersianSoloFaqEntry {
  readonly id: string;
  readonly question: string;
  readonly answer: string;
}

export interface PersianActiveQuestState {
  readonly questId: string;
  readonly status: 'active' | 'completed' | 'failed';
}

export interface PersianCampaignState {
  readonly campaignId: string;
  readonly act: PersianAct;
  readonly heroSpeed: number;
  readonly heroStrength: number;
  readonly heroLeadership: number;
  readonly heroInjuries: number;
  readonly availableTokens: readonly number[]; // 1..24 que ainda NÃO saíram
  readonly discardedTokens: readonly number[]; // permanentes (nunca voltam!)
  readonly prologueMonsterRolls: readonly { readonly token: number; readonly result: string }[];
  readonly prologueQuestRolls: readonly { readonly token: number; readonly result: string }[];
  readonly invasionTrack: number; // 0..10
  readonly victoryCounter: number; // 0..10 (Ato II)
  readonly mobilizationTrack: number; // 0..4 (4 = MARCH!)
  readonly mobilizationTriggeredCount: number;
  readonly spyRegions: readonly string[]; // até 4 espiões no mapa (Command = 1 + len)
  readonly vanguardStep: number; // 0=Chalkidiki, 1=Macedonia, 2=Thessaly, 3=Locris, 4=Phocis
  readonly vanguardHoplites: number;
  readonly attitudes: Readonly<Record<PersianLandId, PopulationAttitude>>;
  readonly gloryTokensOwned: readonly PersianLandId[];
  readonly quests: readonly PersianActiveQuestState[];
  readonly monuments: Readonly<{ zeus: number; athena: number; hermes: number }>;
  readonly templesBuilt: number; // 0..6
  readonly usedSpecialActions: readonly SoloSpecialActionId[];
  readonly act1EndReason: 'vanguard-defeated' | 'invasion-10' | 'oracle-destroyed' | null;
  readonly oracleSaved: boolean;
  readonly aftermathDone: readonly string[];
  readonly failedQuestPenaltiesApplied: readonly string[];
  readonly persianControlTokensOnMap: number; // 13 = derrota no Ato II (inclui 2 contadores => 11 no mapa ou total 13)
  readonly persianFullLands: number; // 2 = derrota no Ato II
  readonly playerRegionsControlled: number;
  readonly activeScript: PersianScriptSpec | null;
  readonly lastDrawnToken: number | null;
  readonly lastSoloMonsterDie: SoloMonsterDieResult | null;
  readonly eventLog: readonly string[];
}

export interface PersianBattleInput {
  readonly playerHoplites: number;
  readonly playerCardStrength: number;
  readonly playerCardCasualties: number;
  readonly achillesPresent: boolean;
  readonly achillesSpeed: number;
  readonly achillesStrength: number;
  readonly playerFortifiedBonus: 0 | 1 | 2;
  readonly playerExtraBonus: number;
  readonly persianHoplites: number; // cada 1 vale 2 Força!
  readonly attackingPersianControlToken: boolean; // soma valor do Invasion Track!
  readonly invasionTrack: number;
  readonly commandTrack: number; // 1..5
  readonly persianCardStrength: number;
  readonly landAttitude: PopulationAttitude;
  readonly playerIsDefender: boolean;
}

export interface PersianBattleResult {
  readonly playerTotalStrength: number;
  readonly persianTotalStrength: number;
  readonly attitudeBonusToPersians: number;
  readonly persianCardsToDraw: number;
  readonly flankAttackPersianModels: number;
  readonly tacticalManeuverXerxesLeadership: number;
  readonly winner: 'player' | 'persians';
  readonly playerLosses: number;
  readonly summary: string;
}

export type PersianAction =
  | { readonly type: 'RUN_PROLOGUE' }
  | { readonly type: 'BEGIN_ACT1' }
  | { readonly type: 'USE_SPECIAL_ACTION'; readonly action: SoloSpecialActionId }
  | { readonly type: 'ADJUST_VANGUARD_HOPLITES'; readonly delta: 1 | -1 }
  | { readonly type: 'MOVE_VANGUARD'; readonly delta: 1 | -1 }
  | { readonly type: 'ADJUST_INVASION'; readonly delta: 1 | -1 }
  | { readonly type: 'ADJUST_VICTORY_COUNTER'; readonly delta: 1 | -1 }
  | { readonly type: 'ADJUST_MOBILIZATION'; readonly delta: 1 | -1 }
  | { readonly type: 'RESET_MOBILIZATION' }
  | { readonly type: 'CHANGE_ATTITUDE'; readonly land: PersianLandId; readonly delta: 1 | -1 }
  | { readonly type: 'TOGGLE_QUEST_COMPLETE'; readonly questId: string }
  | { readonly type: 'ADJUST_MONUMENT'; readonly god: 'zeus' | 'athena' | 'hermes'; readonly delta: 1 | -1 }
  | { readonly type: 'ADD_SPY'; readonly region: string }
  | { readonly type: 'REMOVE_SPY'; readonly index: number }
  | { readonly type: 'ADJUST_HERO_STAT'; readonly stat: 'heroSpeed' | 'heroStrength' | 'heroLeadership' | 'heroInjuries' | 'templesBuilt' | 'persianControlTokensOnMap' | 'persianFullLands' | 'playerRegionsControlled'; readonly delta: 1 | -1 }
  | { readonly type: 'TRIGGER_ACT1_END'; readonly reason: 'vanguard-defeated' | 'invasion-10' | 'oracle-destroyed' }
  | { readonly type: 'TOGGLE_AFTERMATH_STEP'; readonly stepId: string }
  | { readonly type: 'START_ACT2' }
  | { readonly type: 'ROLL_SOLO_MONSTER_DIE' };
