import type { MonumentId } from './entities';

export type MonsterLevel = 1 | 2 | 3;

export interface Up32EventCard {
  readonly id: string;
  readonly regionId: string;
  readonly regionName: string;
  readonly module: 'base' | 'atlantis' | 'troad';
  readonly placeLevel: MonsterLevel;
  readonly activateLevels: readonly [MonsterLevel, MonsterLevel];
}

export interface Up32QuestCard {
  readonly id: string;
  readonly name: string;
  readonly regionId: string;
  readonly altRegionId?: string;
  readonly source: 'base' | 'atlantis' | 'troad';
  readonly summary: string;
}

export interface Up32MonsterTraySlot {
  readonly monsterId: string;
  readonly level: MonsterLevel;
  readonly status: 'tray' | 'on-board' | 'slain';
  readonly regionId: string | null;
}

export interface Up32BlessingSlot {
  readonly cardName: string;
  readonly exhausted: boolean;
}

export interface Up32GodBlessingDeck {
  readonly godId: MonumentId;
  readonly faceUp: readonly Up32BlessingSlot[];
  readonly remainingDeckCount: number;
}

export interface Up32ResolvedEvent {
  readonly card: Up32EventCard;
  readonly placedMonsterId: string | null;
  readonly activatedMonsterIds: readonly string[];
  readonly summary: string;
}

export interface Up32MarketState {
  readonly eventDeck: readonly Up32EventCard[];
  readonly eventFaceUp: readonly Up32EventCard[];
  readonly eventDiscard: readonly Up32EventCard[];
  readonly lastResolvedEvent: Up32ResolvedEvent | null;
  readonly questDeck: readonly Up32QuestCard[];
  readonly activeQuests: readonly Up32QuestCard[];
  readonly completedQuestIds: readonly string[];
  readonly monsterTrays: readonly Up32MonsterTraySlot[];
  readonly blessingDecks: readonly Up32GodBlessingDeck[];
}

export interface Up32ActiveGodGuide {
  readonly godId: MonumentId;
  readonly name: string;
  readonly complexity: 'Baixa' | 'Moderada' | 'Alta';
  readonly recommendedPlayers: string;
  readonly pairedModules: string;
  readonly setupRule: string;
  readonly prayerRule: string;
  readonly keyMechanics: readonly string[];
}
