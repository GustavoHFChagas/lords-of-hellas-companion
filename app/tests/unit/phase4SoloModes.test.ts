import { describe, expect, it } from 'vitest';
import {
  buildKronosAct1Deck,
  calculateKronosHunt,
  createInitialKronosExtinction,
  evaluateKronosOutcome,
  getKronosComputedStats,
  reduceKronosExtinction,
  resolveKronosAct2Matrix,
} from '../../src/logic/solo/kronosExtinction/kronosEngine';
import {
  AUTOMA_HERO_TABLE,
  calculateAutomaKingOfKingsVp,
  calculateAutomaPlanningScores,
  createInitialAutoma11State,
  planAutomaTurn,
  reduceAutoma11,
} from '../../src/logic/solo/automa11/automaEngine';
import {
  AGON_DOCTRINES,
  AGON_HERO_SIGNATURES,
  AGON_ORACLE_DECK,
  AGON_RULES_CHAPTERS,
  createInitialAgonState,
  decideArchonDuelCard,
  evaluateAgonOutcome,
  evaluateAutoHubris,
  generateRandomAgonRoster,
  getAgonTargetHighlights,
  reduceAgonState,
  resolveArchonClash,
} from '../../src/logic/solo/frente3Slot';
import { ALL_MODE_TEACHING_GUIDES } from '../../src/logic/data/modeTeachingGuides';
import { buildPhysicalSetupSpec } from '../../src/logic/data/modeSetupChecklists';
import { REGISTERED_SOLO_PLUGINS } from '../../src/logic/solo/pluginRegistry';
import { createSeededRng } from '../../src/diplomat/rng_out';

describe('Fase 4 — Kronos A.I. Extinction, Automa 1.1 & AGÔN (Frente 3)', () => {
  it('registra todos os 4 Solo Plugins prontos (ready) no pluginRegistry', () => {
    expect(REGISTERED_SOLO_PLUGINS).toHaveLength(4);
    expect(REGISTERED_SOLO_PLUGINS.every((p) => p.status === 'ready')).toBe(true);
  });

  it('valida Kronos A.I. Extinction: Deck Ato 1 (19 cartas), quebra automática de Correntes → Ato 2, Matriz & Caçada', () => {
    const deck = buildKronosAct1Deck();
    expect(deck).toHaveLength(19);
    expect(deck.filter((c) => c.type === 'destroy-temple')).toHaveLength(9);
    expect(deck.filter((c) => c.type === 'monster-terror')).toHaveLength(5);
    expect(deck.filter((c) => c.type === 'kronos-orders')).toHaveLength(5);

    const rng = createSeededRng(101);
    let state = createInitialKronosExtinction({ difficulty: 'moderate', harderAnger: false }, rng);
    expect(state.act).toBe(1);
    expect(getKronosComputedStats(state)).toEqual({ might: 2, anger: 1, authority: 1 });

    // Quebra 3 correntes: Templos destruídos = 2, 4 e Anger = 3 -> transita automaticamente para Ato 2!
    state = reduceKronosExtinction(state, { type: 'ADJUST_DESTROYED_TEMPLES', delta: 1 }, rng);
    state = reduceKronosExtinction(state, { type: 'ADJUST_DESTROYED_TEMPLES', delta: 1 }, rng); // 2 -> quebra #1
    expect(state.chains.filter((c) => c.broken)).toHaveLength(1);
    state = reduceKronosExtinction(state, { type: 'ADJUST_DESTROYED_TEMPLES', delta: 1 }, rng);
    state = reduceKronosExtinction(state, { type: 'ADJUST_DESTROYED_TEMPLES', delta: 1 }, rng); // 4 -> quebra #2
    expect(state.chains.filter((c) => c.broken)).toHaveLength(2);
    state = reduceKronosExtinction(state, { type: 'ADJUST_TALLEST_MONUMENT', delta: 1 }, rng); // 2
    state = reduceKronosExtinction(state, { type: 'ADJUST_TALLEST_MONUMENT', delta: 1 }, rng); // 3 -> quebra #3 -> ATO 2!
    expect(state.chains.every((c) => c.broken)).toBe(true);
    expect(state.act).toBe(2);

    // Matriz Ato 2
    expect(resolveKronosAct2Matrix(1, 3, 2).actionCode).toBe('ORDERS');
    expect(resolveKronosAct2Matrix(3, 4, 2).actionCode).toBe('DM');
    expect(resolveKronosAct2Matrix(3, 2, 4).actionCode).toBe('T');

    // Caçada especial vs Kronos (3 cartas: maior + menor, sem Might!) e vs Monstro (2 cartas: maior)
    expect(calculateKronosHunt({ target: 'kronos', drawnCardValues: [2, 5, 3] }).attackValue).toBe(
      7,
    );
    expect(calculateKronosHunt({ target: 'monster', drawnCardValues: [2, 4] }).attackValue).toBe(4);

    // Condições de vitória/derrota
    expect(evaluateKronosOutcome({ ...state, heroesLandsControlled: 4 }).status).toBe('victory');
    expect(evaluateKronosOutcome({ ...state, hostileLands: 5 }).status).toBe('defeat');
    expect(evaluateKronosOutcome({ ...state, destroyedMonuments: 3 }).status).toBe('defeat');
  });

  it('valida Unofficial Automa 1.1: Tabela 9 Heróis, Planning Scores (0–7), Hero Realignment e Endgame VP', () => {
    expect(AUTOMA_HERO_TABLE).toHaveLength(9);

    const rng = createSeededRng(303);
    let state = createInitialAutoma11State('leonidas');
    expect(state.priorities).toEqual({ leadership: 2, strength: 3, speed: 1 });

    const scores = calculateAutomaPlanningScores(state.heroId, state.priorities, state.inputs);
    expect(scores).toHaveLength(7);
    const plan = planAutomaTurn(state, rng);
    expect(plan.topThree.length).toBeGreaterThanOrEqual(1);

    // 3 falhas consecutivas em Hunt/Usurp disparam Hero Realignment (Strength -1, Speed +1)
    state = reduceAutoma11(state, { type: 'MARK_ACTION_FAILED', actionId: 'hunt' }, rng);
    state = reduceAutoma11(state, { type: 'MARK_ACTION_FAILED', actionId: 'usurp' }, rng);
    state = reduceAutoma11(state, { type: 'MARK_ACTION_FAILED', actionId: 'hunt' }, rng);
    expect(state.priorities.strength).toBe(2);
    expect(state.priorities.speed).toBe(2);
    expect(state.lastRealignmentNote).toContain('Hero Realignment');

    // King of Kings VP: 1*10 + 2*4 + 3*2 + 5*2 + 8*1 = 10 + 8 + 6 + 10 + 8 = 42 VP
    const vp = calculateAutomaKingOfKingsVp({
      playerName: 'Automa Leonidas',
      isAutoma: true,
      totalControlledPopulation: 10,
      regionsInFullLands: 4,
      templesControlled: 2,
      gloryTokens: 2,
      monstersSlain: 1,
    });
    expect(vp.totalVp).toBe(42);
  });

  it('valida AGÔN (Frente 3): 18 cartas Oráculo, 10 Doutrinas, 9 Assinaturas, Sorteio Aleatório, Duelo c/ Leonidas & Choque de Arcontes', () => {
    expect(AGON_ORACLE_DECK).toHaveLength(18);
    expect(AGON_DOCTRINES).toHaveLength(10);
    expect(AGON_HERO_SIGNATURES).toHaveLength(9);

    const rng = createSeededRng(505);
    let state = createInitialAgonState({ difficulty: 'estrategos', ruleset: 'official' }, rng);
    expect(state.archons).toHaveLength(2);
    expect(state.oracleDeck).toHaveLength(18);

    // Roda turno do Arconte 1 -> vira 1 carta do Oráculo e resolve ação
    state = reduceAgonState(state, { type: 'RUN_ARCHON_TURN', archonId: 'archon-1' }, rng);
    expect(state.oracleDeck).toHaveLength(17);
    expect(state.archons[0]?.lastCard).not.toBeNull();
    expect(state.archons[0]?.lastResolvedAction).not.toBeNull();

    // Duelo carta-a-carta com Leonidas: Charge (4 str, 2 casualties) ganha +2 Leonidas = +6 Força!
    const duel = decideArchonDuelCard({
      archonHeroId: 'leonidas',
      posture: 'Fúria',
      difficulty: 'estrategos',
      archonHoplites: 3,
      archonCurrentStrength: 3,
      playerCurrentStrength: 6,
      playerHasPassed: false,
      archonIsDefender: true,
      cardsPlayedSoFar: 0,
      casualtiesPlayedSoFar: 0,
      remainingHandCardIds: ['charge'],
      maxCardsAllowed: 4,
    });
    expect(duel.decision).toBe('play');
    expect(duel.leonidasBonus).toBe(2);
    expect(duel.addedStrength).toBe(6);

    // Checagem de limite ilegal de baixas: Charge (2 casualties) com apenas 1 Hoplite -> Arconte PASSA!
    const illegalDuel = decideArchonDuelCard({
      archonHeroId: 'leonidas',
      posture: 'Fúria',
      difficulty: 'estrategos',
      archonHoplites: 1,
      archonCurrentStrength: 1,
      playerCurrentStrength: 4,
      playerHasPassed: false,
      archonIsDefender: true,
      cardsPlayedSoFar: 0,
      casualtiesPlayedSoFar: 0,
      remainingHandCardIds: ['charge'],
      maxCardsAllowed: 4,
    });
    expect(illegalDuel.decision).toBe('pass');

    // Choque de Arcontes (10s)
    const clash = resolveArchonClash(state.archons[0]!, state.archons[1]!, 3, 3, 1);
    expect(clash.summary).toContain('Choque de Arcontes');
    expect(evaluateAgonOutcome(state).status).toBe('ongoing');

    // Regras embutidas & Mapa Competitivo interativo dentro de AGÔN
    expect(AGON_RULES_CHAPTERS).toHaveLength(6);
    expect(Object.keys(state.regions)).toHaveLength(19);
    const fullMapAgon = createInitialAgonState(
      { difficulty: 'estrategos', ruleset: 'official', useAtlantisMap: true, useTroyMap: true },
      rng,
    );
    expect(Object.keys(fullMapAgon.regions)).toHaveLength(26);
    const afterMapEdit = reduceAgonState(
      state,
      {
        type: 'UPDATE_REGION',
        regionId: 'laconia',
        patch: { ownerPlayerId: 'human-player', hoplites: 3, hasTemple: true },
      },
      rng,
    );
    expect(afterMapEdit.regions['laconia']?.ownerPlayerId).toBe('human-player');
    expect(afterMapEdit.regions['laconia']?.hoplites).toBe(3);
    expect(afterMapEdit.regions['laconia']?.hasTemple).toBe(true);

    // Sorteio aleatório de até 4 Arcontes com Heróis e Doutrinas únicos + exclusão do herói humano
    const randomRoster = generateRandomAgonRoster(4, rng, 'leonidas');
    expect(randomRoster).toHaveLength(4);
    expect(new Set(randomRoster.map((a) => a.heroId)).size).toBe(4);
    expect(new Set(randomRoster.map((a) => a.doctrineId)).size).toBe(4);
    expect(randomRoster.some((a) => a.heroId === 'leonidas')).toBe(false);

    // Partida com as 4 novas Doutrinas (Espartano, Oráculo, Tirano, Mirmidão)
    const fourArchonsState = createInitialAgonState(
      {
        difficulty: 'arconte',
        ruleset: 'up-3.2',
        useAtlantisMap: true,
        archons: [
          { name: 'Arconte I (O Espartano)', heroId: 'leonidas', doctrineId: 'espartano' },
          { name: 'Arconte II (O Oráculo)', heroId: 'perseus', doctrineId: 'oraculo' },
          { name: 'Arconte III (O Tirano)', heroId: 'odysseus', doctrineId: 'tirano' },
          { name: 'Arconte IV (O Mirmidão)', heroId: 'achilles', doctrineId: 'mirmidao' },
        ],
      },
      rng,
    );
    expect(fourArchonsState.archons).toHaveLength(4);
    const afterTiranoTurn = reduceAgonState(
      fourArchonsState,
      { type: 'RUN_ARCHON_TURN', archonId: 'archon-3' },
      rng,
    );
    expect(afterTiranoTurn.archons[2]?.lastResolvedAction).not.toBeNull();
  });

  it('valida Auto-sync Mapa ↔ Arcontes/Jogador, Auto-Húbris e Mira de Regiões Alvo no AGÔN', () => {
    const rng = createSeededRng(707);
    let state = createInitialAgonState({ difficulty: 'estrategos', ruleset: 'official' }, rng);
    expect(state.hubrisAutoMode).toBe(true);
    expect(state.hubrisAlert).toBe('none');

    // Sem Húbris: destaca regiões da Doutrina do Arconte (ex.: Monstro para o Caçador)
    state = reduceAgonState(
      state,
      { type: 'UPDATE_REGION', regionId: 'epirus', patch: { monsterId: 'medusa' } },
      rng,
    );
    const hunterHighlights = getAgonTargetHighlights(state, 'archon-2');
    expect(hunterHighlights.isHubris).toBe(false);
    expect(hunterHighlights.regionIds).toContain('epirus');

    // Jogador controla toda a Gray Land (argolis, laconia, crete) + 3/4 da Blue Land -> Auto-sync Lands = 1 + Auto-Húbris 'lands' destacando exatamente 'attica'!
    for (const rid of ['argolis', 'laconia', 'crete', 'euboea', 'boeotia', 'corinthia']) {
      state = reduceAgonState(
        state,
        { type: 'UPDATE_REGION', regionId: rid, patch: { ownerPlayerId: 'human-player' } },
        rng,
      );
    }
    expect(state.playerLandsControlled).toBe(1);
    expect(state.hubrisAlert).toBe('lands');
    const landHubris = evaluateAutoHubris(state);
    expect(landHubris.criticalRegionIds).toEqual(['attica']);
    const mapHubrisHl = getAgonTargetHighlights(state, 'archon-1');
    expect(mapHubrisHl.isHubris).toBe(true);
    expect(mapHubrisHl.regionIds).toEqual(['attica']);

    // Override manual pausa o Auto-Húbris; SET_HUBRIS_AUTO reativa e recalcula
    state = reduceAgonState(
      state,
      { type: 'SET_HUBRIS', alert: 'none', note: 'Sem Crise' },
      rng,
    );
    expect(state.hubrisAutoMode).toBe(false);
    expect(state.hubrisAlert).toBe('none');
    state = reduceAgonState(state, { type: 'SET_HUBRIS_AUTO' }, rng);
    expect(state.hubrisAutoMode).toBe(true);
    expect(state.hubrisAlert).toBe('lands');

    // Arconte 1 constrói 4 Templos -> Auto-sync archon.templesControlled = 4 e Auto-Húbris sobe para prioridade 'temples'
    for (const rid of ['epirus', 'chalkidiki', 'acarnania', 'aetolia']) {
      state = reduceAgonState(
        state,
        {
          type: 'UPDATE_REGION',
          regionId: rid,
          patch: { ownerPlayerId: 'archon-1', hasTemple: true },
        },
        rng,
      );
    }
    expect(state.archons[0]?.templesControlled).toBe(4);
    expect(state.hubrisAlert).toBe('temples');

    // Monumento no nível máximo (5 no official) -> Auto-Húbris prioridade máxima 'king-of-kings'
    for (let i = 0; i < 4; i += 1) {
      state = reduceAgonState(
        state,
        { type: 'ADJUST_MONUMENT', monumentId: 'zeus', delta: 1 },
        rng,
      );
    }
    expect(state.hubrisAlert).toBe('king-of-kings');
    expect(evaluateAutoHubris(state).criticalRegionIds).toContain('thessaly');

    // Vitória do Jogador Humano ao abater 3 Monstros
    let monsterState = createInitialAgonState({ difficulty: 'estrategos', ruleset: 'official' }, rng);
    monsterState = reduceAgonState(monsterState, { type: 'ADJUST_PLAYER_MONSTERS', delta: 1 }, rng);
    monsterState = reduceAgonState(monsterState, { type: 'ADJUST_PLAYER_MONSTERS', delta: 1 }, rng);
    expect(monsterState.hubrisAlert).toBe('monsters');
    monsterState = reduceAgonState(monsterState, { type: 'ADJUST_PLAYER_MONSTERS', delta: 1 }, rng);
    expect(evaluateAgonOutcome(monsterState).status).toBe('victory');
  });

  it('valida Teaching Mode interativo cobrindo todos os 6 modos de jogo (com destaque para AGÔN)', () => {
    const modeIds = ALL_MODE_TEACHING_GUIDES.map((g) => g.modeId);
    expect(ALL_MODE_TEACHING_GUIDES).toHaveLength(6);
    expect(modeIds).toEqual(
      expect.arrayContaining([
        'agon-archons',
        'competitive',
        'competitive-up32',
        'persian-invasion',
        'kronos-extinction',
        'steelheart-automa',
      ]),
    );
    const agonGuide = ALL_MODE_TEACHING_GUIDES.find((g) => g.modeId === 'agon-archons');
    expect(agonGuide?.steps).toHaveLength(8);
    for (const guide of ALL_MODE_TEACHING_GUIDES) {
      expect(guide.steps.length).toBeGreaterThanOrEqual(3);
      for (const step of guide.steps) {
        expect(step.tableSteps.length).toBeGreaterThanOrEqual(2);
        expect(step.commonMistake.length).toBeGreaterThan(10);
      }
    }
  });

  it('gera Checklists de Setup Físico dinâmicos para todos os 4 modos solo (AGÔN, Persa, Kronos, Automa)', () => {
    const agonSpec = buildPhysicalSetupSpec('agon-archons', {
      agonArchonCount: 3,
      agonDifficulty: 'olimpiano',
      agonRuleset: 'up-3.2',
      useAtlantisMap: true,
      useTroyMap: true,
    });
    expect(agonSpec.steps).toHaveLength(5);
    expect(agonSpec.boardSide).toContain('Atlantis');
    expect(agonSpec.boardSide).toContain('Troy');
    expect(agonSpec.steps[1]?.detail).toContain('+2 Hoplites extras');

    const persianSpec = buildPhysicalSetupSpec('persian-invasion');
    expect(persianSpec.steps).toHaveLength(4);
    expect(persianSpec.boardSide).toContain('VERSO');

    const kronosSpec = buildPhysicalSetupSpec('kronos-extinction', {
      kronosDifficulty: 'hard',
      kronosPlayerCount: 2,
    });
    expect(kronosSpec.steps).toHaveLength(4);
    expect(kronosSpec.steps[1]?.title).toContain('Corinthia');

    const automaSpec = buildPhysicalSetupSpec('steelheart-automa', { automaHeroName: 'Leonidas' });
    expect(automaSpec.steps).toHaveLength(4);
    expect(automaSpec.title).toContain('Leonidas');
    expect(automaSpec.steps[0]?.detail).toContain('Bluff');
  });
});
