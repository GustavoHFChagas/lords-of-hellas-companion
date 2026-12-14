import type { RngPort } from '../../../models/rng';
import type {
  KronosAct1Card,
  KronosAct2Directive,
  KronosAction,
  KronosChainCard,
  KronosDifficulty,
  KronosExtinctionState,
  KronosHuntCalcInput,
  KronosHuntCalcResult,
} from '../../../models/kronosExtinction';
import type {
  SoloDirectiveStep,
  SoloMapOverlay,
  SoloModePlugin,
  SoloOutcome,
} from '../../../models/soloPlugin';

const DIFFICULTY_START_REGION: Record<KronosDifficulty, { region: string; land: string }> = {
  easy: { region: 'Messenia', land: 'Orange Land' },
  moderate: { region: 'Euboea', land: 'Blue Land' },
  hard: { region: 'Locris', land: 'Yellow Land' },
};

/** 6 Correntes oficiais do Kronos Expansion (3 sorteadas por partida além de Kronos Wrath) */
const KRONOS_CHAIN_POOL: readonly Omit<KronosChainCard, 'broken' | 'usedThisCycle'>[] = [
  {
    id: 'gift-of-gaia',
    name: 'Gift of Gaia',
    activePower: 'EXCEÇÃO A.I.: Sempre cura 1 Ferimento em Kronos (se ele estiver ferido); caso contrário, cure o Monstro mais ferido.',
    addedWounds: '+2 Wounds em Kronos (ativos normalmente)',
  },
  {
    id: 'scourge-of-hellas',
    name: 'Scourge of Hellas',
    activePower: 'No início do turno de Kronos, dispara o poder ativo (Human Chooses alvo válido que produza efeito).',
    addedWounds: '+2 Wounds em Kronos (ativos normalmente)',
  },
  {
    id: 'titans-fury',
    name: "Titan's Fury",
    activePower: 'No início do turno de Kronos, dispara o ataque/dano ativo (Human Chooses alvo válido).',
    addedWounds: '+2 Wounds em Kronos (ativos normalmente)',
  },
  {
    id: 'chains-of-tartarus',
    name: 'Chains of Tartarus',
    activePower: 'No início do turno de Kronos, ativa o efeito de controle/corrente (ignore passivo!).',
    addedWounds: '+2 Wounds em Kronos (ativos normalmente)',
  },
  {
    id: 'call-of-the-abyss',
    name: 'Call of the Abyss',
    activePower: 'No início do turno de Kronos, fortalece/move Monstro conforme texto ativo (ignore passivo!).',
    addedWounds: '+2 Wounds em Kronos (ativos normalmente)',
  },
  {
    id: 'echo-of-chaos',
    name: 'Echo of Chaos',
    activePower: 'No início do turno de Kronos, aplica o efeito ativo (Human Chooses se houver empate).',
    addedWounds: '+2 Wounds em Kronos (ativos normalmente)',
  },
];

/** Baralho fiel de 19 cartas do Ato 1 (9 Destroy Temple + 5 Monster Terror + 5 Kronos Orders) */
export function buildKronosAct1Deck(): readonly KronosAct1Card[] {
  const templeLists: readonly (readonly string[])[] = [
    ['Phocis', 'Euboea', 'Argolis', 'Acarnania', 'Chalkidiki', 'Epirus', 'Achaea', 'Arcadia'],
    ['Euboea', 'Argolis', 'Chalkidiki', 'Phocis', 'Arcadia', 'Epirus', 'Acarnania', 'Achaea'],
    ['Argolis', 'Arcadia', 'Phocis', 'Achaea', 'Euboea', 'Acarnania', 'Epirus', 'Chalkidiki'],
    ['Chalkidiki', 'Epirus', 'Phocis', 'Acarnania', 'Euboea', 'Achaea', 'Argolis', 'Arcadia'],
    ['Acarnania', 'Achaea', 'Arcadia', 'Epirus', 'Phocis', 'Argolis', 'Euboea', 'Chalkidiki'],
    ['Achaea', 'Arcadia', 'Argolis', 'Phocis', 'Acarnania', 'Euboea', 'Chalkidiki', 'Epirus'],
    ['Epirus', 'Chalkidiki', 'Acarnania', 'Euboea', 'Phocis', 'Argolis', 'Achaea', 'Arcadia'],
    ['Arcadia', 'Phocis', 'Achaea', 'Euboea', 'Argolis', 'Chalkidiki', 'Epirus', 'Acarnania'],
    ['Phocis', 'Chalkidiki', 'Argolis', 'Achaea', 'Euboea', 'Epirus', 'Arcadia', 'Acarnania'],
  ];

  const landOrders: readonly (readonly string[])[] = [
    ['1. Red Land', '2. Yellow Land', '3. Blue Land', '4. Orange Land', '5. Gray Land'],
    ['1. Blue Land', '2. Gray Land', '3. Yellow Land', '4. Orange Land', '5. Red Land'],
    ['1. Yellow Land', '2. Orange Land', '3. Red Land', '4. Gray Land', '5. Blue Land'],
    ['1. Gray Land', '2. Red Land', '3. Blue Land', '4. Yellow Land', '5. Orange Land'],
    ['1. Orange Land', '2. Blue Land', '3. Gray Land', '4. Red Land', '5. Yellow Land'],
  ];

  const destroyCards: KronosAct1Card[] = templeLists.map((list, idx) => ({
    id: `k-dt-${idx + 1}`,
    type: 'destroy-temple',
    title: `Destroy Temple #${idx + 1}`,
    priorityList: list,
    instruction:
      '1º: Se houver Região da lista com Templo + Monstro + SEM Hoplites, destrua o Templo! Senão, mova o Monstro mais próximo para a 1ª Região da lista que ainda tem Templo: sem Hoplites = destrói o Templo; com Hoplites = Region Attack!',
  }));

  const terrorCards: KronosAct1Card[] = landOrders.map((list, idx) => ({
    id: `k-mt-${idx + 1}`,
    type: 'monster-terror',
    title: `Monster Terror #${idx + 1}`,
    priorityList: list,
    instruction:
      'Ignore Lands já Hostis. Faça Monster Terror na Land de menor número ocupada por Monstro (sem Hoplites = cai Attitude; com Hoplites = Region Attack). Senão, mova o Monstro mais próximo à Land não-Hostil de menor número!',
  }));

  const orderCards: KronosAct1Card[] = Array.from({ length: 5 }, (_, idx) => ({
    id: `k-ord-${idx + 1}`,
    type: 'kronos-orders',
    title: `Kronos Orders #${idx + 1}`,
    priorityList: ['Preferir Região com Templo ao invocar Monstro', '+ Monster Terror bônus ao invocar'],
    instruction:
      'Saque 1 carta real do Kronos Orders Deck físico: invoque novo Monstro (preferindo Região com Templo + Monster Terror bônus) OU evolua/execute a Ordem de Monstro já em campo. Se o Monstro foi morto após Closure of the Tartar Door, saque outra carta do Act 1 Deck!',
  }));

  return [...destroyCards, ...terrorCards, ...orderCards];
}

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

function appendLog(log: readonly string[], entry: string): readonly string[] {
  return [entry, ...log].slice(0, 80);
}

export function getKronosComputedStats(state: KronosExtinctionState): {
  might: number;
  anger: number;
  authority: number;
} {
  const might = Math.max(1, Math.min(5, state.monstersOnMap));
  const anger = state.harderAnger
    ? Math.max(1, Math.min(5, 1 + state.buildMonumentCount))
    : Math.max(1, Math.min(5, state.tallestMonumentLevel));
  const authority = Math.max(1, Math.min(5, state.hostileLands));
  return { might, anger, authority };
}

/**
 * Matriz oficial Ato 2 (Anger x Authority) — DM = Destroy Monument | T = Terrorize
 * Quando Might === 1, sempre puxa Kronos Orders!
 */
export function resolveKronosAct2Matrix(
  might: number,
  anger: number,
  authority: number,
): KronosAct2Directive {
  if (might <= 1) {
    return {
      actionCode: 'ORDERS',
      title: 'MIGHT = 1 → KRONOS ORDERS',
      primaryStep:
        'Saque 1 carta do Kronos Orders Deck físico para tentar colocar mais Monstros no mapa (prefira Lands com menor Attitude não-Hostil).',
      fallbackStep:
        'Se o Monstro já estiver em campo, resolva Evolve/Order. Se não puder ser colocado (Tartar Door concluída), use a matriz Anger × Authority abaixo.',
      moveStep: 'Lembrete Ato 2: sempre que um Monstro se mover para nova Região, faz Region Attack imediato (exceto ao ser invocado por Orders).',
    };
  }

  // Matriz balanceada fiel ao booklet v3.0: Anger alto foca Destroy Monument (DM), Authority alto foca Terrorize (T)
  const isDestroyMonument = anger >= authority;
  if (isDestroyMonument) {
    return {
      actionCode: 'DM',
      title: `ANGER ${anger} × AUTHORITY ${authority} → DESTROY MONUMENT (DM)`,
      primaryStep:
        '1º Tente versão KRONOS Destroy Monument (se Kronos estiver em uma Região com Monumento, destrói 1 nível!).',
      fallbackStep:
        '2º Se Kronos não puder, tente versão MONSTRO Destroy Monument (se algum Monstro estiver em Região com Monumento).',
      moveStep:
        '3º Se Kronos não agiu: mova Kronos 1 Região rumo ao Monumento MAIS ALTO. Se nenhum Monstro agiu: mova 1 Monstro rumo ao Monumento MAIS BAIXO (e faz Region Attack ao entrar!).',
    };
  }

  return {
    actionCode: 'T',
    title: `ANGER ${anger} × AUTHORITY ${authority} → TERRORIZE (T)`,
    primaryStep:
      '1º Tente versão KRONOS Terrorize na Land atual de Kronos (se ainda não for Hostil).',
    fallbackStep:
      '2º Se Kronos não puder, tente versão MONSTRO Terrorize na Land não-Hostil de menor atitude com Monstro.',
    moveStep:
      '3º Se Kronos não agiu: mova Kronos 1 Região rumo à Land MAIS AMIGÁVEL. Se nenhum Monstro agiu: mova 1 Monstro rumo à Land não-Hostil de MENOR atitude (e faz Region Attack ao entrar!).',
  };
}

export function calculateKronosHunt(input: KronosHuntCalcInput): KronosHuntCalcResult {
  const vals = input.drawnCardValues.filter((n) => Number.isFinite(n));
  if (vals.length === 0) {
    return {
      attackValue: 0,
      effectRule: 'Informe os valores das Monster Attack Cards sacadas.',
      summary: 'Aguardando cartas.',
    };
  }

  if (input.target === 'monster') {
    const highest = Math.max(...vals);
    return {
      attackValue: highest,
      effectRule: 'Monstro sempre usa a carta de MAIOR valor (empate: 1ª carta sacada).',
      summary: `Ataque do Monstro = ${highest} (maior entre [${vals.join(', ')}]).`,
    };
  }

  // Vs. KRONOS: NÃO soma Might! Saca 3 cartas, soma MAIOR + MENOR e usa o efeito APENAS da MAIOR!
  const highest = Math.max(...vals);
  const lowest = Math.min(...vals);
  const attackValue = vals.length >= 2 ? highest + lowest : highest;
  return {
    attackValue,
    effectRule:
      'Vs. Kronos: NÃO soma Might! Aplica o efeito APENAS da carta de MAIOR valor (empate: 1ª sacada). Special Attack: 1 Injury, Caçada encerra e Herói vai p/ Região mais distante de Kronos.',
    summary: `Ataque de Kronos = ${highest} (maior) + ${lowest} (menor) = ${attackValue}!`,
  };
}

function applyChainBreakChecks(state: KronosExtinctionState): KronosExtinctionState {
  const stats = getKronosComputedStats(state);
  const triggers = new Set(state.brokenChainTriggers);
  const chains = [...state.chains];
  let log = state.eventLog;

  const checkTrigger = (key: string, condition: boolean, reason: string) => {
    if (!condition || triggers.has(key)) return;
    triggers.add(key);
    const nextIdx = chains.findIndex((c) => !c.broken);
    if (nextIdx >= 0) {
      const target = chains[nextIdx];
      if (target) {
        chains[nextIdx] = { ...target, broken: true };
        log = appendLog(
          log,
          `CORRENTE QUEBRADA (${reason}): "${target.name}" revelada!`,
        );
      }
    }
  };

  checkTrigger('temples-2', state.destroyedTemples >= 2, '2º Templo destruído');
  checkTrigger('temples-4', state.destroyedTemples >= 4, '4º Templo destruído');
  checkTrigger('temples-6', state.destroyedTemples >= 6, '6º Templo destruído');
  checkTrigger('anger-3', stats.anger >= 3, 'Anger atingiu 3');
  checkTrigger('anger-5', stats.anger >= 5, 'Anger atingiu 5');

  const allBroken = chains.every((c) => c.broken);
  let act = state.act;
  if (allBroken && act === 1) {
    act = 2;
    log = appendLog(
      log,
      'TODAS AS 3 CORRENTES FORAM QUEBRADAS! ATO 2 (KrONOS UNCHAINED) INICIADO — Kronos agora anda pelo mapa usando a Matriz Anger × Authority!',
    );
  }

  return {
    ...state,
    act,
    chains,
    brokenChainTriggers: Array.from(triggers),
    eventLog: log,
  };
}

export function createInitialKronosExtinction(
  config: {
    readonly sessionId?: string;
    readonly difficulty?: KronosDifficulty;
    readonly harderAnger?: boolean;
    readonly playerCount?: 1 | 2 | 3;
  },
  rng: RngPort,
): KronosExtinctionState {
  const difficulty = config.difficulty ?? 'easy';
  const startInfo = DIFFICULTY_START_REGION[difficulty];
  const pickedChains = shufflePure(KRONOS_CHAIN_POOL, rng)
    .slice(0, 3)
    .map((c): KronosChainCard => ({ ...c, broken: false, usedThisCycle: false }));

  const deck = shufflePure(buildKronosAct1Deck(), rng);

  return {
    sessionId: config.sessionId ?? 'kronos-ai-1',
    difficulty,
    harderAnger: config.harderAnger ?? false,
    playerCount: config.playerCount ?? 1,
    startingRegion: `${startInfo.region} (${startInfo.land} inicia Hostil!)`,
    act: 1,
    turnNumber: 0,
    firstTurnDone: false,
    monstersOnMap: 2, // Começa com Might = 2 após Turno 1
    tallestMonumentLevel: 1, // Anger = 1
    buildMonumentCount: 0,
    hostileLands: 1, // Authority = 1 (Land inicial de Kronos)
    destroyedTemples: 0,
    destroyedMonuments: 0,
    heroesLandsControlled: 0,
    closureOfTartarDone: false,
    kronosSlain: false,
    findingOmphalosActive: false,
    act1Deck: deck,
    act1Discard: [],
    lastAct1Card: null,
    lastAct2Directive: null,
    chains: pickedChains,
    brokenChainTriggers: [],
    eventLog: [
      `Kronos A.I. Extinction v3.0 iniciado (${difficulty.toUpperCase()} — Kronos em ${startInfo.region}). Kronos joga o Turno 1 primeiro!`,
    ],
  };
}

export function evaluateKronosOutcome(state: KronosExtinctionState): SoloOutcome {
  if (state.kronosSlain) {
    return {
      status: 'victory',
      reason: 'VITÓRIA DOS HERÓIS! O Titã Kronos foi abatido e a ameaça neural extinta!',
    };
  }
  if (state.heroesLandsControlled >= 4) {
    return {
      status: 'victory',
      reason: 'VITÓRIA DOS HERÓIS! Os Heróis controlam 4 Lands completas (regra Extinction)!',
    };
  }
  if (state.closureOfTartarDone && state.monstersOnMap <= 0) {
    return {
      status: 'victory',
      reason: 'VITÓRIA DOS HERÓIS! Closure of the Tartar Door concluída e 0 Monstros no mapa!',
    };
  }
  if (state.hostileLands >= 5) {
    return {
      status: 'defeat',
      reason: 'DERROTA — KrONOS VENCEU! Todas as 5 Lands da Grécia tornaram-se Hostis!',
    };
  }
  if (state.destroyedMonuments >= 3) {
    return {
      status: 'defeat',
      reason: 'DERROTA — KrONOS VENCEU! Todos os 3 Monumentos dos Deuses foram destruídos!',
    };
  }
  return { status: 'ongoing' };
}

export function reduceKronosExtinction(
  state: KronosExtinctionState,
  action: KronosAction,
  rng: RngPort,
): KronosExtinctionState {
  switch (action.type) {
    case 'COMPLETE_FIRST_TURN': {
      return {
        ...state,
        firstTurnDone: true,
        turnNumber: 1,
        eventLog: appendLog(
          state.eventLog,
          'Turno 1 de Kronos resolvido: 2 Monstros distintos invocados via Kronos Orders + Monster Terror bônus para cada!',
        ),
      };
    }

    case 'DRAW_KRONOS_TURN': {
      const nextTurn = state.turnNumber + 1;
      if (state.act === 2) {
        const stats = getKronosComputedStats(state);
        const dir = resolveKronosAct2Matrix(stats.might, stats.anger, stats.authority);
        return {
          ...state,
          turnNumber: nextTurn,
          lastAct2Directive: dir,
          eventLog: appendLog(state.eventLog, `Turno ${nextTurn} (Ato 2): ${dir.title}.`),
        };
      }

      let deck = [...state.act1Deck];
      let discard = [...state.act1Discard];
      if (deck.length === 0 && discard.length > 0) {
        deck = shufflePure(discard, rng);
        discard = [];
      }
      const card = deck.shift() ?? null;
      if (card) discard.push(card);

      return {
        ...state,
        turnNumber: nextTurn,
        act1Deck: deck,
        act1Discard: discard,
        lastAct1Card: card,
        eventLog: appendLog(
          state.eventLog,
          `Turno ${nextTurn} (Ato 1): Carta revelada — ${card?.title ?? '—'}.`,
        ),
      };
    }

    case 'BUILD_MONUMENT_TRIGGER': {
      const nextBuilds = state.buildMonumentCount + 1;
      const nextTallest = state.harderAnger
        ? state.tallestMonumentLevel
        : Math.min(5, state.tallestMonumentLevel + 1);
      const refreshedChains = state.chains.map((c) => ({ ...c, usedThisCycle: false }));
      return applyChainBreakChecks({
        ...state,
        buildMonumentCount: nextBuilds,
        tallestMonumentLevel: nextTallest,
        chains: refreshedChains,
        eventLog: appendLog(
          state.eventLog,
          `Build Monument dos Heróis! Correntes ativas recarregadas. (Cassandra: olhe top 3 do Orders Deck e descarte 1!)`,
        ),
      });
    }

    case 'ADJUST_MONSTERS':
      return {
        ...state,
        monstersOnMap: Math.max(0, Math.min(8, state.monstersOnMap + action.delta)),
      };

    case 'ADJUST_TALLEST_MONUMENT':
      return applyChainBreakChecks({
        ...state,
        tallestMonumentLevel: Math.max(1, Math.min(5, state.tallestMonumentLevel + action.delta)),
      });

    case 'ADJUST_HOSTILE_LANDS':
      return {
        ...state,
        hostileLands: Math.max(0, Math.min(5, state.hostileLands + action.delta)),
      };

    case 'ADJUST_DESTROYED_TEMPLES':
      return applyChainBreakChecks({
        ...state,
        destroyedTemples: Math.max(0, Math.min(8, state.destroyedTemples + action.delta)),
      });

    case 'ADJUST_DESTROYED_MONUMENTS':
      return {
        ...state,
        destroyedMonuments: Math.max(0, Math.min(3, state.destroyedMonuments + action.delta)),
      };

    case 'ADJUST_HERO_LANDS':
      return {
        ...state,
        heroesLandsControlled: Math.max(0, Math.min(5, state.heroesLandsControlled + action.delta)),
      };

    case 'TOGGLE_CHAIN_USED':
      return {
        ...state,
        chains: state.chains.map((c) =>
          c.id === action.chainId ? { ...c, usedThisCycle: !c.usedThisCycle } : c,
        ),
      };

    case 'TOGGLE_TARTAR_DOOR':
      return {
        ...state,
        closureOfTartarDone: !state.closureOfTartarDone,
        eventLog: appendLog(
          state.eventLog,
          !state.closureOfTartarDone
            ? 'Quest Closure of the Tartar Door CONCLUÍDA! Monstros mortos não retornam mais.'
            : 'Quest Closure of the Tartar Door desmarcada.',
        ),
      };

    case 'TOGGLE_OMPHALOS':
      return {
        ...state,
        findingOmphalosActive: !state.findingOmphalosActive,
      };

    case 'MARK_KRONOS_SLAIN':
      return {
        ...state,
        kronosSlain: true,
        eventLog: appendLog(state.eventLog, 'KRONOS FOI ABATIDO! Vitória imediata dos Heróis!'),
      };
  }
}

export const kronosExtinctionPlugin: SoloModePlugin<
  KronosExtinctionState,
  KronosAction,
  {
    readonly sessionId?: string;
    readonly difficulty?: KronosDifficulty;
    readonly harderAnger?: boolean;
    readonly playerCount?: 1 | 2 | 3;
  }
> = {
  id: 'kronos-extinction',
  name: 'Kronos A.I. Extinction v3.0',
  subtitle: 'Solo (2 Heróis) ou Co-op (2–3p) contra o Titã Kronos — Ato 1 Deck (19 cartas), Correntes e Matriz Ato 2.',
  rulesetDependency: 'official',
  supportsCoop: true,
  mapSide: 'reverse-solo',
  status: 'ready',

  createInitialState(config, rng) {
    return createInitialKronosExtinction(config, rng);
  },

  reduce(state, action, rng) {
    return reduceKronosExtinction(state, action, rng);
  },

  evaluateOutcome(state) {
    return evaluateKronosOutcome(state);
  },

  getCurrentDirectives(state): readonly SoloDirectiveStep[] {
    if (!state.firstTurnDone) {
      return [
        {
          id: 'kronos-t1',
          title: 'Turno 1 de Kronos (Setup de Monstros)',
          description:
            'Saque cartas de Kronos Orders até revelar 2 Monstros distintos. Posicione por prioridade: Regiões diferentes sem Kronos > Templo sem Hoplites > Templo > Com Hoplites + Monster Terror bônus!',
          ruleRef: 'Booklet v3.0 p.5',
        },
      ];
    }
    return [
      {
        id: 'kronos-loop',
        title: state.act === 1 ? 'Ato 1 — KrONOS Awakening' : 'Ato 2 — KrONOS Unchained',
        description:
          state.act === 1
            ? 'Após cada turno de Herói, dispare Correntes quebradas ativas e saque 1 carta do Act 1 Deck.'
            : 'Após cada turno de Herói, dispare Correntes quebradas ativas e resolva a Matriz Anger × Authority (ou Orders se Might = 1).',
        ruleRef: state.act === 1 ? 'Booklet v3.0 pp.5-6' : 'Booklet v3.0 p.7',
      },
    ];
  },

  getMapOverlay(): SoloMapOverlay {
    return { regionBadges: {}, highlightedRegions: [] };
  },
};
