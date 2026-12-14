import type {
  CompetitiveMatchState,
  CompetitiveSetupConfig,
  MonumentBoardState,
  RegionBoardState,
  SetupChecklistItem,
} from '../../models/competitive';
import type { MonumentId } from '../../models/entities';
import { getActiveRegionsForMatch } from '../data/boardGraph';
import { HERO_CATALOG } from '../data/heroes';

export interface SetupValidationResult {
  readonly valid: boolean;
  readonly errors: readonly string[];
  readonly warnings: readonly string[];
}

const MESSENIA_ACTIVE_GODS: readonly MonumentId[] = [
  'poseidon',
  'hades',
  'hephaestus',
  'apollo',
  'atlas',
];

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

  if (config.messeniaGod && !MESSENIA_ACTIVE_GODS.includes(config.messeniaGod)) {
    errors.push(`Deus selecionado para Messenia inválido: ${config.messeniaGod}.`);
  }

  if (config.playerCount >= 5 && !config.expansions.includes('dark-ages')) {
    warnings.push('Partidas de 5–6 jogadores ativam automaticamente o mapa de Atlantis (Dark Ages).');
  }

  if (config.playerCount === 6 && !config.expansions.includes('troy')) {
    warnings.push('Partidas de 6 jogadores ativam automaticamente o mapa de Troad / City of Steel.');
  }

  if (config.playerCount === 2 && config.ruleset === 'official') {
    warnings.push(
      'Modo 2 Jogadores Oficial: vitória exige 3 Lands, 5 Templos ou 3 Monstros (King of Kings desativada).',
    );
  }

  if (config.playerCount === 3 && config.ruleset === 'official') {
    warnings.push(
      'Modo 3 Jogadores Oficial: a Blue Land (Ática) NÃO conta para a condição de vitória de 2 Lands.',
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
        config.playerCount >= 6 || config.expansions.includes('troy')
          ? 'Use o lado Competitivo + extensões Atlantis (oeste) e Troad / Troy (leste).'
          : config.playerCount >= 5 || config.expansions.includes('dark-ages')
            ? 'Use o lado Competitivo + extensão Atlantis (oeste).'
            : 'Use o lado Competitivo padrão (19 Regiões em 5 Lands).',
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

  if (config.expansions.includes('troy')) {
    items.push({
      id: 'troy-upgrades',
      label: 'City of Steel — Army Upgrades & Walls of Troy',
      detail:
        'Posicione os 6 Army Upgrade Boards e lembre: quem controla Troy tem +1 DEF em todos os Hoplitas e limite de mão 5.',
    });
  }

  if (config.expansions.includes('apollo')) {
    items.push({
      id: 'apollo-muses',
      label: 'Apollo — 9 Muses',
      detail: 'Embaralhe as 9 Muse Cards próximas ao tabuleiro de Apollo.',
    });
  }

  return items;
}

export function createInitialCompetitiveMatch(
  config: CompetitiveSetupConfig,
  matchId: string,
): CompetitiveMatchState {
  const activeRegions = getActiveRegionsForMatch(config.playerCount, config.expansions);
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

  const monuments: Record<string, MonumentBoardState> = {
    zeus: {
      id: 'zeus',
      regionId: 'thessaly',
      level: 1,
      priestsPlaced: 0,
      activated: false,
      activatedByPlayerId: null,
      activationTokensLeft: 3,
    },
    athena: {
      id: 'athena',
      regionId: 'attica',
      level: 1,
      priestsPlaced: 0,
      activated: false,
      activatedByPlayerId: null,
      activationTokensLeft: 3,
    },
    hermes: {
      id: 'hermes',
      regionId: 'acarnania',
      level: 1,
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
      level: 1,
      priestsPlaced: 0,
      activated: false,
      activatedByPlayerId: null,
      activationTokensLeft: 3,
    };
  }

  const players = config.players.map((p) => {
    const hero = HERO_CATALOG.find((h) => h.id === p.heroId);
    const boost = hero?.initialStatBoost;
    return {
      id: p.id,
      name: p.name,
      color: p.color,
      heroId: p.heroId,
      leadership: 1 + (boost?.leadership ?? 0),
      strength: 1 + (boost?.strength ?? 0),
      speed: 1 + (boost?.speed ?? 0),
      injuries: 0,
      priestsPool: p.heroId === 'cleito' ? 1 : 0,
      monstersSlain: 0,
      gloryTokens: p.heroId === 'perseus' ? 1 : 0,
      usedSpecialActions: [],
    };
  });

  return {
    matchId,
    ruleset: config.ruleset,
    playerCount: config.playerCount,
    expansions: [...config.expansions],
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
    eventLog: [`Partida iniciada (${config.playerCount} jogadores · Ruleset: ${config.ruleset}).`],
  };
}
