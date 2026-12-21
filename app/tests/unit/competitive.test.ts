import { describe, expect, it } from 'vitest';
import { searchCompendium } from '../../src/adapters/competitiveVm';
import type { CompetitiveSetupConfig } from '../../src/models/competitive';
import {
  createInitialCompetitiveMatch,
  generateSetupChecklist,
  validateCompetitiveSetup,
} from '../../src/logic/competitive/setupEngine';
import {
  adjustMonumentPriests,
  advanceTempleTrackManual,
  dismissBlessingDraft,
  endPlayerTurn,
  executeBuildMonument,
  toggleRegularAction,
  updatePlayerStats,
  updateRegionState,
  toggleSpecialAction,
} from '../../src/logic/competitive/turnEngine';
import { getActiveRegionsForMatch } from '../../src/logic/data/boardGraph';
import { evaluateCompetitiveVictory } from '../../src/logic/competitive/victoryEngine';
import { evaluateBattleSide, resolveBattle } from '../../src/logic/competitive/battleEngine';
import {
  evaluateDetailedHunt,
  evaluateHuntProgress,
  rollMonsterDie,
} from '../../src/logic/competitive/huntEngine';
import { MONSTER_CATALOG } from '../../src/logic/data/monsters';
import { MONUMENT_CATALOG } from '../../src/logic/data/monuments';
import { COMBAT_CARD_CATALOG } from '../../src/logic/data/combatCards';
import { createSeededRng } from '../../src/diplomat/rng_out';

const SAMPLE_3P_CONFIG: CompetitiveSetupConfig = {
  ruleset: 'official',
  playerCount: 3,
  expansions: ['leonidas'],
  useAtlantisMap: false,
  useTroyMap: false,
  optionalModules: ['army-upgrades'],
  selectedMonsterIds: ['chimera', 'cyclops', 'sphinx', 'minotaur', 'hydra', 'medusa', 'cerberus'],
  selectedQuests: ['Golden Fleece', 'Calydonian Hunt', 'Saving Prometheus'],
  messeniaGod: null,
  players: [
    { id: 'p1', name: 'Gustavo', color: 'red', heroId: 'leonidas' },
    { id: 'p2', name: 'Atenas', color: 'blue', heroId: 'achilles' },
    { id: 'p3', name: 'Esparta', color: 'yellow', heroId: 'hector' },
  ],
};

describe('Fase 1 — Catálogos & Motores Competitivos (TDD)', () => {
  it('contém os catálogos completos de 15 Monstros, 8 Monumentos e 17 Cartas de Combate', () => {
    expect(MONSTER_CATALOG).toHaveLength(15);
    expect(MONUMENT_CATALOG).toHaveLength(8);
    expect(COMBAT_CARD_CATALOG.length).toBeGreaterThanOrEqual(17);
  });

  it('valida setup competitivo e detecta herói/cor duplicados', () => {
    const ok = validateCompetitiveSetup(SAMPLE_3P_CONFIG);
    expect(ok.valid).toBe(true);
    expect(ok.warnings.some((w) => w.includes('Blue Land'))).toBe(true);

    const dup = validateCompetitiveSetup({
      ...SAMPLE_3P_CONFIG,
      players: [
        { id: 'p1', name: 'A', color: 'red', heroId: 'leonidas' },
        { id: 'p2', name: 'B', color: 'red', heroId: 'leonidas' },
        { id: 'p3', name: 'C', color: 'yellow', heroId: 'hector' },
      ],
    });
    expect(dup.valid).toBe(false);
    expect(dup.errors.length).toBe(2);

    const checklist = generateSetupChecklist(SAMPLE_3P_CONFIG);
    expect(checklist.length).toBeGreaterThanOrEqual(5);
  });

  it('executa Build Monument: reseta Used Action Tokens, limpa Priests e dispara King of Kings no nível 5', () => {
    let state = createInitialCompetitiveMatch(SAMPLE_3P_CONFIG, 'm-1');
    // P1 usa Recruit e P2 usa March
    state = toggleSpecialAction(state, 'recruit');
    state = toggleRegularAction(state, 'hero-move');
    state = endPlayerTurn(state);
    state = toggleSpecialAction(state, 'march');
    state = adjustMonumentPriests(state, 'zeus', 1);
    expect(state.monuments['zeus']?.priestsPlaced).toBe(1);

    // Sobe Zeus até nível 5
    state = executeBuildMonument(state, 'zeus'); // 2
    state = executeBuildMonument(state, 'zeus'); // 3
    state = executeBuildMonument(state, 'zeus'); // 4
    state = executeBuildMonument(state, 'zeus'); // 5 -> ativa!

    expect(state.monuments['zeus']?.level).toBe(5);
    expect(state.monuments['zeus']?.activated).toBe(true);
    expect(state.monuments['zeus']?.activatedByPlayerId).toBe('p2');
    expect(state.monuments['zeus']?.activationTokensLeft).toBe(3);
    expect(state.monuments['zeus']?.priestsPlaced).toBe(0);
    // Todos os jogadores tiveram tokens resetados
    expect(state.players.every((p) => p.usedSpecialActions.length === 0)).toBe(true);

    // Regra FAQ: ao fim do turno do dono da carta (p2), reduz 1 token
    state = endPlayerTurn(state);
    expect(state.monuments['zeus']?.activationTokensLeft).toBe(2);
  });

  it('respeita a regra oficial de 3 jogadores: Blue Land NÃO conta para 2 Lands', () => {
    let state = createInitialCompetitiveMatch(SAMPLE_3P_CONFIG, 'm-2');
    // P1 controla toda a Blue Land (euboea, boeotia, corinthia, attica) + toda Gray Land (argolis, laconia, crete)
    for (const reg of ['euboea', 'boeotia', 'corinthia', 'attica', 'argolis', 'laconia', 'crete']) {
      state = updateRegionState(state, reg, { ownerPlayerId: 'p1', hoplites: 2 });
    }
    const progress = evaluateCompetitiveVictory(state);
    const p1 = progress.find((p) => p.playerId === 'p1');
    // Só conta Gray Land (1/2) porque Blue Land não conta em 3p oficial!
    expect(p1?.landsControlled).toBe(1);
    expect(p1?.isWinner).toBe(false);

    // Ao controlar também Red Land (epirus, macedonia, chalkidiki, thessaly) -> 2 Lands -> vence!
    for (const reg of ['epirus', 'macedonia', 'chalkidiki', 'thessaly']) {
      state = updateRegionState(state, reg, { ownerPlayerId: 'p1', hoplites: 2 });
    }
    const won = evaluateCompetitiveVictory(state).find((p) => p.playerId === 'p1');
    expect(won?.landsControlled).toBe(2);
    expect(won?.isWinner).toBe(true);
    expect(won?.winCondition).toBe('lands');
  });

  it('dispara Blessing Draft nos slots vermelhos do track de Templos e detecta vitória por 5 Templos', () => {
    let state = createInitialCompetitiveMatch(SAMPLE_3P_CONFIG, 'm-3');
    state = updateRegionState(state, 'epirus', { ownerPlayerId: 'p1', hasTemple: true });
    expect(state.blessingDraftPending).toBe(false);
    state = updateRegionState(state, 'chalkidiki', { ownerPlayerId: 'p1', hasTemple: true });
    expect(state.templesTrackBuilt).toBe(2);
    expect(state.blessingDraftPending).toBe(true);
    state = dismissBlessingDraft(state);
    expect(state.blessingDraftPending).toBe(false);

    for (const reg of ['acarnania', 'phocis', 'euboea']) {
      state = updateRegionState(state, reg, { ownerPlayerId: 'p1', hasTemple: true });
    }
    const p1 = evaluateCompetitiveVictory(state).find((p) => p.playerId === 'p1');
    expect(p1?.templesControlled).toBe(5);
    expect(p1?.winCondition).toBe('temples');
  });

  it('calcula Batalha corretamente com Leonidas (+1 por CADA Casualty Symbol), Hector, Achilles e empate p/ Defensor', () => {
    // Leonidas atacando com 3 Hoplites + Charge (4 str, 2 casualties) + Relentless Attack (3 str, 1 casualty)
    // Total casualties = 3 (<= 3 hoplites, legal!), bônus Leonidas = +3 -> 3 + 7 + 3 = 13 Força!
    const leonidasSide = evaluateBattleSide({
      heroId: 'leonidas',
      heroPresent: true,
      heroSpeed: 1,
      heroStrength: 1,
      heroLeadership: 1,
      hoplites: 3,
      fortifiedBonus: 0,
      extraStrengthBonus: 0,
      cardIds: ['charge', 'relentless-attack'],
    });
    expect(leonidasSide.casualtyLimitExceeded).toBe(false);
    expect(leonidasSide.totalCasualties).toBe(3);
    expect(leonidasSide.heroAbilityBonus).toBe(3);
    expect(leonidasSide.totalStrength).toBe(13);

    // Limite de baixas ilegal quando casualties > hoplites
    const illegal = evaluateBattleSide({
      heroId: 'leonidas',
      heroPresent: true,
      heroSpeed: 1,
      heroStrength: 1,
      heroLeadership: 1,
      hoplites: 1,
      fortifiedBonus: 0,
      extraStrengthBonus: 0,
      cardIds: ['charge'],
    });
    expect(illegal.casualtyLimitExceeded).toBe(true);

    // Empate favorece o Defensor (Hector fortificado +1 extra)
    const tie = resolveBattle(
      {
        heroId: 'achilles',
        heroPresent: true,
        heroSpeed: 2,
        heroStrength: 2,
        heroLeadership: 1,
        hoplites: 2,
        fortifiedBonus: 0,
        extraStrengthBonus: 0,
        cardIds: [], // 2 hoplites + 2 Achilles = 4
      },
      {
        heroId: 'hector',
        heroPresent: false,
        heroSpeed: 1,
        heroStrength: 1,
        heroLeadership: 2,
        hoplites: 2,
        fortifiedBonus: 1,
        extraStrengthBonus: 0,
        cardIds: [], // 2 hoplites + 1 fort + 1 Hector = 4
      },
    );
    expect(tie.winner).toBe('tie-defender');
    expect(tie.attackerTotalLosses).toBe(1);
    expect(tie.defenderTotalLosses).toBe(0);
  });

  it('simula Monster Die determinístico e calcula progresso de Caçada + vitória por 3 Monstros', () => {
    const rng = createSeededRng(101);
    const die = rollMonsterDie(rng);
    expect(['move', 'attack', 'move-and-attack', 'nothing']).toContain(die.face);

    const hunt = evaluateHuntProgress('minotaur', 3, 3, 2);
    expect(hunt?.isSlain).toBe(true);
    expect(hunt?.cardsToDraw).toBe(3);

    // Trilha real de ferimentos (Minotauro tem 5 slots: w1..w3 comuns, w4 axe/priest, w5 spear/priest)
    const detailedSlain = evaluateDetailedHunt({
      monsterId: 'minotaur',
      heroStrength: 3,
      priorWoundSlotIds: ['minotaur-w1', 'minotaur-w2', 'minotaur-w3'],
      newWoundSlotIds: ['minotaur-w4', 'minotaur-w5'],
      heroInjuriesBefore: 0,
      injuriesTakenThisHunt: 1,
      endedBySpecialOrRetreat: false,
      ruleset: 'official',
    });
    expect(detailedSlain?.outcome).toBe('slain');
    expect(detailedSlain?.unlockedSlotRewards).toEqual(['priest', 'priest']);
    expect(detailedSlain?.killRewards.some((r) => r.includes('Chifre de Minotauro'))).toBe(true);

    // Caçada parcial: causou 1 ferimento com recompensa de Artifact na Medusa, mas monstro sobreviveu
    const detailedPartial = evaluateDetailedHunt({
      monsterId: 'medusa',
      heroStrength: 2,
      priorWoundSlotIds: ['medusa-w1'],
      newWoundSlotIds: ['medusa-w6'],
      heroInjuriesBefore: 1,
      injuriesTakenThisHunt: 1,
      endedBySpecialOrRetreat: true,
      ruleset: 'official',
    });
    expect(detailedPartial?.outcome).toBe('wounded-survived');
    expect(detailedPartial?.remainingWounds).toBe(4);
    expect(detailedPartial?.unlockedSlotRewards).toEqual(['artifact']);
    expect(detailedPartial?.killRewards).toHaveLength(0);

    // Caçada fracassada com 0 ferimentos novos
    const detailedFail = evaluateDetailedHunt({
      monsterId: 'hydra',
      heroStrength: 2,
      priorWoundSlotIds: ['hydra-w1'],
      newWoundSlotIds: [],
      heroInjuriesBefore: 0,
      injuriesTakenThisHunt: 0,
      endedBySpecialOrRetreat: false,
      ruleset: 'official',
    });
    expect(detailedFail?.outcome).toBe('failed-no-wounds');
    expect(detailedFail?.unlockedSlotRewards).toHaveLength(0);

    // Interrupção por 4º Dano (Injury)
    const detailedKo = evaluateDetailedHunt({
      monsterId: 'cerberus',
      heroStrength: 2,
      priorWoundSlotIds: [],
      newWoundSlotIds: ['cerberus-w1'],
      heroInjuriesBefore: 2,
      injuriesTakenThisHunt: 2,
      endedBySpecialOrRetreat: false,
      ruleset: 'official',
    });
    expect(detailedKo?.outcome).toBe('hero-ko');
    expect(detailedKo?.totalHeroInjuriesAfter).toBe(3);

    let state = createInitialCompetitiveMatch(SAMPLE_3P_CONFIG, 'm-4');
    state = updatePlayerStats(state, 'p1', { monstersSlain: 3 });
    const p1 = evaluateCompetitiveVictory(state).find((p) => p.playerId === 'p1');
    expect(p1?.winCondition).toBe('monsters');
  });

  it('filtra regiões explicitamente por useAtlantisMap/useTroyMap e avança Temple Track via Build Temple', () => {
    expect(getActiveRegionsForMatch(3, [], false, false)).toHaveLength(19);
    expect(getActiveRegionsForMatch(3, [], true, false)).toHaveLength(22);
    expect(getActiveRegionsForMatch(3, [], false, true)).toHaveLength(23);
    expect(getActiveRegionsForMatch(3, [], true, true)).toHaveLength(26);

    let state = createInitialCompetitiveMatch(SAMPLE_3P_CONFIG, 'm-5');
    state = advanceTempleTrackManual(state);
    expect(state.templesTrackBuilt).toBe(1);
    expect(state.blessingDraftPending).toBe(false);
    state = advanceTempleTrackManual(state);
    expect(state.templesTrackBuilt).toBe(2);
    expect(state.blessingDraftPending).toBe(true);
  });

  it('valida Compêndio Expandido offline: Blessings (28), Artifacts (22), Quests (14) e Army Upgrades (12)', () => {
    const all = searchCompendium('');
    expect(all.blessings).toHaveLength(28);
    expect(all.artifacts).toHaveLength(22);
    expect(all.quests).toHaveLength(14);
    expect(all.armyUpgrades).toHaveLength(12);

    // 21 Blessings e 4 Neutral Artifacts marcados como removidos no UP 3.2
    expect(all.blessings.filter((b) => b.removedInUp32)).toHaveLength(21);
    expect(all.artifacts.filter((a) => a.removedInUp32)).toHaveLength(4);
    expect(all.artifacts.filter((a) => a.category === 'god')).toHaveLength(8);

    // Busca textual offline em cada categoria
    expect(searchCompendium('Thunder of Zeus').artifacts.some((a) => a.id === 'art-thunder-zeus')).toBe(true);
    expect(searchCompendium('Golden Fleece').quests.some((q) => q.id === 'quest-golden-fleece')).toBe(true);
    expect(searchCompendium('Automaton').armyUpgrades.some((u) => u.id === 'upg-construct-automaton')).toBe(true);
    expect(searchCompendium('Armory').blessings.some((b) => b.id === 'bl-zeus-armory')).toBe(true);
  });
});
