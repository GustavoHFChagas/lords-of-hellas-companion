import { describe, expect, it } from 'vitest';
import type { CompetitiveSetupConfig } from '../../src/models/competitive';
import {
  UP32_ACTIVE_GODS,
  UP32_EVENTS_DECK_CATALOG,
  UP32_MONSTER_LEVELS,
  UP32_REMOVED_ARTIFACTS,
  UP32_REMOVED_BLESSINGS,
} from '../../src/logic/data/up32Catalog';
import { filterUp32Diffs } from '../../src/logic/rules/diffEngine';
import { createInitialCompetitiveMatch, validateCompetitiveSetup } from '../../src/logic/competitive/setupEngine';
import {
  endPlayerTurn,
  executeActivateMonument,
  executeBuildMonument,
  toggleSpecialAction,
  updateRegionState,
} from '../../src/logic/competitive/turnEngine';
import { evaluateCompetitiveVictory } from '../../src/logic/competitive/victoryEngine';
import { evaluateBattleSide } from '../../src/logic/competitive/battleEngine';
import { evaluateDetailedHunt } from '../../src/logic/competitive/huntEngine';
import {
  drawUp32Event,
  exhaustUnclaimedUp32Blessings,
  refillUp32EventMarket,
} from '../../src/logic/competitive/up32DeckEngine';
import { createSeededRng } from '../../src/diplomat/rng_out';

const UP32_3P_CONFIG: CompetitiveSetupConfig = {
  ruleset: 'up-3.2',
  playerCount: 3,
  expansions: ['leonidas', 'dark-ages'],
  useAtlantisMap: false,
  useTroyMap: false,
  optionalModules: ['army-upgrades'],
  selectedMonsterIds: ['chimera', 'cyclops', 'minotaur', 'hydra', 'medusa', 'cerberus'],
  selectedQuests: ['Golden Fleece', 'Calydonian Hunt', 'Saving Prometheus'],
  messeniaGod: 'athena',
  players: [
    { id: 'p1', name: 'Gustavo', color: 'red', heroId: 'leonidas' },
    { id: 'p2', name: 'Atenas', color: 'blue', heroId: 'achilles' },
    { id: 'p3', name: 'Esparta', color: 'yellow', heroId: 'hector' },
  ],
};

describe('Fase 2 — Unofficial Patch 3.2 (@STEELHE4RT)', () => {
  it('audita os catálogos exatos do UP 3.2 (25 Events sem Troy, 4 Artifacts, 21 Blessings, 15 Monstros, 8 Deuses Ativos)', () => {
    expect(UP32_EVENTS_DECK_CATALOG).toHaveLength(25);
    expect(UP32_EVENTS_DECK_CATALOG.some((c) => c.regionId === 'troy')).toBe(false);
    expect(UP32_REMOVED_ARTIFACTS).toHaveLength(4);
    expect(Object.values(UP32_REMOVED_BLESSINGS).flat()).toHaveLength(21);
    expect(Object.keys(UP32_MONSTER_LEVELS)).toHaveLength(15);
    expect(UP32_ACTIVE_GODS).toHaveLength(8);
    expect(filterUp32Diffs('victory', '').length).toBeGreaterThanOrEqual(3);
    expect(filterUp32Diffs('all', 'Leadership').length).toBeGreaterThanOrEqual(1);
  });

  it('inicializa partida UP 3.2 com Atributos=2, Build Monument travado, Messenia Nível 3 Ativo e Decks Digitais', () => {
    const validation = validateCompetitiveSetup(UP32_3P_CONFIG);
    expect(validation.valid).toBe(true);

    const rng = createSeededRng(777);
    const state = createInitialCompetitiveMatch(UP32_3P_CONFIG, 'up32-1', rng);

    // Atributos começam em 2, sem Starting Bonus, com token em build-monument
    expect(state.players.every((p) => p.leadership === 2 && p.strength === 2 && p.speed === 2)).toBe(
      true,
    );
    expect(state.players.every((p) => p.usedSpecialActions.includes('build-monument'))).toBe(true);
    // Athena em Messenia já começa Nível 3 e isMesseniaActive
    expect(state.monuments['athena']?.level).toBe(3);
    expect(state.monuments['athena']?.isMesseniaActive).toBe(true);
    // Mercado digital UP 3.2 inicializado: 2 face-up Events, 3 Active Quests + 1 no deck (3+1=4), 6 Monster Trays
    expect(state.up32Market?.eventFaceUp).toHaveLength(2);
    expect(state.up32Market?.activeQuests).toHaveLength(3);
    expect(state.up32Market?.questDeck).toHaveLength(1);
    expect(state.up32Market?.monsterTrays).toHaveLength(6);
  });

  it('aplica Base+3 Monumentos, Activate Monument e desempate King of Kings pelo ativador + 3p Blue Land', () => {
    const rng = createSeededRng(42);
    let state = createInitialCompetitiveMatch(UP32_3P_CONFIG, 'up32-2', rng);

    // 1ª Special Action retira token de build-monument
    state = toggleSpecialAction(state, 'recruit');
    expect(state.players[0]?.usedSpecialActions).toEqual(['recruit']);

    // Build Monument até nível 3 em Zeus NÃO ativa automaticamente!
    state = executeBuildMonument(state, 'zeus'); // 1
    state = executeBuildMonument(state, 'zeus'); // 2
    state = executeBuildMonument(state, 'zeus'); // 3
    expect(state.monuments['zeus']?.level).toBe(3);
    expect(state.monuments['zeus']?.activated).toBe(false);

    // Agora usa Activate Monument -> dispara King of Kings (3 turnos)
    state = executeActivateMonument(state, 'zeus');
    expect(state.monuments['zeus']?.activated).toBe(true);
    expect(state.monuments['zeus']?.activatedByPlayerId).toBe('p1');

    // Simula 3 turnos do p1 com ninguém controlando Thessaly -> p1 (ativador) vence no UP 3.2!
    for (let i = 0; i < 9; i += 1) {
      state = endPlayerTurn(state);
    }
    expect(state.monuments['zeus']?.activationTokensLeft).toBe(0);
    const p1Win = evaluateCompetitiveVictory(state).find((p) => p.playerId === 'p1');
    expect(p1Win?.winCondition).toBe('king-of-kings');

    // Em 3p UP 3.2, Blue Land CONTA para 2 Lands!
    let state3p = createInitialCompetitiveMatch(UP32_3P_CONFIG, 'up32-3p', rng);
    for (const reg of ['euboea', 'boeotia', 'corinthia', 'attica', 'argolis', 'laconia', 'crete']) {
      state3p = updateRegionState(state3p, reg, { ownerPlayerId: 'p2', hoplites: 2 });
    }
    const p2Win = evaluateCompetitiveVictory(state3p).find((p) => p.playerId === 'p2');
    expect(p2Win?.landsControlled).toBe(2);
    expect(p2Win?.winCondition).toBe('lands');
  });

  it('valida 2p UP 3.2 (4 Templos), Leadership Card Limit, Hunt UP 3.2 e UP Events Market', () => {
    const rng = createSeededRng(99);
    const cfg2p: CompetitiveSetupConfig = {
      ...UP32_3P_CONFIG,
      playerCount: 2,
      players: UP32_3P_CONFIG.players.slice(0, 2),
    };
    let s2 = createInitialCompetitiveMatch(cfg2p, 'up32-2p', rng);
    for (const reg of ['epirus', 'chalkidiki', 'acarnania', 'phocis']) {
      s2 = updateRegionState(s2, reg, { ownerPlayerId: 'p1', hasTemple: true });
    }
    const p1 = evaluateCompetitiveVictory(s2).find((p) => p.playerId === 'p1');
    expect(p1?.templesTarget).toBe(4);
    expect(p1?.winCondition).toBe('temples');

    // Batalha UP 3.2: Leadership 2 limita a 2 cartas -> 3 cartas dispara cardLimitExceeded!
    const side = evaluateBattleSide(
      {
        heroId: 'leonidas',
        heroPresent: true,
        heroSpeed: 2,
        heroStrength: 2,
        heroLeadership: 2,
        hoplites: 5,
        fortifiedBonus: 0,
        extraStrengthBonus: 0,
        cardIds: ['charge', 'relentless-attack', 'shield-wall'],
      },
      'up-3.2',
    );
    expect(side.cardLimitExceeded).toBe(true);

    // Hunt UP 3.2: outro jogador com 4+ Control Tokens leva bandeja ao abate
    const hunt = evaluateDetailedHunt({
      monsterId: 'minotaur',
      heroStrength: 2,
      priorWoundSlotIds: ['minotaur-w1', 'minotaur-w2', 'minotaur-w3', 'minotaur-w4'],
      newWoundSlotIds: ['minotaur-w5'],
      heroInjuriesBefore: 0,
      injuriesTakenThisHunt: 1,
      endedBySpecialOrRetreat: false,
      ruleset: 'up-3.2',
      otherPlayerWoundsCount: 4,
    });
    expect(hunt?.outcome).toBe('slain');
    expect(hunt?.killRewards.some((r) => r.includes('4+ Control Tokens'))).toBe(true);

    // UP Events Market: sacar faceup-0, repor p/ 2, exaurir Blessings
    let market = s2.up32Market!;
    market = drawUp32Event(market, 'faceup-0', rng);
    expect(market.lastResolvedEvent).not.toBeNull();
    expect(market.eventFaceUp).toHaveLength(1);
    market = refillUp32EventMarket(market, rng);
    expect(market.eventFaceUp).toHaveLength(2);
    market = exhaustUnclaimedUp32Blessings(market);
    expect(market.blessingDecks.every((d) => d.faceUp.every((slot) => slot.exhausted))).toBe(true);
  });
});
