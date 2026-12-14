import type { MonumentId } from '../../models/entities';
import type { RngPort } from '../../models/rng';
import type {
  MonsterLevel,
  Up32EventCard,
  Up32GodBlessingDeck,
  Up32MarketState,
  Up32MonsterTraySlot,
  Up32QuestCard,
} from '../../models/up32';
import {
  UP32_EVENTS_DECK_CATALOG,
  UP32_MONSTER_LEVELS,
  UP32_QUESTS_DECK_CATALOG,
} from '../data/up32Catalog';

function shufflePure<T>(items: readonly T[], rng: RngPort): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = rng.nextInt(0, i);
    const tmp = arr[i];
    const swap = arr[j];
    if (tmp !== undefined && swap !== undefined) {
      arr[i] = swap;
      arr[j] = tmp;
    }
  }
  return arr;
}

function pickMonsterTrays(
  selectedMonsterIds: readonly string[],
  playerCount: number,
  rng: RngPort,
): Up32MonsterTraySlot[] {
  const pool =
    selectedMonsterIds.length >= 6
      ? selectedMonsterIds
      : ['chimera', 'cyclops', 'minotaur', 'hydra', 'medusa', 'cerberus', 'typhon'];

  const byLevel = (lvl: MonsterLevel): string[] => {
    const matching = pool.filter((id) => UP32_MONSTER_LEVELS[id] === lvl);
    if (matching.length >= 2) return shufflePure(matching, rng);
    const fallback = Object.entries(UP32_MONSTER_LEVELS)
      .filter(([, l]) => l === lvl)
      .map(([id]) => id);
    return shufflePure([...new Set([...matching, ...fallback])], rng);
  };

  const l1 = byLevel(1).slice(0, 2);
  const l2 = byLevel(2).slice(0, 2);
  const l3Count = playerCount >= 6 ? 3 : 2;
  const l3 = byLevel(3).slice(0, l3Count);

  return [
    ...l1.map((monsterId): Up32MonsterTraySlot => ({ monsterId, level: 1, status: 'tray', regionId: null })),
    ...l2.map((monsterId): Up32MonsterTraySlot => ({ monsterId, level: 2, status: 'tray', regionId: null })),
    ...l3.map((monsterId): Up32MonsterTraySlot => ({ monsterId, level: 3, status: 'tray', regionId: null })),
  ];
}

function buildGodBlessingDecks(
  godIds: readonly MonumentId[],
  playerCount: number,
): Up32GodBlessingDeck[] {
  const eligible = godIds.filter((g) => g !== 'atlas');
  const faceUpCount = playerCount === 2 || (playerCount === 3 && eligible.length >= 4) ? 1 : 2;
  return eligible.map((godId) => {
    // Cada Deus possui 10 cartas oficiais menos 3 removidas no UP 3.2 = 7 cartas
    const total = 7;
    const faceUp = Array.from({ length: faceUpCount }, (_, idx) => ({
      cardName: `${godId.toUpperCase()} Blessing #${idx + 1}`,
      exhausted: false,
    }));
    return {
      godId,
      faceUp,
      remainingDeckCount: total - faceUpCount,
    };
  });
}

export function createInitialUp32Market(
  playerCount: number,
  useAtlantisMap: boolean,
  useTroyMap: boolean,
  activeMonuments: readonly MonumentId[],
  selectedMonsterIds: readonly string[],
  rng: RngPort,
): Up32MarketState {
  // 1. Filtra UP Events Deck pelas expansões de mapa ativas (nunca existe carta p/ Troy)
  const allowedModules = new Set<'base' | 'atlantis' | 'troad'>(['base']);
  if (useAtlantisMap) allowedModules.add('atlantis');
  if (useTroyMap) allowedModules.add('troad');

  const eventDeck = shufflePure(
    UP32_EVENTS_DECK_CATALOG.filter((c) => allowedModules.has(c.module)),
    rng,
  );
  const eventDiscard: Up32EventCard[] = [];
  const monsterTrays = pickMonsterTrays(selectedMonsterIds, playerCount, rng);

  // 2. Setup inicial de Monstros: compra `playerCount` cartas de Evento e aplica apenas PLACE
  for (let i = 0; i < playerCount; i += 1) {
    const drawn = eventDeck.shift();
    if (!drawn) break;
    const trayIdx = monsterTrays.findIndex(
      (t) => t.level === drawn.placeLevel && t.status === 'tray',
    );
    if (trayIdx >= 0) {
      const target = monsterTrays[trayIdx];
      if (target) {
        monsterTrays[trayIdx] = { ...target, status: 'on-board', regionId: drawn.regionId };
      }
    }
    eventDiscard.push(drawn);
  }

  // 3. Revela 2 cartas face-up de Eventos
  const eventFaceUp = eventDeck.splice(0, 2);

  // 4. Monta Quests Deck de tamanho = playerCount + 1 e abre 3 Quests iniciais
  const shuffledQuests = shufflePure(UP32_QUESTS_DECK_CATALOG, rng).slice(0, playerCount + 1);
  const activeQuests = shuffledQuests.slice(0, 3);
  const questDeck = shuffledQuests.slice(3);

  return {
    eventDeck,
    eventFaceUp,
    eventDiscard,
    lastResolvedEvent: null,
    questDeck,
    activeQuests,
    completedQuestIds: [],
    monsterTrays,
    blessingDecks: buildGodBlessingDecks(activeMonuments, playerCount),
  };
}

export function drawUp32Event(
  market: Up32MarketState,
  source: 'faceup-0' | 'faceup-1' | 'deck',
  rng: RngPort,
): Up32MarketState {
  let eventDeck = [...market.eventDeck];
  const eventFaceUp = [...market.eventFaceUp];
  let eventDiscard = [...market.eventDiscard];

  let drawn: Up32EventCard | undefined;
  if (source === 'faceup-0' && eventFaceUp[0]) {
    [drawn] = eventFaceUp.splice(0, 1);
  } else if (source === 'faceup-1' && eventFaceUp[1]) {
    [drawn] = eventFaceUp.splice(1, 1);
  } else {
    if (eventDeck.length === 0 && eventDiscard.length > 0) {
      eventDeck = shufflePure(eventDiscard, rng);
      eventDiscard = [];
    }
    drawn = eventDeck.shift();
  }

  if (!drawn) return market;
  eventDiscard.push(drawn);

  const trays = [...market.monsterTrays];
  let placedMonsterId: string | null = null;

  // PLACE: pega o Monstro mais alto disponível na coluna do nível indicado
  const trayIdx = trays.findIndex((t) => t.level === drawn.placeLevel && t.status === 'tray');
  if (trayIdx >= 0) {
    const slot = trays[trayIdx];
    if (slot) {
      placedMonsterId = slot.monsterId;
      trays[trayIdx] = { ...slot, status: 'on-board', regionId: drawn.regionId };
    }
  }

  // ACTIVATE: ativa todos os Monstros já em campo dos 2 níveis indicados (do topo para baixo)
  const activatedMonsterIds: string[] = [];
  for (const lvl of drawn.activateLevels) {
    for (const t of trays) {
      if (t.level === lvl && t.status === 'on-board' && t.monsterId !== placedMonsterId) {
        activatedMonsterIds.push(t.monsterId);
      }
    }
  }

  const placeText = placedMonsterId
    ? `PLACE Nível ${drawn.placeLevel}: posicione ${placedMonsterId.toUpperCase()} em ${drawn.regionName}.`
    : `PLACE Nível ${drawn.placeLevel}: nenhum Monstro disponível na pilha.`;
  const actText =
    activatedMonsterIds.length > 0
      ? `ACTIVATE Níveis ${drawn.activateLevels.join(' e ')}: ative ${activatedMonsterIds.map((m) => m.toUpperCase()).join(', ')} (Prioridade: Region Attack > Stomp > Move).`
      : `ACTIVATE Níveis ${drawn.activateLevels.join(' e ')}: nenhum Monstro elegível no mapa.`;

  return {
    ...market,
    eventDeck,
    eventFaceUp,
    eventDiscard,
    monsterTrays: trays,
    lastResolvedEvent: {
      card: drawn,
      placedMonsterId,
      activatedMonsterIds,
      summary: `${placeText} ${actText}`,
    },
  };
}

export function refillUp32EventMarket(market: Up32MarketState, rng: RngPort): Up32MarketState {
  let eventDeck = [...market.eventDeck];
  const eventFaceUp = [...market.eventFaceUp];
  let eventDiscard = [...market.eventDiscard];

  while (eventFaceUp.length < 2) {
    if (eventDeck.length === 0 && eventDiscard.length > 0) {
      eventDeck = shufflePure(eventDiscard, rng);
      eventDiscard = [];
    }
    const next = eventDeck.shift();
    if (!next) break;
    eventFaceUp.push(next);
  }

  return {
    ...market,
    eventDeck,
    eventFaceUp,
    eventDiscard,
  };
}

export function refreshUp32MarketOnBuild(market: Up32MarketState, rng: RngPort): Up32MarketState {
  // Move as cartas face-up atuais para o fundo do deck e revela 2 novas
  const combined = [...market.eventDeck, ...market.eventFaceUp];
  const reshuffled = combined.length <= 2 ? shufflePure([...combined, ...market.eventDiscard], rng) : combined;
  const nextFaceUp = reshuffled.slice(0, 2);
  const nextDeck = reshuffled.slice(2);
  return {
    ...market,
    eventDeck: nextDeck,
    eventFaceUp: nextFaceUp,
    eventDiscard: combined.length <= 2 ? [] : market.eventDiscard,
  };
}

export function completeUp32Quest(market: Up32MarketState, questId: string): Up32MarketState {
  const activeQuests = market.activeQuests.filter((q) => q.id !== questId);
  const completedQuestIds = market.completedQuestIds.includes(questId)
    ? market.completedQuestIds
    : [...market.completedQuestIds, questId];
  return {
    ...market,
    activeQuests,
    completedQuestIds,
  };
}

export function revealNextUp32Quest(market: Up32MarketState): Up32MarketState {
  if (market.activeQuests.length >= 3 || market.questDeck.length === 0) {
    return market;
  }
  const [next, ...rest] = market.questDeck;
  if (!next) return market;
  return {
    ...market,
    questDeck: rest,
    activeQuests: [...market.activeQuests, next],
  };
}

export function markUp32MonsterSlain(market: Up32MarketState, monsterId: string): Up32MarketState {
  return {
    ...market,
    monsterTrays: market.monsterTrays.map((t) =>
      t.monsterId === monsterId ? { ...t, status: 'slain', regionId: null } : t,
    ),
  };
}

export function claimUp32BlessingSlot(
  market: Up32MarketState,
  godId: MonumentId,
  slotIndex: number,
): Up32MarketState {
  return {
    ...market,
    blessingDecks: market.blessingDecks.map((deck) => {
      if (deck.godId !== godId) return deck;
      const nextFaceUp = [...deck.faceUp];
      let remaining = deck.remainingDeckCount;
      if (remaining > 0) {
        remaining -= 1;
        const nextNum = 7 - remaining;
        nextFaceUp[slotIndex] = {
          cardName: `${godId.toUpperCase()} Blessing #${nextNum}`,
          exhausted: false,
        };
      } else {
        nextFaceUp.splice(slotIndex, 1);
      }
      return {
        ...deck,
        faceUp: nextFaceUp,
        remainingDeckCount: remaining,
      };
    }),
  };
}

export function exhaustUnclaimedUp32Blessings(market: Up32MarketState): Up32MarketState {
  return {
    ...market,
    blessingDecks: market.blessingDecks.map((deck) => ({
      ...deck,
      faceUp: deck.faceUp.map((slot) => ({ ...slot, exhausted: true })),
    })),
  };
}

export function getUp32QuestRegionDisplay(quest: Up32QuestCard, useAtlantis: boolean, useTroy: boolean): string {
  if (quest.source === 'atlantis' && !useAtlantis && quest.altRegionId) {
    return `${quest.altRegionId} (alt 2–4p)`;
  }
  if (quest.source === 'troad' && !useTroy && quest.altRegionId) {
    return `${quest.altRegionId} (alt 2–5p)`;
  }
  return quest.regionId;
}
