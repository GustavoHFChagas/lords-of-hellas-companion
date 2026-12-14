import type {
  CompetitiveMatchState,
  CompetitivePlayerState,
  MonumentBoardState,
  RegionBoardState,
  RegularActionId,
  SpecialActionId,
} from '../../models/competitive';
import type { MonumentId } from '../../models/entities';

/** Slots vermelhos do Track de Templos que disparam Blessing Draft */
const BLESSING_DRAFT_SLOTS_6 = new Set([2, 4, 6]);
const BLESSING_DRAFT_SLOTS_8 = new Set([2, 4, 6, 8]);

function appendLog(log: readonly string[], entry: string): readonly string[] {
  return [entry, ...log].slice(0, 60);
}

export function toggleRegularAction(
  state: CompetitiveMatchState,
  action: RegularActionId,
): CompetitiveMatchState {
  const exists = state.regularActionsDone.includes(action);
  const next = exists
    ? state.regularActionsDone.filter((a) => a !== action)
    : [...state.regularActionsDone, action];

  return {
    ...state,
    regularActionsDone: next,
  };
}

export function toggleSetupChecklistItem(
  state: CompetitiveMatchState,
  itemId: string,
): CompetitiveMatchState {
  const exists = state.setupChecklistDone.includes(itemId);
  return {
    ...state,
    setupChecklistDone: exists
      ? state.setupChecklistDone.filter((id) => id !== itemId)
      : [...state.setupChecklistDone, itemId],
  };
}

export function toggleSpecialAction(
  state: CompetitiveMatchState,
  action: Exclude<SpecialActionId, 'build-monument'>,
): CompetitiveMatchState {
  const activePlayer = state.players[state.activePlayerIndex];
  if (!activePlayer) return state;

  const alreadyUsed = activePlayer.usedSpecialActions.includes(action);
  const nextPlayers = state.players.map((p, idx) => {
    if (idx !== state.activePlayerIndex) return p;
    if (alreadyUsed) {
      return {
        ...p,
        usedSpecialActions: p.usedSpecialActions.filter((a) => a !== action),
      };
    }
    // Regra UP 3.2: ao usar a 1ª Special Action da rodada, o token sai do slot Build Monument!
    const withoutBuildLock =
      state.ruleset === 'up-3.2'
        ? p.usedSpecialActions.filter((a) => a !== 'build-monument')
        : p.usedSpecialActions;
    return {
      ...p,
      usedSpecialActions: [...withoutBuildLock, action],
    };
  });

  return {
    ...state,
    players: nextPlayers,
    eventLog: appendLog(
      state.eventLog,
      `${activePlayer.name} ${alreadyUsed ? 'desmarcou' : 'usou'} a Ação Especial: ${action}.`,
    ),
  };
}

export function executeBuildMonument(
  state: CompetitiveMatchState,
  monumentId: MonumentId,
): CompetitiveMatchState {
  const activePlayer = state.players[state.activePlayerIndex];
  const targetMonument = state.monuments[monumentId];
  if (!activePlayer || !targetMonument) return state;

  const isUp32 = state.ruleset === 'up-3.2';
  const maxLevel = isUp32 ? 3 : 5;

  if (isUp32 && targetMonument.level >= maxLevel) {
    return state;
  }

  const nextLevel = Math.min(maxLevel, targetMonument.level + 1);
  const anyAlreadyActivated = Object.values(state.monuments).some((m) => m.activated);
  // No UP 3.2, construir até o Nível 3 NÃO dispara ativação automática (usa Activate Monument)
  const triggersActivation = !isUp32 && nextLevel === maxLevel && !anyAlreadyActivated;

  // Atualiza monumentos: sobe nível do escolhido e limpa Priests de TODOS os monumentos (Reset!)
  const nextMonuments: Record<string, MonumentBoardState> = {};
  for (const [key, mon] of Object.entries(state.monuments)) {
    if (key === monumentId) {
      nextMonuments[key] = {
        ...mon,
        level: nextLevel,
        priestsPlaced: 0,
        activated: mon.activated || triggersActivation,
        activatedByPlayerId: triggersActivation ? activePlayer.id : mon.activatedByPlayerId,
        activationTokensLeft: triggersActivation ? 3 : mon.activationTokensLeft,
      };
    } else {
      nextMonuments[key] = {
        ...mon,
        priestsPlaced: 0,
      };
    }
  }

  // Reset global: todos os jogadores limpam tokens (em UP 3.2, recebem token em Build Monument!)
  const nextPlayers = state.players.map((p) => ({
    ...p,
    usedSpecialActions: isUp32
      ? (['build-monument'] as readonly SpecialActionId[])
      : ([] as readonly SpecialActionId[]),
  }));

  const activationMsg = triggersActivation
    ? ` ATIVAÇÃO DE MONUMENTO! King of Kings iniciado (3 turnos) por ${activePlayer.name}!`
    : isUp32 && nextLevel === maxLevel
      ? ' Monumento completo (Nível 3)! Use Activate Monument em um turno futuro para iniciar King of Kings.'
      : '';

  return {
    ...state,
    players: nextPlayers,
    monuments: nextMonuments,
    eventLog: appendLog(
      state.eventLog,
      `${activePlayer.name} executou Build Monument em ${monumentId.toUpperCase()} (Nível ${nextLevel}/${maxLevel}). Reset global de tokens & artefatos!${activationMsg}`,
    ),
  };
}

export function executeActivateMonument(
  state: CompetitiveMatchState,
  monumentId: MonumentId,
): CompetitiveMatchState {
  if (state.ruleset !== 'up-3.2') return state;
  const activePlayer = state.players[state.activePlayerIndex];
  const targetMonument = state.monuments[monumentId];
  if (!activePlayer || !targetMonument) return state;

  const anyAlreadyActivated = Object.values(state.monuments).some((m) => m.activated);
  if (anyAlreadyActivated || targetMonument.level < 3 || targetMonument.isMesseniaActive) {
    return state;
  }

  const nextMonuments: Record<string, MonumentBoardState> = {};
  for (const [key, mon] of Object.entries(state.monuments)) {
    if (key === monumentId) {
      nextMonuments[key] = {
        ...mon,
        priestsPlaced: 0,
        activated: true,
        activatedByPlayerId: activePlayer.id,
        activationTokensLeft: 3,
      };
    } else {
      nextMonuments[key] = {
        ...mon,
        priestsPlaced: 0,
      };
    }
  }

  const nextPlayers = state.players.map((p) => ({
    ...p,
    usedSpecialActions: ['build-monument'] as readonly SpecialActionId[],
  }));

  return {
    ...state,
    players: nextPlayers,
    monuments: nextMonuments,
    eventLog: appendLog(
      state.eventLog,
      `UP 3.2 — ${activePlayer.name} usou ACTIVATE MONUMENT em ${monumentId.toUpperCase()}! King of Kings iniciado (3 turnos).`,
    ),
  };
}

export function adjustMonumentPriests(
  state: CompetitiveMatchState,
  monumentId: MonumentId,
  delta: 1 | -1,
): CompetitiveMatchState {
  const mon = state.monuments[monumentId];
  if (!mon) return state;
  const nextPriests = Math.max(0, Math.min(2, mon.priestsPlaced + delta));
  return {
    ...state,
    monuments: {
      ...state.monuments,
      [monumentId]: {
        ...mon,
        priestsPlaced: nextPriests,
      },
    },
  };
}

export function updateRegionState(
  state: CompetitiveMatchState,
  regionId: string,
  patch: Partial<RegionBoardState>,
): CompetitiveMatchState {
  const current = state.regions[regionId];
  if (!current) return state;

  const updated: RegionBoardState = {
    ...current,
    ...patch,
    hoplites: Math.max(0, patch.hoplites ?? current.hoplites),
  };

  let templesTrackBuilt = state.templesTrackBuilt;
  let blessingDraftPending = state.blessingDraftPending;
  let logMsg = `Região ${regionId} atualizada.`;

  if (!current.hasTemple && updated.hasTemple) {
    templesTrackBuilt = Math.min(state.templesTrackMax, state.templesTrackBuilt + 1);
    const triggerSet =
      state.templesTrackMax === 6 ? BLESSING_DRAFT_SLOTS_6 : BLESSING_DRAFT_SLOTS_8;
    if (triggerSet.has(templesTrackBuilt)) {
      blessingDraftPending = true;
      logMsg = `Templo #${templesTrackBuilt} construído em ${regionId} — BLESSING DRAFT disparado!`;
    } else {
      logMsg = `Templo #${templesTrackBuilt} construído em ${regionId}.`;
    }
  } else if (current.hasTemple && !updated.hasTemple) {
    templesTrackBuilt = Math.max(0, state.templesTrackBuilt - 1);
    logMsg = `Templo removido de ${regionId}.`;
  }

  return {
    ...state,
    regions: {
      ...state.regions,
      [regionId]: updated,
    },
    templesTrackBuilt,
    blessingDraftPending,
    eventLog: appendLog(state.eventLog, logMsg),
  };
}

export function advanceTempleTrackManual(state: CompetitiveMatchState): CompetitiveMatchState {
  if (state.templesTrackBuilt >= state.templesTrackMax) return state;
  const nextBuilt = state.templesTrackBuilt + 1;
  const triggerSet = state.templesTrackMax === 6 ? BLESSING_DRAFT_SLOTS_6 : BLESSING_DRAFT_SLOTS_8;
  const triggersDraft = triggerSet.has(nextBuilt);
  const activePlayer = state.players[state.activePlayerIndex];

  return {
    ...state,
    templesTrackBuilt: nextBuilt,
    blessingDraftPending: state.blessingDraftPending || triggersDraft,
    eventLog: appendLog(
      state.eventLog,
      `${activePlayer?.name ?? 'Jogador'} construiu Templo #${nextBuilt}/${state.templesTrackMax}${
        triggersDraft ? ' — BLESSING DRAFT disparado!' : '.'
      }`,
    ),
  };
}

export function dismissBlessingDraft(state: CompetitiveMatchState): CompetitiveMatchState {
  return {
    ...state,
    blessingDraftPending: false,
    eventLog: appendLog(state.eventLog, 'Blessing Draft resolvido na mesa.'),
  };
}

export function updatePlayerStats(
  state: CompetitiveMatchState,
  playerId: string,
  patch: Partial<
    Pick<
      CompetitivePlayerState,
      'leadership' | 'strength' | 'speed' | 'injuries' | 'priestsPool' | 'monstersSlain' | 'gloryTokens'
    >
  >,
): CompetitiveMatchState {
  const nextPlayers = state.players.map((p) => {
    if (p.id !== playerId) return p;
    return {
      ...p,
      leadership: Math.max(1, Math.min(5, patch.leadership ?? p.leadership)),
      strength: Math.max(1, Math.min(5, patch.strength ?? p.strength)),
      speed: Math.max(1, Math.min(5, patch.speed ?? p.speed)),
      injuries: Math.max(0, Math.min(3, patch.injuries ?? p.injuries)),
      priestsPool: Math.max(0, patch.priestsPool ?? p.priestsPool),
      monstersSlain: Math.max(0, Math.min(3, patch.monstersSlain ?? p.monstersSlain)),
      gloryTokens: Math.max(0, patch.gloryTokens ?? p.gloryTokens),
    };
  });

  return {
    ...state,
    players: nextPlayers,
  };
}

export function endPlayerTurn(state: CompetitiveMatchState): CompetitiveMatchState {
  const activePlayer = state.players[state.activePlayerIndex];
  if (!activePlayer) return state;

  // Regra FAQ Oficial: O dono da Monument Activation Card SEMPRE remove 1 token ao fim do turno
  // (inclusive se tiver usado Build Monument!)
  const nextMonuments: Record<string, MonumentBoardState> = { ...state.monuments };
  let activationLog: string | null = null;

  for (const [key, mon] of Object.entries(state.monuments)) {
    if (mon.activated && mon.activatedByPlayerId === activePlayer.id && mon.activationTokensLeft > 0) {
      const nextTokens = Math.max(0, mon.activationTokensLeft - 1);
      nextMonuments[key] = {
        ...mon,
        activationTokensLeft: nextTokens,
      };
      activationLog =
        nextTokens === 0
          ? `Contagem do Monumento ${mon.id.toUpperCase()} chegou a ZERO! Quem controla ${mon.regionId} vence por King of Kings!`
          : `King of Kings (${mon.id.toUpperCase()}): ${nextTokens} turno(s) restante(s).`;
    }
  }

  const nextIndex = (state.activePlayerIndex + 1) % state.players.length;
  const nextRound = nextIndex === 0 ? state.roundNumber + 1 : state.roundNumber;
  const nextPlayer = state.players[nextIndex];

  let nextLog = appendLog(
    state.eventLog,
    `Fim do turno de ${activePlayer.name}. Próximo: ${nextPlayer?.name ?? '—'} (Rodada ${nextRound}).`,
  );
  if (activationLog) {
    nextLog = appendLog(nextLog, activationLog);
  }

  return {
    ...state,
    roundNumber: nextRound,
    activePlayerIndex: nextIndex,
    regularActionsDone: [],
    monuments: nextMonuments,
    eventLog: nextLog,
  };
}
