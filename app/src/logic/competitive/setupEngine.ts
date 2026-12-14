import type {
  CompetitiveMatchState,
  CompetitiveSetupConfig,
  MonumentBoardState,
  RegionBoardState,
  SetupChecklistItem,
} from '../../models/competitive';
import type { MonumentId } from '../../models/entities';
import type { RngPort } from '../../models/rng';
import { getActiveRegionsForMatch } from '../data/boardGraph';
import { HERO_CATALOG } from '../data/heroes';
import { UP32_REMOVED_ARTIFACTS, UP32_REMOVED_BLESSINGS } from '../data/up32Catalog';
import { createInitialUp32Market } from './up32DeckEngine';

export interface SetupValidationResult {
  readonly valid: boolean;
  readonly errors: readonly string[];
  readonly warnings: readonly string[];
}

const OFFICIAL_MESSENIA_GODS: readonly MonumentId[] = [
  'poseidon',
  'hades',
  'hephaestus',
  'apollo',
  'atlas',
];

const UP32_MESSENIA_GODS: readonly MonumentId[] = [
  ...OFFICIAL_MESSENIA_GODS,
  'athena',
  'zeus',
  'hermes',
];

const FALLBACK_DETERMINISTIC_RNG: RngPort = {
  nextFloat: () => 0.42,
  nextInt: (min, max) => Math.floor(min + 0.42 * (max - min + 1)),
};

export function validateCompetitiveSetup(config: CompetitiveSetupConfig): SetupValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (config.players.length !== config.playerCount) {
    errors.push(
      `Número de jogadores configurados (${config.players.length}) difere do selecionado (${config.playerCount}).`,
    );
  }

  const heroIds = new Set<string>();
  const colors = new Set<string>();
  for (const player of config.players) {
    if (heroIds.has(player.heroId)) {
      errors.push(`Herói duplicado selecionado: ${player.heroId}.`);
    }
    heroIds.add(player.heroId);

    if (colors.has(player.color)) {
      errors.push(`Cor de exército duplicada: ${player.color}.`);
    }
    colors.add(player.color);
  }

  const allowedMessenia =
    config.ruleset === 'up-3.2' ? UP32_MESSENIA_GODS : OFFICIAL_MESSENIA_GODS;
  if (config.messeniaGod && !allowedMessenia.includes(config.messeniaGod)) {
    errors.push(`Deus selecionado para Messenia inválido neste ruleset: ${config.messeniaGod}.`);
  }

  if (config.playerCount >= 5 && !config.useAtlantisMap) {
    warnings.push('Em 5–6 jogadores normalmente recomenda-se ativar o mapa de Atlantis.');
  }

  if (config.playerCount === 6 && !config.useTroyMap) {
    warnings.push('Em 6 jogadores normalmente recomenda-se ativar o mapa de Troy (Troad).');
  }

  if (config.playerCount === 2 && config.ruleset === 'official') {
    warnings.push(
      'Modo 2 Jogadores Oficial: vitória exige 3 Lands, 5 Templos ou 3 Monstros (King of Kings desativada).',
    );
  }

  if (config.playerCount === 2 && config.ruleset === 'up-3.2') {
    warnings.push(
      'UP 3.2 (2 Jogadores): vitória por Templos cai para 4 Templos e King of Kings permanece ATIVA! Regras especiais de 2p do manual são ignoradas.',
    );
  }

  if (config.playerCount === 3 && config.ruleset === 'official') {
    warnings.push(
      'Modo 3 Jogadores Oficial: a Blue Land (Ática) NÃO conta para a condição de vitória de 2 Lands.',
    );
  }

  if (config.playerCount === 3 && config.ruleset === 'up-3.2') {
    warnings.push(
      'UP 3.2 (3 Jogadores): a Blue Land (Ática) CONTA normalmente para a condição de vitória de 2 Lands.',
    );
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

export function generateSetupChecklist(config: CompetitiveSetupConfig): readonly SetupChecklistItem[] {
  const templesCount = config.playerCount <= 3 ? 6 : 8;
  const items: SetupChecklistItem[] = [
    {
      id: 'board-side',
      label: 'Tabuleiro & Extensões de Mapa',
      detail:
        config.useAtlantisMap && config.useTroyMap
          ? 'Use o tabuleiro Base (19 Regiões) + extensões Atlantis (roxo, direita inferior) e Troy/Troad (direita superior) = 26 Regiões.'
          : config.useAtlantisMap
            ? 'Use o tabuleiro Base + extensão Atlantis (22 Regiões).'
            : config.useTroyMap
              ? 'Use o tabuleiro Base + extensão Troy/Troad (23 Regiões).'
              : 'Use apenas o tabuleiro Base Competitivo (19 Regiões em 5 Lands).',
    },
    {
      id: 'temples-track',
      label: `Track de Templos (${templesCount} Templos)`,
      detail: `Separe ${templesCount} Templos na trilha (6 para 2–3p; 8 para 4–6p). Slots vermelhos disparam Blessing Draft.`,
    },
    {
      id: 'monuments-base',
      label: 'Monumentos Base no Mapa',
      detail: config.messeniaGod
        ? `Posicione Zeus (Thessaly), Athena (Attica), Hermes (Acarnania) e ${config.messeniaGod.toUpperCase()} (Active Mode em Messenia).`
        : 'Posicione Zeus (Thessaly), Athena (Attica) e Hermes (Acarnania) no nível 1.',
    },
    {
      id: 'events-initial',
      label: 'Baralho de Eventos (7 cartas iniciais)',
      detail:
        'Embaralhe os Eventos e compre 7 cartas iniciais: posicione os Monstros e Quests revelados no mapa.',
    },
    {
      id: 'hero-draft',
      label: 'Draft de Heróis & Posicionamento',
      detail:
        'Escolha Heróis e Cores em sentido anti-horário. Cada jogador coloca Herói + 2 Hoplitas iniciais e aplica o Starting Bonus (Leonidas começa com 2 Combat Cards!).',
    },
  ];

  if (config.optionalModules.includes('army-upgrades')) {
    items.push({
      id: 'troy-upgrades',
      label: 'Habilidades de Exército (Army Upgrade Boards)',
      detail:
        'Distribua os 6 Army Upgrade Boards (Tier 1 + 2 escolhas Tier 2). Controlar Troy concede +1 DEF e limite de mão 5.',
    });
  }

  if (config.optionalModules.includes('orichalkum-constructs')) {
    items.push({
      id: 'orichalkum-constructs',
      label: 'Orichalkum & Constructs',
      detail: 'Prepare os tokens de Orichalkum e o baralho de 10 Constructs próximo ao tabuleiro.',
    });
  }

  if (config.optionalModules.includes('chiron-training')) {
    items.push({
      id: 'chiron-training',
      label: "Chiron's Training Cards",
      detail: 'Deixe as 6 cartas de treinamento de Chiron acessíveis para os Heróis.',
    });
  }

  if (config.optionalModules.includes('apollo-muses') || config.expansions.includes('apollo')) {
    items.push({
      id: 'apollo-muses',
      label: 'Apollo — 9 Muses',
      detail: 'Embaralhe as 9 Muse Cards próximas ao tabuleiro de Apollo.',
    });
  }

  if (config.selectedMonsterIds.length > 0) {
    items.push({
      id: 'monsters-selected',
      label: `Monstros Selecionados (${config.selectedMonsterIds.length})`,
      detail: `Separe as bandejas e cartas de evento dos monstros: ${config.selectedMonsterIds.join(', ')}.`,
    });
  }

  if (config.ruleset === 'up-3.2') {
    items.push(
      {
        id: 'up32-removals',
        label: 'UP 3.2 — Cartas Removidas da Caixa',
        detail: `Remova 4 Neutral Artifacts (${UP32_REMOVED_ARTIFACTS.join(', ')}) e 3 Blessings de cada Deus em jogo (${Object.entries(UP32_REMOVED_BLESSINGS)
          .slice(0, 3)
          .map(([g, list]) => `${g.toUpperCase()}: ${list.join(', ')}`)
          .join(' | ')}...).`,
      },
      {
        id: 'up32-decks-market',
        label: 'UP 3.2 — Baralhos Separados & Mercado 2 Face-Up',
        detail:
          'Guarde o Events original e o Monster Die. Use a aba "Decks UP 3.2" do app para UP Events, UP Quests (tam = jogadores + 1) e Monster Trays Níveis 1/2/3. Deixe 2 Combat Cards e 2 Neutral Artifacts face-up na mesa.',
      },
      {
        id: 'up32-heroes-stats',
        label: 'UP 3.2 — Draft de 2 Heróis & Atributos em 2',
        detail:
          'Cada jogador saca 2 Heróis e escolhe 1. Starting Bonus é IGNORADO. Coloque Leadership/Strength/Speed em 2 e 1 Used Action Token em Build Monument.',
      },
    );
  }

  return items;
}

export function createInitialCompetitiveMatch(
  config: CompetitiveSetupConfig,
  matchId: string,
  rng: RngPort = FALLBACK_DETERMINISTIC_RNG,
): CompetitiveMatchState {
  const isUp32 = config.ruleset === 'up-3.2';
  const activeRegions = getActiveRegionsForMatch(
    config.playerCount,
    config.expansions,
    config.useAtlantisMap,
    config.useTroyMap,
  );
  const regions: Record<string, RegionBoardState> = {};

  for (const region of activeRegions) {
    regions[region.id] = {
      ownerPlayerId: null,
      hoplites: 0,
      fortified: false,
      hasTemple: false,
      monsterId: null,
      hasQuest: false,
    };
  }

  const baseLevel = isUp32 ? 0 : 1;
  const monuments: Record<string, MonumentBoardState> = {
    zeus: {
      id: 'zeus',
      regionId: 'thessaly',
      level: baseLevel,
      priestsPlaced: 0,
      activated: false,
      activatedByPlayerId: null,
      activationTokensLeft: 3,
    },
    athena: {
      id: 'athena',
      regionId: 'attica',
      level: baseLevel,
      priestsPlaced: 0,
      activated: false,
      activatedByPlayerId: null,
      activationTokensLeft: 3,
    },
    hermes: {
      id: 'hermes',
      regionId: 'acarnania',
      level: baseLevel,
      priestsPlaced: 0,
      activated: false,
      activatedByPlayerId: null,
      activationTokensLeft: 3,
    },
  };

  if (config.messeniaGod) {
    monuments[config.messeniaGod] = {
      id: config.messeniaGod,
      regionId: 'messenia',
      level: isUp32 ? 3 : 1,
      priestsPlaced: 0,
      activated: false,
      activatedByPlayerId: null,
      activationTokensLeft: 3,
      isMesseniaActive: isUp32,
    };
  }

  const players = config.players.map((p) => {
    const hero = HERO_CATALOG.find((h) => h.id === p.heroId);
    const boost = isUp32 ? undefined : hero?.initialStatBoost;
    const baseStat = isUp32 ? 2 : 1;
    return {
      id: p.id,
      name: p.name,
      color: p.color,
      heroId: p.heroId,
      leadership: baseStat + (boost?.leadership ?? 0),
      strength: baseStat + (boost?.strength ?? 0),
      speed: baseStat + (boost?.speed ?? 0),
      injuries: 0,
      priestsPool: !isUp32 && p.heroId === 'cleito' ? 1 : 0,
      monstersSlain: 0,
      gloryTokens: !isUp32 && p.heroId === 'perseus' ? 1 : 0,
      usedSpecialActions: isUp32 ? (['build-monument'] as const) : ([] as const),
    };
  });

  const activeMonumentIds = Object.keys(monuments) as MonumentId[];
  const up32Market = isUp32
    ? createInitialUp32Market(
        config.playerCount,
        config.useAtlantisMap,
        config.useTroyMap,
        activeMonumentIds,
        config.selectedMonsterIds,
        rng,
      )
    : null;

  return {
    matchId,
    ruleset: config.ruleset,
    playerCount: config.playerCount,
    expansions: [...config.expansions],
    useAtlantisMap: config.useAtlantisMap,
    useTroyMap: config.useTroyMap,
    optionalModules: [...config.optionalModules],
    selectedMonsterIds: [...config.selectedMonsterIds],
    selectedQuests: [...config.selectedQuests],
    messeniaGod: config.messeniaGod,
    roundNumber: 1,
    activePlayerIndex: 0,
    regularActionsDone: [],
    players,
    regions,
    monuments,
    activeMonsters: [],
    templesTrackMax: config.playerCount <= 3 ? 6 : 8,
    templesTrackBuilt: 0,
    blessingDraftPending: false,
    setupChecklistDone: [],
    eventLog: [
      `Partida iniciada (${config.playerCount} jogadores · Ruleset: ${isUp32 ? 'Unofficial Patch 3.2' : 'Oficial'}).`,
    ],
    up32Market,
  };
}
