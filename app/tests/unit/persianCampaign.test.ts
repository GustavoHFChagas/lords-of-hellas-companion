import { describe, expect, it } from 'vitest';
import {
  ACT1_AFTERMATH_STEPS,
  ACT1_SCRIPTS,
  ACT2_SCRIPTS,
  PROLOGUE_TABLE_A_MONSTERS,
  PROLOGUE_TABLE_B_QUESTS,
  SOLO_FAQ_ENTRIES,
} from '../../src/logic/data/persianScripts';
import {
  calculatePersianBattle,
  createInitialPersianCampaign,
  evaluatePersianOutcome,
  persianInvasionPlugin,
  reducePersianCampaign,
} from '../../src/logic/solo/persianInvasion/persianEngine';
import { REGISTERED_SOLO_PLUGINS } from '../../src/logic/solo/pluginRegistry';
import { createSeededRng } from '../../src/diplomat/rng_out';

describe('Fase 3 — Campanha Solo Oficial: Persian Invasion (48 Scripts)', () => {
  it('contém os 48 Scripts oficiais (24 Ato I + 24 Ato II), Tabelas A/B completas, 10 passos Aftermath e 6 Solo FAQ', () => {
    expect(ACT1_SCRIPTS).toHaveLength(24);
    expect(ACT2_SCRIPTS).toHaveLength(24);
    expect(ACT1_SCRIPTS.map((s) => s.number)).toEqual(
      Array.from({ length: 24 }, (_, i) => i + 1),
    );
    expect(ACT2_SCRIPTS.map((s) => s.number)).toEqual(
      Array.from({ length: 24 }, (_, i) => i + 1),
    );
    expect(PROLOGUE_TABLE_A_MONSTERS).toHaveLength(12);
    expect(PROLOGUE_TABLE_B_QUESTS).toHaveLength(8);
    expect(ACT1_AFTERMATH_STEPS).toHaveLength(10);
    expect(SOLO_FAQ_ENTRIES).toHaveLength(6);
    expect(REGISTERED_SOLO_PLUGINS.some((p) => p.id === 'persian-invasion')).toBe(true);
    expect(persianInvasionPlugin.status).toBe('ready');
  });

  it('executa Prólogo removendo 5 tokens permanentes, roda Ato I e aplica Failed Quests ao entrar no Ato II', () => {
    const rng = createSeededRng(2026);
    let state = createInitialPersianCampaign('camp-1');
    expect(state.availableTokens).toHaveLength(24);

    state = reducePersianCampaign(state, { type: 'RUN_PROLOGUE' }, rng);
    expect(state.availableTokens).toHaveLength(19);
    expect(state.discardedTokens).toHaveLength(5);
    expect(state.prologueMonsterRolls).toHaveLength(2);
    expect(state.prologueQuestRolls).toHaveLength(3);

    state = reducePersianCampaign(state, { type: 'BEGIN_ACT1' }, rng);
    expect(state.act).toBe('act1');

    // Executa 2 ações especiais -> consome 2 tokens permanentes e revela Script
    state = reducePersianCampaign(state, { type: 'USE_SPECIAL_ACTION', action: 'recruit' }, rng);
    expect(state.availableTokens).toHaveLength(18);
    expect(state.activeScript).not.toBeNull();
    expect(state.activeScript?.act).toBe(1);

    // Pass limpa usedSpecialActions mas TAMBÉM consome 1 token permanente
    state = reducePersianCampaign(state, { type: 'USE_SPECIAL_ACTION', action: 'pass' }, rng);
    expect(state.availableTokens).toHaveLength(17);
    expect(state.usedSpecialActions).toHaveLength(0);

    // Simula fim do Ato I derrotando a Vanguarda
    state = reducePersianCampaign(
      state,
      { type: 'TRIGGER_ACT1_END', reason: 'vanguard-defeated' },
      rng,
    );
    expect(state.act).toBe('aftermath');
    expect(state.oracleSaved).toBe(true);

    // Força 2 Quests conhecidas (Cattle of Geryon + Saving Prometheus) p/ testar Failed Quests no Ato II
    state = {
      ...state,
      invasionTrack: 6,
      quests: [
        { questId: 'cattle-of-geryon', status: 'active' },
        { questId: 'saving-prometheus', status: 'active' },
        { questId: 'aid-to-atlas', status: 'completed' },
      ],
    };

    state = reducePersianCampaign(state, { type: 'START_ACT2' }, rng);
    expect(state.act).toBe('act2');
    expect(state.victoryCounter).toBe(6);
    expect(state.mobilizationTrack).toBe(3); // Cattle of Geryon failed!
    expect(state.heroInjuries).toBe(2); // Saving Prometheus failed!
    expect(state.usedSpecialActions).toEqual([]); // Aid to Atlas foi concluída!
  });

  it('calcula Batalha Persa oficial e detecta todas as condições de Vitória e Derrota no Ato II', () => {
    const battle = calculatePersianBattle({
      playerHoplites: 4,
      playerCardStrength: 3,
      playerCardCasualties: 1,
      achillesPresent: true,
      achillesSpeed: 2,
      achillesStrength: 2,
      playerFortifiedBonus: 1,
      playerExtraBonus: 0,
      persianHoplites: 2, // 4 força
      attackingPersianControlToken: true, // +7 (Invasion)
      invasionTrack: 7,
      commandTrack: 3,
      persianCardStrength: 2,
      landAttitude: 'hostile', // +2
      playerIsDefender: false,
    });
    // Player: 4 + 3 + 2 (Achilles) + 1 (fort) = 10
    // Persians: 4 (2*2) + 7 (Invasion) + 2 (cards) + 2 (Hostile) = 15
    expect(battle.playerTotalStrength).toBe(10);
    expect(battle.persianTotalStrength).toBe(15);
    expect(battle.flankAttackPersianModels).toBe(4); // ceil(7/2)
    expect(battle.tacticalManeuverXerxesLeadership).toBe(3);
    expect(battle.winner).toBe('persians');
    expect(battle.playerLosses).toBe(2); // 1 casualty + 1 por perder

    // Condições de fim de jogo no Ato II
    const baseAct2 = {
      ...createInitialPersianCampaign('camp-2'),
      act: 'act2' as const,
      victoryCounter: 5,
      persianControlTokensOnMap: 3,
    };
    expect(evaluatePersianOutcome(baseAct2).status).toBe('ongoing');
    expect(evaluatePersianOutcome({ ...baseAct2, victoryCounter: 0 }).status).toBe('victory');
    expect(evaluatePersianOutcome({ ...baseAct2, persianControlTokensOnMap: 0 }).status).toBe(
      'victory',
    );
    expect(evaluatePersianOutcome({ ...baseAct2, persianFullLands: 2 }).status).toBe('defeat');
    expect(evaluatePersianOutcome({ ...baseAct2, persianControlTokensOnMap: 11 }).status).toBe(
      'defeat',
    );
    expect(
      evaluatePersianOutcome({ ...baseAct2, monuments: { zeus: 0, athena: 5, hermes: 5 } }).status,
    ).toBe('defeat');
  });
});
