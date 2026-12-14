export type KronosDifficulty = 'easy' | 'moderate' | 'hard';

export type KronosAct = 1 | 2;

export type KronosAct1CardType = 'destroy-temple' | 'monster-terror' | 'kronos-orders';

export interface KronosAct1Card {
  readonly id: string;
  readonly type: KronosAct1CardType;
  readonly title: string;
  readonly priorityList: readonly string[];
  readonly instruction: string;
}

export interface KronosChainCard {
  readonly id: string;
  readonly name: string;
  readonly activePower: string;
  readonly addedWounds: string;
  readonly broken: boolean;
  readonly usedThisCycle: boolean;
}

export interface KronosAct2Directive {
  readonly actionCode: 'ORDERS' | 'DM' | 'T';
  readonly title: string;
  readonly primaryStep: string;
  readonly fallbackStep: string;
  readonly moveStep: string;
}

export interface KronosExtinctionState {
  readonly sessionId: string;
  readonly difficulty: KronosDifficulty;
  readonly harderAnger: boolean;
  readonly playerCount: 1 | 2 | 3; // 1 = solo (2 heróis), 2-3 = co-op
  readonly startingRegion: string;
  readonly act: KronosAct;
  readonly turnNumber: number;
  readonly firstTurnDone: boolean;
  // Inputs que dirigem os Stats dinâmicos
  readonly monstersOnMap: number; // Might = min(5, max(1, monstersOnMap))
  readonly tallestMonumentLevel: number; // Anger (normal)
  readonly buildMonumentCount: number; // Anger (harder mode)
  readonly hostileLands: number; // Authority = 1..5 (5 = derrota!)
  readonly destroyedTemples: number; // Quebra chains no 2, 4, 6
  readonly destroyedMonuments: number; // 3 = derrota!
  readonly heroesLandsControlled: number; // 4 = vitória!
  readonly closureOfTartarDone: boolean;
  readonly kronosSlain: boolean;
  readonly findingOmphalosActive: boolean;
  // Baralho de Ato 1 (19 cartas: 9 Destroy Temple, 5 Monster Terror, 5 Kronos Orders)
  readonly act1Deck: readonly KronosAct1Card[];
  readonly act1Discard: readonly KronosAct1Card[];
  readonly lastAct1Card: KronosAct1Card | null;
  readonly lastAct2Directive: KronosAct2Directive | null;
  // Correntes (Wrath já ativa + 3 aleatórias)
  readonly chains: readonly KronosChainCard[];
  readonly brokenChainTriggers: readonly string[]; // evita quebrar 2x pelo mesmo gatilho
  readonly eventLog: readonly string[];
}

export interface KronosHuntCalcInput {
  readonly target: 'monster' | 'kronos';
  readonly drawnCardValues: readonly number[]; // 2 cartas p/ Monstro; 3 cartas p/ Kronos
}

export interface KronosHuntCalcResult {
  readonly attackValue: number;
  readonly effectRule: string;
  readonly summary: string;
}

export type KronosAction =
  | { readonly type: 'COMPLETE_FIRST_TURN' }
  | { readonly type: 'DRAW_KRONOS_TURN' }
  | { readonly type: 'BUILD_MONUMENT_TRIGGER' }
  | { readonly type: 'ADJUST_MONSTERS'; readonly delta: 1 | -1 }
  | { readonly type: 'ADJUST_TALLEST_MONUMENT'; readonly delta: 1 | -1 }
  | { readonly type: 'ADJUST_HOSTILE_LANDS'; readonly delta: 1 | -1 }
  | { readonly type: 'ADJUST_DESTROYED_TEMPLES'; readonly delta: 1 | -1 }
  | { readonly type: 'ADJUST_DESTROYED_MONUMENTS'; readonly delta: 1 | -1 }
  | { readonly type: 'ADJUST_HERO_LANDS'; readonly delta: 1 | -1 }
  | { readonly type: 'TOGGLE_CHAIN_USED'; readonly chainId: string }
  | { readonly type: 'TOGGLE_TARTAR_DOOR' }
  | { readonly type: 'TOGGLE_OMPHALOS' }
  | { readonly type: 'MARK_KRONOS_SLAIN' };
