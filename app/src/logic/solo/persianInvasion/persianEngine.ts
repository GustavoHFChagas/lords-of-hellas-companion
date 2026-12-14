import type { RngPort } from '../../../models/rng';
import type {
  PersianAct,
  PersianAction,
  PersianActiveQuestState,
  PersianBattleInput,
  PersianBattleResult,
  PersianCampaignState,
  PopulationAttitude,
  SoloMonsterDieResult,
} from '../../../models/persianCampaign';
import type {
  SoloDirectiveStep,
  SoloMapOverlay,
  SoloModePlugin,
  SoloOutcome,
} from '../../../models/soloPlugin';
import {
  ACT1_SCRIPTS,
  ACT2_SCRIPTS,
  PROLOGUE_TABLE_A_MONSTERS,
  PROLOGUE_TABLE_B_QUESTS,
  SOLO_MONSTER_DIE_FACES,
  VANGUARD_PATH,
} from '../../data/persianScripts';

const ATTITUDE_ORDER: readonly PopulationAttitude[] = ['hostile', 'wary', 'neutral', 'loyal'];

function appendLog(log: readonly string[], entry: string): readonly string[] {
  return [entry, ...log].slice(0, 80);
}

function drawPermanentToken(
  available: readonly number[],
  discarded: readonly number[],
  rng: RngPort,
): { token: number | null; available: readonly number[]; discarded: readonly number[] } {
  if (available.length === 0) {
    return { token: null, available, discarded };
  }
  const idx = rng.nextInt(0, available.length - 1);
  const token = available[idx];
  if (token === undefined) {
    return { token: null, available, discarded };
  }
  return {
    token,
    available: available.filter((_, i) => i !== idx),
    discarded: [...discarded, token],
  };
}

function shiftAttitude(
  current: PopulationAttitude,
  delta: 1 | -1,
): { next: PopulationAttitude; hitHostileFloor: boolean } {
  const idx = ATTITUDE_ORDER.indexOf(current);
  if (delta === -1 && idx === 0) {
    return { next: 'hostile', hitHostileFloor: true };
  }
  const nextIdx = Math.max(0, Math.min(ATTITUDE_ORDER.length - 1, idx + delta));
  return {
    next: ATTITUDE_ORDER[nextIdx] ?? current,
    hitHostileFloor: false,
  };
}

function applyMobilization(
  state: PersianCampaignState,
  delta: number,
  log: readonly string[],
): {
  mobilizationTrack: number;
  mobilizationTriggeredCount: number;
  vanguardStep: number;
  log: readonly string[];
} {
  let track = state.mobilizationTrack + delta;
  let triggered = state.mobilizationTriggeredCount;
  let vanguardStep = state.vanguardStep;
  let nextLog = log;

  while (track >= 4) {
    track -= 4;
    triggered += 1;
    if (state.act === 'act1') {
      vanguardStep = Math.min(4, vanguardStep + 1);
      const regionName = VANGUARD_PATH[vanguardStep]?.name ?? 'Phocis';
      nextLog = appendLog(
        nextLog,
        `MOBILIZATION MARCH! Vanguarda Persa avança para ${regionName}!`,
      );
    } else if (state.act === 'act2') {
      nextLog = appendLog(
        nextLog,
        'MOBILIZATION WAVE (Ato II)! Coloque 1 Hoplite Persa em cada Região adjacente a Regiões Verdes e resolva Batalhas em ordem numérica!',
      );
    }
  }

  return {
    mobilizationTrack: Math.max(0, track),
    mobilizationTriggeredCount: triggered,
    vanguardStep,
    log: nextLog,
  };
}

export function rollSoloMonsterDie(rng: RngPort): SoloMonsterDieResult {
  const idx = rng.nextInt(0, SOLO_MONSTER_DIE_FACES.length - 1);
  return SOLO_MONSTER_DIE_FACES[idx] ?? SOLO_MONSTER_DIE_FACES[0]!;
}

export function calculatePersianBattle(input: PersianBattleInput): PersianBattleResult {
  const attitudeBonusToPersians =
    input.landAttitude === 'hostile' ? 2 : input.landAttitude === 'wary' ? 1 : 0;

  const achillesBonus = input.achillesPresent
    ? Math.min(input.achillesSpeed, input.achillesStrength)
    : 0;

  const playerTotalStrength =
    Math.max(0, input.playerHoplites) +
    input.playerCardStrength +
    achillesBonus +
    input.playerFortifiedBonus +
    input.playerExtraBonus;

  const persianHopliteStrength = Math.max(0, input.persianHoplites) * 2;
  const persianControlStrength = input.attackingPersianControlToken ? input.invasionTrack : 0;

  const persianTotalStrength =
    persianHopliteStrength +
    persianControlStrength +
    input.persianCardStrength +
    attitudeBonusToPersians;

  // Empate favorece sempre o Defensor!
  const winner: 'player' | 'persians' =
    playerTotalStrength > persianTotalStrength
      ? 'player'
      : playerTotalStrength === persianTotalStrength
        ? input.playerIsDefender
          ? 'player'
          : 'persians'
        : 'persians';

  const playerLosses = Math.min(
    Math.max(0, input.playerHoplites),
    Math.max(0, input.playerCardCasualties) + (winner === 'player' ? 0 : 1),
  );

  const persianCardsToDraw = Math.max(1, Math.min(5, input.commandTrack));
  const flankAttackPersianModels = Math.ceil(Math.max(0, input.invasionTrack) / 2);

  const summary =
    winner === 'player'
      ? 'VITÓRIA GREGA! Ato I: remova 1 Hoplite da Vanguarda e recue-a 1 passo. Ato II: remova o Control Token Persa (e reduza Victory Counter em 1 se conquistado).'
      : 'DERROTA GREGA! Você perde +1 Hoplite extra e recua para Região adjacente sem Persas (senão perde todo o exército).';

  return {
    playerTotalStrength,
    persianTotalStrength,
    attitudeBonusToPersians,
    persianCardsToDraw,
    flankAttackPersianModels,
    tacticalManeuverXerxesLeadership: persianCardsToDraw,
    winner,
    playerLosses,
    summary,
  };
}

export function createInitialPersianCampaign(campaignId: string): PersianCampaignState {
  const allTokens = Array.from({ length: 24 }, (_, idx) => idx + 1);
  return {
    campaignId,
    act: 'prologue',
    heroSpeed: 2, // Achilles começa com 2 Speed
    heroStrength: 1,
    heroLeadership: 1,
    heroInjuries: 0,
    availableTokens: allTokens,
    discardedTokens: [],
    prologueMonsterRolls: [],
    prologueQuestRolls: [],
    invasionTrack: 0,
    victoryCounter: 0,
    mobilizationTrack: 0,
    mobilizationTriggeredCount: 0,
    spyRegions: [],
    vanguardStep: 0, // Chalkidiki
    vanguardHoplites: 2,
    attitudes: {
      red: 'neutral',
      yellow: 'neutral',
      blue: 'neutral',
      orange: 'neutral',
      gray: 'neutral',
    },
    gloryTokensOwned: [],
    quests: [],
    monuments: { zeus: 5, athena: 5, hermes: 5 },
    templesBuilt: 0,
    usedSpecialActions: [],
    act1EndReason: null,
    oracleSaved: true,
    aftermathDone: [],
    failedQuestPenaltiesApplied: [],
    persianControlTokensOnMap: 1, // Macedonia no Ato II
    persianFullLands: 0,
    playerRegionsControlled: 2, // Laconia (azul) + Messenia (amarelo)
    activeScript: null,
    lastDrawnToken: null,
    lastSoloMonsterDie: null,
    eventLog: [
      'Campanha Solo Oficial (Persian Invasion) iniciada com Achilles em Laconia (Speed 2). Execute o Prólogo!',
    ],
  };
}

export function evaluatePersianOutcome(state: PersianCampaignState): SoloOutcome {
  // Derrota imediata em qualquer Ato: algum Monumento destruído completamente!
  if (state.monuments.zeus <= 0 || state.monuments.athena <= 0 || state.monuments.hermes <= 0) {
    return {
      status: 'defeat',
      reason: 'Um Monumento dos Deuses foi completamente destruído! A Grécia caiu.',
    };
  }

  if (state.act === 'act2' || state.act === 'finished') {
    if (state.persianFullLands >= 2) {
      return {
        status: 'defeat',
        reason: 'Os Persas conquistaram 2 Lands completas no Ato II.',
      };
    }
    if (state.persianControlTokensOnMap >= 11) {
      // 11 no mapa + 2 nos tracks de Invasion/Mobilization = 13º token verde!
      return {
        status: 'defeat',
        reason: 'Os Persas posicionaram o 13º Control Token verde (11 no mapa + 2 nos tracks).',
      };
    }
    if (state.victoryCounter <= 0) {
      return {
        status: 'victory',
        reason: 'VITÓRIA HEROICA! Seu Victory Counter azul alcançou 0 no Invasion Track!',
      };
    }
    if (state.persianControlTokensOnMap <= 0) {
      return {
        status: 'victory',
        reason: 'VITÓRIA TOTAL! Todos os Control Tokens Persas foram expulsos do mapa!',
      };
    }
    if (state.availableTokens.length === 0) {
      if (state.playerRegionsControlled > state.persianControlTokensOnMap) {
        return {
          status: 'victory',
          reason: `VITÓRIA POR TEMPO! O 24º token terminou com você controlando mais Regiões (${state.playerRegionsControlled}) que os Persas (${state.persianControlTokensOnMap}).`,
        };
      }
      return {
        status: 'defeat',
        reason: `DERROTA POR TEMPO! O 24º token terminou sem maioria de Regiões (${state.playerRegionsControlled} vs ${state.persianControlTokensOnMap} Persas).`,
      };
    }
  }

  return { status: 'ongoing' };
}

export function reducePersianCampaign(
  state: PersianCampaignState,
  action: PersianAction,
  rng: RngPort,
): PersianCampaignState {
  switch (action.type) {
    case 'RUN_PROLOGUE': {
      if (state.act !== 'prologue' || state.prologueMonsterRolls.length > 0) return state;

      let available = state.availableTokens;
      let discarded = state.discardedTokens;
      let vanguardHoplites = state.vanguardHoplites;
      let log = state.eventLog;

      // 1. Sorteia 2 tokens na Tabela A (Monstros)
      const monsterRolls: { token: number; result: string }[] = [];
      const placedMonsters = new Set<string>();
      for (let i = 0; i < 2; i += 1) {
        const draw = drawPermanentToken(available, discarded, rng);
        available = draw.available;
        discarded = draw.discarded;
        if (draw.token === null) break;
        const entry = PROLOGUE_TABLE_A_MONSTERS.find(
          (e) => draw.token! >= e.minToken && draw.token! <= e.maxToken,
        );
        if (entry) {
          if (placedMonsters.has(entry.monsterId)) {
            vanguardHoplites += 1;
            monsterRolls.push({
              token: draw.token,
              result: `Repetido (${entry.monsterName}) → +1 Hoplite Persa em Chalkidiki!`,
            });
          } else {
            placedMonsters.add(entry.monsterId);
            monsterRolls.push({
              token: draw.token,
              result: `${entry.monsterName} em ${entry.regionId.toUpperCase()}`,
            });
          }
        }
      }

      // 2. Sorteia 3 tokens na Tabela B (Quests)
      const questRolls: { token: number; result: string }[] = [];
      const activeQuests: PersianActiveQuestState[] = [];
      const placedQuests = new Set<string>();
      for (let i = 0; i < 3; i += 1) {
        const draw = drawPermanentToken(available, discarded, rng);
        available = draw.available;
        discarded = draw.discarded;
        if (draw.token === null) break;
        const entry = PROLOGUE_TABLE_B_QUESTS.find(
          (q) => draw.token! >= q.minToken && draw.token! <= q.maxToken,
        );
        if (entry) {
          if (placedQuests.has(entry.id)) {
            vanguardHoplites += 1;
            questRolls.push({
              token: draw.token,
              result: `Repetida (${entry.name}) → +1 Hoplite na Vanguarda Persa!`,
            });
          } else {
            placedQuests.add(entry.id);
            activeQuests.push({ questId: entry.id, status: 'active' });
            questRolls.push({
              token: draw.token,
              result: `${entry.name} (${entry.regionId.toUpperCase()})`,
            });
          }
        }
      }

      log = appendLog(
        log,
        `Prólogo concluído! 5 tokens removidos permanentemente da pilha (${available.length} restantes). Vanguarda Persa começa com ${vanguardHoplites} Hoplites em Chalkidiki.`,
      );

      return {
        ...state,
        availableTokens: available,
        discardedTokens: discarded,
        vanguardHoplites,
        prologueMonsterRolls: monsterRolls,
        prologueQuestRolls: questRolls,
        quests: activeQuests,
        eventLog: log,
      };
    }

    case 'BEGIN_ACT1': {
      return {
        ...state,
        act: 'act1',
        eventLog: appendLog(
          state.eventLog,
          'ATO I INICIADO! Detenha a Vanguarda Persa antes que ela alcance Phocis (Oráculo de Delfos) ou que Invasion chegue a 10.',
        ),
      };
    }

    case 'USE_SPECIAL_ACTION': {
      if (state.act !== 'act1' && state.act !== 'act2') return state;

      // Pass limpa Used Action Tokens (mas ainda consome 1 token permanente da pilha e lê o Script!)
      const nextUsed =
        action.action === 'pass'
          ? []
          : state.usedSpecialActions.includes(action.action)
            ? state.usedSpecialActions
            : [...state.usedSpecialActions, action.action];

      const draw = drawPermanentToken(state.availableTokens, state.discardedTokens, rng);
      if (draw.token === null) {
        return {
          ...state,
          usedSpecialActions: nextUsed,
          act: 'finished',
          eventLog: appendLog(state.eventLog, 'Último token da pilha esgotado!'),
        };
      }

      const scriptList = state.act === 'act1' ? ACT1_SCRIPTS : ACT2_SCRIPTS;
      const script = scriptList.find((s) => s.number === draw.token) ?? null;

      let invasionTrack = state.invasionTrack;
      let spyRegions = [...state.spyRegions];
      let attitudes = { ...state.attitudes };
      let log = appendLog(
        state.eventLog,
        `Ação Especial: ${action.action.toUpperCase()} → Token #${draw.token} revelado (Ato ${state.act === 'act1' ? 'I' : 'II'}).`,
      );

      let mobResult = {
        mobilizationTrack: state.mobilizationTrack,
        mobilizationTriggeredCount: state.mobilizationTriggeredCount,
        vanguardStep: state.vanguardStep,
        log,
      };

      if (script) {
        invasionTrack = Math.min(10, Math.max(0, invasionTrack + script.invasionDelta));

        if (script.reducesInvasionIfBehind && state.victoryCounter < invasionTrack) {
          invasionTrack = Math.max(0, invasionTrack - 1);
          log = appendLog(
            log,
            `Script #${script.number}: Victory Counter (${state.victoryCounter}) está à esquerda de Invasion → Invasion reduzido para ${invasionTrack}!`,
          );
        }

        if (script.spyRegion && spyRegions.length < 4) {
          spyRegions = [...spyRegions, script.spyRegion];
          log = appendLog(
            log,
            `Espião Persa colocado em ${script.spyRegion.toUpperCase()} (Command Track agora = ${1 + spyRegions.length}).`,
          );
        }

        if (script.lowersNorthAttitude) {
          attitudes = {
            ...attitudes,
            red: shiftAttitude(attitudes.red, -1).next,
            yellow: shiftAttitude(attitudes.yellow, -1).next,
          };
          log = appendLog(log, 'Population Attitude da Red Land e Yellow Land reduzido em 1!');
        }

        mobResult = applyMobilization(
          { ...state, eventLog: log },
          script.mobilizationDelta,
          log,
        );
      }

      // Verifica gatilhos automáticos de fim do Ato I
      let nextAct: PersianAct = state.act;
      let act1EndReason = state.act1EndReason;
      let oracleSaved = state.oracleSaved;
      if (state.act === 'act1') {
        if (mobResult.vanguardStep >= 4) {
          nextAct = 'aftermath';
          act1EndReason = 'oracle-destroyed';
          oracleSaved = false;
          mobResult.log = appendLog(
            mobResult.log,
            'FIM DO ATO I: A Vanguarda Persa atingiu Phocis e destruiu o Oráculo de Delfos! Avance para o Act I Aftermath.',
          );
        } else if (invasionTrack >= 10) {
          nextAct = 'aftermath';
          act1EndReason = 'invasion-10';
          mobResult.log = appendLog(
            mobResult.log,
            'FIM DO ATO I: Invasion Track chegou a 10! Xerxes assume a iniciativa no Ato II. Avance para o Act I Aftermath.',
          );
        }
      }

      return {
        ...state,
        act: nextAct,
        act1EndReason,
        oracleSaved,
        availableTokens: draw.available,
        discardedTokens: draw.discarded,
        usedSpecialActions: nextUsed,
        invasionTrack,
        mobilizationTrack: mobResult.mobilizationTrack,
        mobilizationTriggeredCount: mobResult.mobilizationTriggeredCount,
        vanguardStep: mobResult.vanguardStep,
        spyRegions,
        attitudes,
        activeScript: script,
        lastDrawnToken: draw.token,
        eventLog: mobResult.log,
      };
    }

    case 'ADJUST_VANGUARD_HOPLITES': {
      const next = Math.max(0, state.vanguardHoplites + action.delta);
      let act = state.act;
      let act1EndReason = state.act1EndReason;
      let log = state.eventLog;
      if (state.act === 'act1' && next === 0) {
        act = 'aftermath';
        act1EndReason = 'vanguard-defeated';
        log = appendLog(
          log,
          'FIM DO ATO I: Todos os Hoplites da Vanguarda Persa foram eliminados! Você salvou o Oráculo de Delfos!',
        );
      }
      return {
        ...state,
        vanguardHoplites: next,
        act,
        act1EndReason,
        eventLog: log,
      };
    }

    case 'MOVE_VANGUARD': {
      const nextStep = Math.max(0, Math.min(4, state.vanguardStep + action.delta));
      let act = state.act;
      let act1EndReason = state.act1EndReason;
      let oracleSaved = state.oracleSaved;
      let log = state.eventLog;
      if (state.act === 'act1' && nextStep === 4) {
        act = 'aftermath';
        act1EndReason = 'oracle-destroyed';
        oracleSaved = false;
        log = appendLog(log, 'FIM DO ATO I: Vanguarda Persa chegou a Phocis (Oráculo destruído).');
      }
      return {
        ...state,
        vanguardStep: nextStep,
        act,
        act1EndReason,
        oracleSaved,
        eventLog: log,
      };
    }

    case 'ADJUST_INVASION': {
      const next = Math.max(0, Math.min(10, state.invasionTrack + action.delta));
      return {
        ...state,
        invasionTrack: next,
      };
    }

    case 'ADJUST_VICTORY_COUNTER': {
      return {
        ...state,
        victoryCounter: Math.max(0, Math.min(10, state.victoryCounter + action.delta)),
      };
    }

    case 'ADJUST_MOBILIZATION': {
      if (action.delta === -1) {
        return {
          ...state,
          mobilizationTrack: Math.max(0, state.mobilizationTrack - 1),
        };
      }
      const mob = applyMobilization(state, 1, state.eventLog);
      return {
        ...state,
        mobilizationTrack: mob.mobilizationTrack,
        mobilizationTriggeredCount: mob.mobilizationTriggeredCount,
        vanguardStep: mob.vanguardStep,
        eventLog: mob.log,
      };
    }

    case 'RESET_MOBILIZATION': {
      return {
        ...state,
        mobilizationTrack: 0,
      };
    }

    case 'CHANGE_ATTITUDE': {
      const curr = state.attitudes[action.land];
      const { next, hitHostileFloor } = shiftAttitude(curr, action.delta);
      let gloryTokensOwned = state.gloryTokensOwned;
      let log = state.eventLog;

      if (next === 'loyal' && !gloryTokensOwned.includes(action.land)) {
        gloryTokensOwned = [...gloryTokensOwned, action.land];
        log = appendLog(
          log,
          `Land ${action.land.toUpperCase()} tornou-se LOYAL! Você conquistou o Glory Token dela.`,
        );
      } else if (action.delta === 1 && curr === 'loyal') {
        log = appendLog(
          log,
          `FAQ: Você já possui o Glory Token de ${action.land.toUpperCase()} — converta TODOS os tokens amarelos desta Land para AZUIS!`,
        );
      } else if (hitHostileFloor) {
        log = appendLog(
          log,
          `Land ${action.land.toUpperCase()} já está HOSTILE! Remova todos os seus Control Tokens amarelos desta Land.`,
        );
      }

      return {
        ...state,
        attitudes: {
          ...state.attitudes,
          [action.land]: next,
        },
        gloryTokensOwned,
        eventLog: log,
      };
    }

    case 'TOGGLE_QUEST_COMPLETE': {
      return {
        ...state,
        quests: state.quests.map((q) =>
          q.questId === action.questId
            ? { ...q, status: q.status === 'completed' ? 'active' : 'completed' }
            : q,
        ),
      };
    }

    case 'ADJUST_MONUMENT': {
      const nextLevel = Math.max(0, Math.min(5, state.monuments[action.god] + action.delta));
      return {
        ...state,
        monuments: {
          ...state.monuments,
          [action.god]: nextLevel,
        },
      };
    }

    case 'ADD_SPY': {
      if (state.spyRegions.length >= 4) return state;
      return {
        ...state,
        spyRegions: [...state.spyRegions, action.region],
        eventLog: appendLog(
          state.eventLog,
          `Espião adicionado em ${action.region.toUpperCase()} (Command Track = ${1 + state.spyRegions.length + 1}).`,
        ),
      };
    }

    case 'REMOVE_SPY': {
      const removed = state.spyRegions[action.index];
      if (!removed) return state;
      return {
        ...state,
        spyRegions: state.spyRegions.filter((_, idx) => idx !== action.index),
        eventLog: appendLog(
          state.eventLog,
          `Espião removido de ${removed.toUpperCase()} e devolvido ao Xerxes' Command Track!`,
        ),
      };
    }

    case 'ADJUST_HERO_STAT': {
      const maxMap: Record<typeof action.stat, number> = {
        heroSpeed: 5,
        heroStrength: 5,
        heroLeadership: 5,
        heroInjuries: 3,
        templesBuilt: 6,
        persianControlTokensOnMap: 13,
        persianFullLands: 5,
        playerRegionsControlled: 19,
      };
      const minMap: Record<typeof action.stat, number> = {
        heroSpeed: 1,
        heroStrength: 1,
        heroLeadership: 1,
        heroInjuries: 0,
        templesBuilt: 0,
        persianControlTokensOnMap: 0,
        persianFullLands: 0,
        playerRegionsControlled: 0,
      };
      const nextVal = Math.max(
        minMap[action.stat],
        Math.min(maxMap[action.stat], state[action.stat] + action.delta),
      );
      return {
        ...state,
        [action.stat]: nextVal,
      };
    }

    case 'TRIGGER_ACT1_END': {
      return {
        ...state,
        act: 'aftermath',
        act1EndReason: action.reason,
        oracleSaved: action.reason !== 'oracle-destroyed',
        eventLog: appendLog(
          state.eventLog,
          `Ato I encerrado (${action.reason}). Execute os 10 passos do Act I Aftermath!`,
        ),
      };
    }

    case 'TOGGLE_AFTERMATH_STEP': {
      const exists = state.aftermathDone.includes(action.stepId);
      return {
        ...state,
        aftermathDone: exists
          ? state.aftermathDone.filter((id) => id !== action.stepId)
          : [...state.aftermathDone, action.stepId],
      };
    }

    case 'START_ACT2': {
      // Aplica automaticamente as consequências mecânicas das Failed Quests!
      const failedQuests = state.quests.filter((q) => q.status !== 'completed');
      const appliedIds: string[] = [];
      let mobilizationTrack = 1; // Passo 5 do Aftermath: Mobilization começa na casa 1
      let heroInjuries = state.heroInjuries;
      let usedSpecialActions: ('recruit')[] = [];
      let attitudes = { ...state.attitudes };
      let monuments = { ...state.monuments };
      let spyRegions = [...state.spyRegions];
      let persianControlTokensOnMap = 1; // Passo 7: Macedonia
      let log = state.eventLog;

      for (const fq of failedQuests) {
        appliedIds.push(fq.questId);
        switch (fq.questId) {
          case 'cattle-of-geryon':
            mobilizationTrack = 3;
            log = appendLog(log, 'Failed Quest (Cattle of Geryon): Mobilization Track inicia na casa 3!');
            break;
          case 'aid-to-atlas':
            usedSpecialActions = ['recruit'];
            log = appendLog(log, 'Failed Quest (Aid to Atlas): Ação Recruit inicia bloqueada!');
            break;
          case 'stymphalian-birds':
            attitudes = {
              red: shiftAttitude(attitudes.red, -1).next,
              yellow: shiftAttitude(attitudes.yellow, -1).next,
              blue: shiftAttitude(attitudes.blue, -1).next,
              orange: shiftAttitude(attitudes.orange, -1).next,
              gray: shiftAttitude(attitudes.gray, -1).next,
            };
            log = appendLog(log, 'Failed Quest (Stymphalian Birds): Todos os 5 Attitude Tracks caíram 1 nível!');
            break;
          case 'calydonian-hunt':
            monuments = {
              zeus: Math.max(1, monuments.zeus - 1),
              athena: Math.max(1, monuments.athena - 1),
              hermes: Math.max(1, monuments.hermes - 1),
            };
            log = appendLog(log, 'Failed Quest (Calydonian Hunt): Todos os Monumentos perderam 1 nível!');
            break;
          case 'saving-prometheus':
            heroInjuries = Math.min(3, heroInjuries + 2);
            log = appendLog(log, 'Failed Quest (Saving Prometheus): Achilles sofreu 2 Injuries!');
            break;
          case 'amazon-queen':
            persianControlTokensOnMap += 1;
            log = appendLog(log, 'Failed Quest (Amazon Queen): Control Token Persa adicionado em Chalkidiki!');
            break;
          case 'augean-stables':
            if (spyRegions.includes('elis')) {
              persianControlTokensOnMap += 1;
              log = appendLog(log, 'Failed Quest (Augean Stables): já havia Espião em Elis → Control Token Persa lá!');
            } else if (spyRegions.length < 4) {
              spyRegions = [...spyRegions, 'elis'];
              log = appendLog(log, 'Failed Quest (Augean Stables): Espião Persa colocado em Elis!');
            }
            break;
          case 'golden-fleece':
            log = appendLog(
              log,
              'Failed Quest (Golden Fleece): Sea Trails bloqueados no Ato II (exceto Boeotia–Euboea e Crete–Argolis)!',
            );
            break;
          default:
            break;
        }
      }

      log = appendLog(
        log,
        `ATO II INICIADO! Victory Counter (azul) posicionado na casa ${state.invasionTrack}. Artefatos recarregados!`,
      );

      return {
        ...state,
        act: 'act2',
        victoryCounter: state.invasionTrack,
        mobilizationTrack,
        heroInjuries,
        usedSpecialActions,
        attitudes,
        monuments,
        spyRegions,
        persianControlTokensOnMap,
        quests: state.quests.map((q) => (q.status === 'active' ? { ...q, status: 'failed' } : q)),
        failedQuestPenaltiesApplied: appliedIds,
        activeScript: null,
        eventLog: log,
      };
    }

    case 'ROLL_SOLO_MONSTER_DIE': {
      const die = rollSoloMonsterDie(rng);
      return {
        ...state,
        lastSoloMonsterDie: die,
        eventLog: appendLog(state.eventLog, `Solo Monster Die: ${die.label} — ${die.instruction}`),
      };
    }
  }
}

export const persianInvasionPlugin: SoloModePlugin<
  PersianCampaignState,
  PersianAction,
  { readonly campaignId?: string }
> = {
  id: 'persian-invasion',
  name: 'Solo Oficial: Persian Invasion',
  subtitle: 'Campanha oficial de 2 Atos com 48 Scripts, Xerxes Board, Population Attitude e Solo FAQ.',
  rulesetDependency: 'official',
  supportsCoop: false,
  mapSide: 'reverse-solo',
  status: 'ready',

  createInitialState(config) {
    return createInitialPersianCampaign(config.campaignId ?? 'persian-solo-1');
  },

  reduce(state, action, rng) {
    return reducePersianCampaign(state, action, rng);
  },

  evaluateOutcome(state) {
    return evaluatePersianOutcome(state);
  },

  getCurrentDirectives(state): readonly SoloDirectiveStep[] {
    if (state.act === 'prologue') {
      return [
        {
          id: 'dir-prologue',
          title: 'Prólogo — Preparação',
          description:
            'Execute o sorteio automático dos 5 Used Action Tokens (2 Monstros Tabela A + 3 Quests Tabela B) e posicione Achilles + 2 Hoplites azuis em Laconia.',
          ruleRef: 'Campaign Book p.5',
        },
      ];
    }
    if (state.act === 'aftermath') {
      return [
        {
          id: 'dir-aftermath',
          title: 'Act I Aftermath (10 Passos)',
          description:
            'Conclua o checklist de transição e clique em "Iniciar Ato II" para aplicar automaticamente todas as Failed Quests e posicionar o Victory Counter.',
          ruleRef: 'Campaign Book p.8',
        },
      ];
    }
    return [
      {
        id: 'dir-turn',
        title: `Ato ${state.act === 'act1' ? 'I' : 'II'} — Fase do Jogador → Events Phase`,
        description:
          'Faça suas Regular Actions e toque em uma Special Action (ou Pass) para sacar 1 token permanente dos 24 e abrir o Script correspondente.',
        ruleRef: state.act === 'act1' ? 'Campaign Book pp.3-7' : 'Campaign Book pp.9-11',
      },
    ];
  },

  getMapOverlay(state): SoloMapOverlay {
    const regionBadges: Record<string, string[]> = {};
    const highlightedRegions: string[] = [];

    if (state.act === 'act1') {
      const vg = VANGUARD_PATH[state.vanguardStep];
      if (vg) {
        regionBadges[vg.id] = [`Vanguarda: ${state.vanguardHoplites}H`];
        highlightedRegions.push(vg.id);
      }
    }
    for (const spyReg of state.spyRegions) {
      regionBadges[spyReg] = [...(regionBadges[spyReg] ?? []), 'Espião Persa'];
      if (!highlightedRegions.includes(spyReg)) highlightedRegions.push(spyReg);
    }

    return {
      regionBadges,
      highlightedRegions,
    };
  },
};
