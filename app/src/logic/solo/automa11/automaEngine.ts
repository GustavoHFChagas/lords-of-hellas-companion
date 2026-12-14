import type { HeroId } from '../../../models/entities';
import type { RngPort } from '../../../models/rng';
import type {
  Automa11Action,
  Automa11State,
  AutomaActionScoreResult,
  AutomaBoardInputs,
  AutomaHeroTableRow,
  AutomaPlannedTurnResult,
  AutomaPriorityKey,
  AutomaSpecialActionId,
  AutomaVpInput,
  AutomaVpResult,
} from '../../../models/automa11';
import type {
  SoloDirectiveStep,
  SoloMapOverlay,
  SoloModePlugin,
  SoloOutcome,
} from '../../../models/soloPlugin';

/** Tabela Oficial dos 9 Heróis do Unofficial Automa 1.1 (@STEELHE4RT) — auditada de image20.png */
export const AUTOMA_HERO_TABLE: readonly AutomaHeroTableRow[] = [
  {
    heroId: 'heracles',
    heroName: 'Heracles',
    initialPriority: { leadership: 1, strength: 3, speed: 2 },
    startingRegions: { flameOrBoth: 'Epirus', arrow: 'Aetolia', empty: 'Mysia / Crete' },
    startingBonusNote: 'Errata Automa: Strength começa em 3 (em vez de 2).',
  },
  {
    heroId: 'helena',
    heroName: 'Helena',
    initialPriority: { leadership: 3, strength: 2, speed: 1 },
    startingRegions: { flameOrBoth: 'Locris', arrow: 'Achaea', empty: 'Epirus' },
    startingBonusNote: 'Começa com 1 Neutral Artifact virado para baixo.',
  },
  {
    heroId: 'perseus',
    heroName: 'Perseus',
    initialPriority: { leadership: 1, strength: 2, speed: 3 },
    startingRegions: { flameOrBoth: 'Arcadia', arrow: 'Corinthia', empty: 'Aetolia' },
    startingBonusNote: 'Começa com 1 Glory Token da Land inicial.',
  },
  {
    heroId: 'achilles',
    heroName: 'Achilles',
    initialPriority: { leadership: 2, strength: 1, speed: 3 },
    startingRegions: { flameOrBoth: 'Corinthia', arrow: 'Crete', empty: 'Achaea' },
    startingBonusNote: 'Errata Automa: Speed começa em 3 (em vez de 2).',
  },
  {
    heroId: 'leonidas',
    heroName: 'Leonidas',
    initialPriority: { leadership: 2, strength: 3, speed: 1 },
    startingRegions: {
      flameOrBoth: 'Crete',
      arrow: 'South Atlantis / Macedonia',
      empty: 'Boeotia',
    },
    startingBonusNote: 'Começa com 2 Combat Cards na mão.',
  },
  {
    heroId: 'cleito',
    heroName: 'Cleito',
    initialPriority: { leadership: 2, strength: 3, speed: 1 },
    startingRegions: {
      flameOrBoth: 'South Atlantis / Locris',
      arrow: 'Mysia / Arcadia',
      empty: 'Crete',
    },
    startingBonusNote: 'Começa com 1 Priest no Priest Pool.',
  },
  {
    heroId: 'cassandra',
    heroName: 'Cassandra',
    initialPriority: { leadership: 1, strength: 2, speed: 3 },
    startingRegions: {
      flameOrBoth: 'Phocis',
      arrow: 'Inner Circle / Attica',
      empty: 'Troy / Laconia',
    },
    startingBonusNote: 'Começa com 1 Hoplite extra e controle imediato da Região inicial.',
  },
  {
    heroId: 'odysseus',
    heroName: 'Odysseus',
    initialPriority: { leadership: 3, strength: 1, speed: 2 },
    startingRegions: {
      flameOrBoth: 'Macedonia + Epirus (Herói)',
      arrow: 'Locris + Aetolia (Herói)',
      empty: 'Arcadia + Achaea (Herói)',
    },
    startingBonusNote: 'Herói inicia separado dos Hoplites conforme tabela.',
  },
  {
    heroId: 'hector',
    heroName: 'Hector',
    initialPriority: { leadership: 3, strength: 1, speed: 2 },
    startingRegions: {
      flameOrBoth: 'Mysia / Euboea',
      arrow: 'Macedonia',
      empty: 'South Atlantis / Aetolia',
    },
    startingBonusNote: 'Errata Automa: Leadership começa em 3 (em vez de 2).',
  },
];

function appendLog(log: readonly string[], entry: string): readonly string[] {
  return [entry, ...log].slice(0, 60);
}

function getHeroRow(heroId: HeroId): AutomaHeroTableRow {
  return AUTOMA_HERO_TABLE.find((r) => r.heroId === heroId) ?? AUTOMA_HERO_TABLE[0]!;
}

/** Ranking de Hero Priority (+2 para mais alta, +1 para 2ª, 0 para menor; desempate pela Initial Priority) */
export function getPriorityBonus(
  priorities: Readonly<Record<AutomaPriorityKey, number>>,
  initial: Readonly<Record<AutomaPriorityKey, number>>,
  target: AutomaPriorityKey,
): 0 | 1 | 2 {
  const keys: AutomaPriorityKey[] = ['leadership', 'strength', 'speed'];
  keys.sort((a, b) => {
    if (priorities[b] !== priorities[a]) return priorities[b] - priorities[a];
    return initial[b] - initial[a];
  });
  if (keys[0] === target) return 2;
  if (keys[1] === target) return 1;
  return 0;
}

function getHighestPriorityKey(
  priorities: Readonly<Record<AutomaPriorityKey, number>>,
  initial: Readonly<Record<AutomaPriorityKey, number>>,
): AutomaPriorityKey {
  const keys: AutomaPriorityKey[] = ['leadership', 'strength', 'speed'];
  keys.sort((a, b) => {
    if (priorities[b] !== priorities[a]) return priorities[b] - priorities[a];
    return initial[b] - initial[a];
  });
  return keys[0] ?? 'leadership';
}

/**
 * Motor exato do Automa Scoring Diagram (0–7) — auditado de image21.png & image22.png
 */
export function calculateAutomaPlanningScores(
  heroId: HeroId,
  priorities: Readonly<Record<AutomaPriorityKey, number>>,
  inp: AutomaBoardInputs,
): readonly AutomaActionScoreResult[] {
  const row = getHeroRow(heroId);
  const used = new Set(inp.usedActions);
  const totalBaseAttr = inp.leadership + inp.strength + inp.speed;
  const highestPrioKey = getHighestPriorityKey(priorities, row.initialPriority);
  const highestPrioAction: AutomaSpecialActionId =
    highestPrioKey === 'strength'
      ? 'hunt'
      : highestPrioKey === 'speed'
        ? 'build-temple'
        : 'march';

  // 1. PREPARE (top row)
  const prepareUnavail = used.has('prepare')
    ? 'Ação já usada nesta rodada'
    : inp.performedQuestStepThisTurn && inp.hoplitesOnBoard < 4
      ? 'Fez Quest Step e tem < 4 Hoplites'
      : null;
  const prepareReasons: string[] = [];
  let prepareScore = 0;
  if (!prepareUnavail) {
    if (inp.injuries >= 1) {
      prepareScore += 2;
      prepareReasons.push('★ +2 (Injuries ≥ 1)');
    }
    if (inp.hoplitesOnBoard < 4) {
      prepareScore += 2;
      prepareReasons.push('★ +2 (Hoplites < 4)');
    }
    if (inp.combatCardsInHand < 3) {
      prepareScore += 2;
      prepareReasons.push('★ +2 (Cartas < 3)');
    }
    if (inp.combatCardsInHand === 0 || inp.injuries >= 1) {
      prepareScore += 1;
      prepareReasons.push('• +1 (0 Cartas ou ≥1 Injury)');
    }
  }

  // 2. HUNT (top row, Strength)
  const huntUnavail = used.has('hunt')
    ? 'Ação já usada nesta rodada'
    : inp.performedQuestStepThisTurn
      ? 'Fez Quest Step neste turno'
      : inp.monstersOnBoard <= 0
        ? '0 Monstros no mapa'
        : inp.slayerUnwinnable
          ? 'Slayer impossível'
          : null;
  const huntReasons: string[] = [];
  let huntScore = 0;
  if (!huntUnavail) {
    const pb = getPriorityBonus(priorities, row.initialPriority, 'strength');
    if (pb > 0) {
      huntScore += pb;
      huntReasons.push(`🏛 +${pb} (Hero Priority Strength)`);
    }
    if (inp.strength > 2) {
      huntScore += 2;
      huntReasons.push('★ +2 (Strength > 2)');
    }
    if (inp.combatCardsInHand > 1) {
      huntScore += 1;
      huntReasons.push('• +1 (Cartas > 1)');
    }
    if (inp.chargedArtifacts >= 1) {
      huntScore += 1;
      huntReasons.push('• +1 (Artefato carregado ≥ 1)');
    }
    if (inp.injuries === 0) {
      huntScore += 1;
      huntReasons.push('• +1 (0 Injuries)');
    }
  }

  // 3. USURP (top row)
  const usurpUnavail = used.has('usurp')
    ? 'Ação já usada nesta rodada'
    : inp.performedQuestStepThisTurn
      ? 'Fez Quest Step neste turno'
      : null;
  const usurpReasons: string[] = [];
  let usurpScore = 0;
  if (!usurpUnavail) {
    if (inp.gloryTokens >= 1) {
      usurpScore += 2;
      usurpReasons.push('★ +2 (Glory ≥ 1)');
    }
    if (inp.controlTokensOnMap < 4) {
      usurpScore += 2;
      usurpReasons.push('★ +2 (Control Tokens < 4)');
    }
    if (inp.controlTokensOnMap < 6) {
      usurpScore += 1;
      usurpReasons.push('• +1 (Control Tokens < 6)');
    }
    if (inp.strength > 2) {
      usurpScore += 1;
      usurpReasons.push('• +1 (Strength > 2)');
    }
    if (inp.hoplitesOnBoard < 8) {
      usurpScore += 1;
      usurpReasons.push('• +1 (Hoplites < 8)');
    }
  }

  // 4. BUILD TEMPLE (bottom row, Speed)
  const templeUnavail = used.has('build-temple')
    ? 'Ação já usada nesta rodada'
    : inp.allTemplesBuilt
      ? 'Todos os Templos já construídos'
      : null;
  const templeReasons: string[] = [];
  let templeScore = 0;
  if (!templeUnavail) {
    const pb = getPriorityBonus(priorities, row.initialPriority, 'speed');
    if (pb > 0) {
      templeScore += pb;
      templeReasons.push(`🏛 +${pb} (Hero Priority Speed)`);
    }
    if (totalBaseAttr < 9) {
      templeScore += 2;
      templeReasons.push('★ +2 (Soma Atributos < 9)');
    }
    if (totalBaseAttr < 11) {
      templeScore += 1;
      templeReasons.push('• +1 (Soma Atributos < 11)');
    }
    if (inp.draftOnNextTempleSlot) {
      templeScore += 1;
      templeReasons.push('• +1 (Próximo Templo dispara Draft)');
    }
    if (inp.shrinesControlled >= 1) {
      templeScore += 1;
      templeReasons.push('• +1 (Controla ≥ 1 Shrine)');
    }
  }

  // 5. RECRUIT (bottom row)
  const recruitUnavail = used.has('recruit')
    ? 'Ação já usada nesta rodada'
    : inp.hoplitesInSupply < 4
      ? 'Hoplites na reserva < 4'
      : null;
  const recruitReasons: string[] = [];
  let recruitScore = 0;
  if (!recruitUnavail) {
    if (inp.citiesControlled > 1) {
      recruitScore += 2;
      recruitReasons.push('★ +2 (Cidades > 1)');
    }
    if (inp.hoplitesOnBoard < 6) {
      recruitScore += 2;
      recruitReasons.push('★ +2 (Hoplites no mapa < 6)');
    }
    if (inp.hoplitesOnBoard < 8) {
      recruitScore += 1;
      recruitReasons.push('• +1 (Hoplites no mapa < 8)');
    }
    if (inp.hoplitesOnBoard < 10) {
      recruitScore += 1;
      recruitReasons.push('• +1 (Hoplites no mapa < 10)');
    }
    if (used.has('prepare')) {
      recruitScore += 1;
      recruitReasons.push('• +1 (Prepare já usada)');
    }
  }

  // 6. MARCH (bottom row, Leadership)
  const marchUnavail = used.has('march')
    ? 'Ação já usada nesta rodada'
    : inp.regionsWith2PlusHoplites <= 0
      ? 'Nenhuma Região controlada com 2+ Hoplites'
      : null;
  const marchReasons: string[] = [];
  let marchScore = 0;
  if (!marchUnavail) {
    const pb = getPriorityBonus(priorities, row.initialPriority, 'leadership');
    if (pb > 0) {
      marchScore += pb;
      marchReasons.push(`🏛 +${pb} (Hero Priority Leadership)`);
    }
    if (inp.maxArmyInOneRegion >= 5) {
      marchScore += 2;
      marchReasons.push('★ +2 (Exército em 1 Região ≥ 5)');
    }
    if (inp.maxArmyInOneRegion >= 3) {
      marchScore += 1;
      marchReasons.push('• +1 (Exército em 1 Região ≥ 3)');
    }
    if (inp.hoplitesOnBoard > 7) {
      marchScore += 1;
      marchReasons.push('• +1 (Hoplites no mapa > 7)');
    }
    if (inp.leadership < 3) {
      marchScore += 1;
      marchReasons.push('• +1 (Leadership < 3)');
    }
  }

  // 7. BUILD MONUMENT (bottom row)
  const usedCount = inp.usedActions.filter((a) => a !== 'build-monument').length;
  const bmUnavail = usedCount === 0 ? 'Exige ao menos 1 outra ação usada' : null;
  const bmReasons: string[] = [];
  let bmScore = 0;
  if (!bmUnavail) {
    const baseUsed = Math.max(0, usedCount - 1);
    if (baseUsed > 0) {
      bmScore += baseUsed;
      bmReasons.push(`☒ +${baseUsed} (Ações Usadas - 1)`);
    }
    if (used.has(highestPrioAction)) {
      bmScore += 1;
      bmReasons.push(`• +1 (Ação da maior Prioridade [${highestPrioAction}] usada)`);
    }
    if (inp.templesControlled >= 1) {
      bmScore += 1;
      bmReasons.push('• +1 (Controla ≥ 1 Templo)');
    }
    if (inp.totalTemplesAllPlayers >= 5) {
      bmScore += 1;
      bmReasons.push('• +1 (≥ 5 Templos no mapa)');
    }
    if (inp.priestsInPool === 0) {
      bmScore += 1;
      bmReasons.push('• +1 (0 Priests no Pool)');
    }
  }

  const clamp7 = (n: number) => Math.max(0, Math.min(7, n));

  return [
    {
      actionId: 'prepare',
      label: 'Prepare',
      isTopRow: true,
      score: clamp7(prepareScore),
      unavailableReason: prepareUnavail,
      reasons: prepareReasons,
      alignedPriority: null,
    },
    {
      actionId: 'hunt',
      label: 'Hunt',
      isTopRow: true,
      score: clamp7(huntScore),
      unavailableReason: huntUnavail,
      reasons: huntReasons,
      alignedPriority: 'strength',
    },
    {
      actionId: 'usurp',
      label: 'Usurp',
      isTopRow: true,
      score: clamp7(usurpScore),
      unavailableReason: usurpUnavail,
      reasons: usurpReasons,
      alignedPriority: null,
    },
    {
      actionId: 'build-temple',
      label: 'Build Temple',
      isTopRow: false,
      score: clamp7(templeScore),
      unavailableReason: templeUnavail,
      reasons: templeReasons,
      alignedPriority: 'speed',
    },
    {
      actionId: 'recruit',
      label: 'Recruit',
      isTopRow: false,
      score: clamp7(recruitScore),
      unavailableReason: recruitUnavail,
      reasons: recruitReasons,
      alignedPriority: null,
    },
    {
      actionId: 'march',
      label: 'March',
      isTopRow: false,
      score: clamp7(marchScore),
      unavailableReason: marchUnavail,
      reasons: marchReasons,
      alignedPriority: 'leadership',
    },
    {
      actionId: 'build-monument',
      label: 'Build Monument',
      isTopRow: false,
      score: clamp7(bmScore),
      unavailableReason: bmUnavail,
      reasons: bmReasons,
      alignedPriority: null,
    },
  ];
}

function compareScoresForTiebreak(
  a: AutomaActionScoreResult,
  b: AutomaActionScoreResult,
  priorities: Readonly<Record<AutomaPriorityKey, number>>,
  initial: Readonly<Record<AutomaPriorityKey, number>>,
): number {
  if (b.score !== a.score) return b.score - a.score;
  // Ações alinhadas com Hero Priority SEMPRE vencem empates contra ações não alinhadas
  const aAligned = a.alignedPriority !== null;
  const bAligned = b.alignedPriority !== null;
  if (aAligned !== bAligned) return bAligned ? 1 : -1;
  if (a.alignedPriority && b.alignedPriority) {
    if (priorities[b.alignedPriority] !== priorities[a.alignedPriority]) {
      return priorities[b.alignedPriority] - priorities[a.alignedPriority];
    }
    return initial[b.alignedPriority] - initial[a.alignedPriority];
  }
  // Entre não alinhadas: Prepare > Recruit > Usurp > Build Monument (image21.png)
  const order: Record<AutomaSpecialActionId, number> = {
    prepare: 4,
    recruit: 3,
    usurp: 2,
    'build-monument': 1,
    hunt: 5,
    march: 5,
    'build-temple': 5,
  };
  return order[b.actionId] - order[a.actionId];
}

export function planAutomaTurn(
  state: Automa11State,
  rng: RngPort,
): AutomaPlannedTurnResult {
  const row = getHeroRow(state.heroId);
  const scores = calculateAutomaPlanningScores(state.heroId, state.priorities, state.inputs);
  const positive = scores
    .filter((s) => s.score > 0 && s.unavailableReason === null)
    .sort((a, b) => compareScoresForTiebreak(a, b, state.priorities, row.initialPriority));

  const usedCount = state.inputs.usedActions.filter((a) => a !== 'build-monument').length;

  // Regra 4 (Build Monument Planning): 4 ações usadas OU menos de 3 ações pontuando > 0
  if (usedCount >= 4 || positive.length < 3) {
    const topNoBm = positive.filter((s) => s.actionId !== 'build-monument').slice(0, 3);
    const supporting = topNoBm.find((s) => s.isTopRow)?.actionId ?? null;
    return {
      dieFace: 'auto-build',
      dieLabel: 'Automático (4 Ações Usadas ou <3 Ações > 0)',
      topThree: topNoBm,
      plannedAction: 'build-monument',
      supportingAction: supporting,
      autoBuildMonumentTriggered: true,
      scores,
    };
  }

  // Se alguma pontuação for 7, considera apenas ações com 7!
  const sevens = positive.filter((s) => s.score === 7);
  const topThree = (sevens.length > 0 ? sevens : positive).slice(0, 3);

  // Rola o Automa Die (6 faces: 2 Flame = 1º, 1 Both = 1º ou reroll se empate, 2 Arrow = 2º, 1 Empty = 3º)
  const roll = rng.nextInt(0, 5);
  let dieFace: AutomaPlannedTurnResult['dieFace'];
  let dieLabel: string;
  let chosenIndex: number;

  if (roll <= 1) {
    dieFace = 'flame';
    dieLabel = 'Chama → 1ª Maior Pontuação';
    chosenIndex = 0;
  } else if (roll === 2) {
    dieFace = 'both';
    dieLabel = 'Chama + Seta → 1ª Maior Pontuação';
    chosenIndex = 0;
  } else if (roll <= 4) {
    dieFace = 'arrow';
    dieLabel = 'Seta → 2ª Maior Pontuação';
    chosenIndex = Math.min(1, topThree.length - 1);
  } else {
    dieFace = 'empty';
    dieLabel = 'Vazio → 3ª Maior Pontuação';
    chosenIndex = Math.min(2, topThree.length - 1);
  }

  const chosen = topThree[chosenIndex] ?? topThree[0]!;
  const plannedAction = chosen.actionId;

  // Supporting Action: se Planned for top-row, ela mesma; senão, top-row de maior score no Top 3 (sem BM)
  let supportingAction: AutomaSpecialActionId | null = null;
  if (chosen.isTopRow) {
    supportingAction = chosen.actionId;
  } else {
    const pool = positive
      .filter((s) => s.actionId !== 'build-monument')
      .slice(0, 3);
    supportingAction = pool.find((s) => s.isTopRow)?.actionId ?? null;
  }

  return {
    dieFace,
    dieLabel,
    topThree,
    plannedAction,
    supportingAction,
    autoBuildMonumentTriggered: false,
    scores,
  };
}

export function calculateAutomaKingOfKingsVp(input: AutomaVpInput): AutomaVpResult {
  const popVp = Math.max(0, input.totalControlledPopulation) * 1;
  const landVp = Math.max(0, input.regionsInFullLands) * 2;
  const templeVp = Math.max(0, input.templesControlled) * 3;
  const gloryVp = Math.max(0, input.gloryTokens) * 5;
  const monsterVp = Math.max(0, input.monstersSlain) * 8;
  const totalVp = popVp + landVp + templeVp + gloryVp + monsterVp;
  return {
    playerName: input.playerName,
    isAutoma: input.isAutoma,
    totalVp,
    breakdown: `Pop ${popVp} + Lands ${landVp} + Templos ${templeVp} + Glory ${gloryVp} + Monstros ${monsterVp}`,
  };
}

export function createInitialAutoma11State(heroId: HeroId = 'leonidas'): Automa11State {
  const row = getHeroRow(heroId);
  return {
    sessionId: `automa-${heroId}`,
    heroId,
    priorities: { ...row.initialPriority },
    startingRegionRolled: null,
    failedActionsOnHero: [],
    failedMarkersRemaining: 2,
    inputs: {
      performedQuestStepThisTurn: false,
      monstersOnBoard: 2,
      slayerUnwinnable: false,
      allTemplesBuilt: false,
      hoplitesInSupply: 13,
      hoplitesOnBoard: 2,
      maxArmyInOneRegion: 2,
      regionsWith2PlusHoplites: 1,
      injuries: 0,
      combatCardsInHand: heroId === 'leonidas' ? 2 : 1,
      chargedArtifacts: heroId === 'helena' ? 1 : 0,
      gloryTokens: heroId === 'perseus' ? 1 : 0,
      controlTokensOnMap: 1,
      citiesControlled: 1,
      shrinesControlled: 0,
      templesControlled: 0,
      totalTemplesAllPlayers: 0,
      draftOnNextTempleSlot: false,
      priestsInPool: heroId === 'cleito' ? 1 : 0,
      monstersSlain: 0,
      leadership: heroId === 'hector' ? 3 : 2,
      strength: heroId === 'heracles' ? 3 : 2,
      speed: heroId === 'achilles' ? 3 : 2,
      usedActions: [],
    },
    lastPlan: null,
    lastRealignmentNote: null,
    eventLog: [
      `Unofficial Automa 1.1 pronto com ${row.heroName} (Prioridades L:${row.initialPriority.leadership} / S:${row.initialPriority.strength} / Sp:${row.initialPriority.speed}). Opera sobre UP 3.2!`,
    ],
  };
}

export function reduceAutoma11(
  state: Automa11State,
  action: Automa11Action,
  rng: RngPort,
): Automa11State {
  switch (action.type) {
    case 'SELECT_HERO':
      return createInitialAutoma11State(action.heroId);

    case 'ROLL_STARTING_REGION': {
      const row = getHeroRow(state.heroId);
      const roll = rng.nextInt(0, 5);
      const region =
        roll <= 2
          ? row.startingRegions.flameOrBoth
          : roll <= 4
            ? row.startingRegions.arrow
            : row.startingRegions.empty;
      return {
        ...state,
        startingRegionRolled: region,
        eventLog: appendLog(
          state.eventLog,
          `Região Inicial sorteada para ${row.heroName}: ${region}.`,
        ),
      };
    }

    case 'UPDATE_INPUTS':
      return {
        ...state,
        inputs: { ...state.inputs, ...action.patch },
      };

    case 'TOGGLE_USED_ACTION': {
      const exists = state.inputs.usedActions.includes(action.actionId);
      const nextUsed = exists
        ? state.inputs.usedActions.filter((a) => a !== action.actionId)
        : [...state.inputs.usedActions, action.actionId];
      return {
        ...state,
        inputs: { ...state.inputs, usedActions: nextUsed },
      };
    }

    case 'ADJUST_PRIORITY':
      return {
        ...state,
        priorities: {
          ...state.priorities,
          [action.key]: Math.max(1, Math.min(5, state.priorities[action.key] + action.delta)),
        },
      };

    case 'PLAN_TURN': {
      const plan = planAutomaTurn(state, rng);
      return {
        ...state,
        lastPlan: plan,
        eventLog: appendLog(
          state.eventLog,
          `Automa Planejamento: Planned = ${plan.plannedAction.toUpperCase()} (${plan.dieLabel})${
            plan.supportingAction ? ` · Supporting = ${plan.supportingAction.toUpperCase()}` : ''
          }.`,
        ),
      };
    }

    case 'MARK_ACTION_FAILED': {
      const nextFailed = [...state.failedActionsOnHero, action.actionId];
      // Se ainda houver Failed Action markers livres, só marca
      if (state.failedMarkersRemaining > 0 && nextFailed.length <= state.failedMarkersRemaining) {
        return {
          ...state,
          failedActionsOnHero: nextFailed,
          eventLog: appendLog(
            state.eventLog,
            `Ação falhou: marcador colocado sobre ${action.actionId.toUpperCase()} (${nextFailed.length}/${state.failedMarkersRemaining}).`,
          ),
        };
      }

      // Todos os marcadores usados → dispara HERO REALIGNMENT!
      const countGroup = (ids: readonly AutomaSpecialActionId[]) =>
        nextFailed.filter((a) => ids.includes(a)).length;
      const gMarchRecruit = countGroup(['march', 'recruit']);
      const gHuntUsurp = countGroup(['hunt', 'usurp']);
      const gTemplePrepare = countGroup(['build-temple', 'prepare']);

      let priorities = { ...state.priorities };
      let note: string;
      if (gMarchRecruit > gHuntUsurp && gMarchRecruit > gTemplePrepare) {
        priorities = {
          ...priorities,
          leadership: Math.max(1, priorities.leadership - 1),
          strength: Math.min(5, priorities.strength + 1),
        };
        note = 'Hero Realignment (March/Recruit): Leadership -1, Strength +1 (+1 Combat Card)!';
      } else if (gHuntUsurp > gMarchRecruit && gHuntUsurp > gTemplePrepare) {
        priorities = {
          ...priorities,
          strength: Math.max(1, priorities.strength - 1),
          speed: Math.min(5, priorities.speed + 1),
        };
        note = 'Hero Realignment (Hunt/Usurp): Strength -1, Speed +1 (+1 Combat Card)!';
      } else if (gTemplePrepare > gMarchRecruit && gTemplePrepare > gHuntUsurp) {
        priorities = {
          ...priorities,
          speed: Math.max(1, priorities.speed - 1),
          leadership: Math.min(5, priorities.leadership + 1),
        };
        note = 'Hero Realignment (Build Temple/Prepare): Speed -1, Leadership +1 (+1 Combat Card)!';
      } else {
        note = 'Hero Realignment (Sem maioria): Automa ganha +1 Priest (+1 Combat Card)!';
      }

      return {
        ...state,
        priorities,
        failedActionsOnHero: [],
        failedMarkersRemaining: Math.max(0, state.failedMarkersRemaining - 1),
        lastRealignmentNote: note,
        eventLog: appendLog(state.eventLog, note),
      };
    }

    case 'RESET_ROUND_TOKENS':
      return {
        ...state,
        inputs: { ...state.inputs, usedActions: [] },
        lastPlan: null,
        eventLog: appendLog(state.eventLog, 'Build Monument: Scoring Tokens do Automa resetados!'),
      };
  }
}

export const steelheartAutomaPlugin: SoloModePlugin<
  Automa11State,
  Automa11Action,
  { readonly heroId?: HeroId }
> = {
  id: 'steelheart-automa',
  name: 'Unofficial Automa 1.1 (@STEELHE4RT)',
  subtitle: 'Motor de Planning Scores (0–7), Tabela dos 9 Heróis, Hero Realignment e Endgame King of Kings por VP (requer UP 3.2).',
  rulesetDependency: 'up-3.2',
  supportsCoop: false,
  mapSide: 'standard',
  status: 'ready',

  createInitialState(config) {
    return createInitialAutoma11State(config.heroId ?? 'leonidas');
  },

  reduce(state, action, rng) {
    return reduceAutoma11(state, action, rng);
  },

  evaluateOutcome(): SoloOutcome {
    return { status: 'ongoing' };
  },

  getCurrentDirectives(state): readonly SoloDirectiveStep[] {
    return [
      {
        id: 'automa-plan',
        title: 'Turno do Automa 1.1 (sobre UP 3.2)',
        description: state.lastPlan
          ? `Planned Action: ${state.lastPlan.plannedAction.toUpperCase()} · Supporting: ${state.lastPlan.supportingAction?.toUpperCase() ?? 'Nenhuma'}.`
          : '1. Prayer → 2. Ajuste o estado do tabuleiro → 3. Clique em "Calcular Scores & Rolar Dado" → 4. Resolva Hero Move, Hoplite Move e Special Action.',
        ruleRef: 'LoH Automa 1.1 pp.2-7',
      },
    ];
  },

  getMapOverlay(): SoloMapOverlay {
    return { regionBadges: {}, highlightedRegions: [] };
  },
};
