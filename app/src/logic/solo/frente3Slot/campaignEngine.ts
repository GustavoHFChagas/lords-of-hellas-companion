import type { RngPort } from '../../../models/rng';
import type { AgonDifficulty, AgonState } from '../../../models/agon';
import type {
  AgonActDecreeSpec,
  AgonActRecord,
  AgonCampaignAction,
  AgonCampaignArchon,
  AgonCampaignSetupConfig,
  AgonCampaignState,
  AgonCampaignSummaryScore,
  AgonMapScar,
  AgonNemesisTraitSpec,
  AgonRelicSpec,
  AgonScarType,
  AgonVictoryMethod,
} from '../../../models/agonCampaign';
import {
  AGON_DOCTRINES,
  generateRandomAgonRoster,
  syncBoardMetricsToAgonState,
  type AgonSetupConfig,
} from './index';

/** 8 Relíquias Helênicas permanentes que o jogador desbloqueia vencendo Atos */
export const AGON_CAMPAIGN_RELICS: readonly AgonRelicSpec[] = [
  {
    id: 'aegis-of-athena',
    name: 'Égide de Atena',
    godOrigin: 'Atena',
    effect: 'Comece cada Ato com +1 Combat Card na mão inicial e 1 Cidade inicial Fortificada grátis.',
    tableReminder: 'Setup: +1 Carta de Combate + Fortify grátis na sua capital.',
  },
  {
    id: 'spear-of-achilles',
    name: 'Lança de Aquiles',
    godOrigin: 'Ares',
    effect: 'Uma vez por Ato, em uma Batalha contra um Arconte, ganhe +2 de Força sem sofrer baixa extra.',
    tableReminder: '1x/Ato: +2 Força grátis em Duelo contra Arconte.',
  },
  {
    id: 'sandals-of-hermes',
    name: 'Sandálias de Hermes',
    godOrigin: 'Hermes',
    effect: 'Seu Herói inicia cada Ato com +1 de Speed no tabuleiro de Herói (máx. 5).',
    tableReminder: 'Setup: avance o marcador de Speed do seu Herói em +1.',
  },
  {
    id: 'crown-of-delphi',
    name: 'Coroa de Delfos',
    godOrigin: 'Apolo',
    effect: 'Uma vez por Rodada, antes de virar a carta do Oráculo de Guerra, espie a carta e decida se envia ao fundo.',
    tableReminder: '1x/Rodada: pode vetar a 1ª carta do Oráculo de um Arconte.',
  },
  {
    id: 'shield-of-sparta',
    name: 'Escudo de Esparta',
    godOrigin: 'Leônidas',
    effect: 'Inicie cada Ato com +2 Hoplites extras na sua Região inicial e ignore a 1ª perda de Hoplite por Evento.',
    tableReminder: 'Setup: +2 Hoplites extras na Região inicial.',
  },
  {
    id: 'flame-of-hephaestus',
    name: 'Chama de Hefesto',
    godOrigin: 'Hefesto',
    effect: 'No primeiro Hunt de cada Ato, cause 1 Ferimento automático de qualquer arma no Monstro.',
    tableReminder: '1º Hunt do Ato: +1 Ferimento grátis no Monstro.',
  },
  {
    id: 'trident-of-poseidon',
    name: 'Tridente de Poseidon',
    godOrigin: 'Poseidon',
    effect: 'Seus Exércitos podem atravessar rotas marítimas sem custo extra e ganham +1 Força em Regiões com Porto.',
    tableReminder: 'Passiva: +1 Força em Batalhas em Regiões com Porto.',
  },
  {
    id: 'oracle-eye-of-zeus',
    name: 'Olho do Olimpo',
    godOrigin: 'Zeus',
    effect: 'Comece cada Ato com +1 Priest já posicionado em um Monumento à sua escolha (ou +1 Leadership).',
    tableReminder: 'Setup: +1 Priest grátis em qualquer Monumento.',
  },
];

/** 6 Traits de Ascensão Nemesis ganhos por Arcontes que vencem um Ato */
export const AGON_NEMESIS_TRAITS: readonly AgonNemesisTraitSpec[] = [
  {
    id: 'lord-of-bronze',
    title: 'Senhor do Bronze',
    triggerMethod: 'lands',
    bonusRule: 'Inicia o Ato com +2 Hoplites na sua Região inicial e +1 na defesa de Cidades.',
  },
  {
    id: 'scourge-of-temples',
    title: 'Flagelo dos Templos',
    triggerMethod: 'temples',
    bonusRule: 'Sempre que executar Build Temple, também posiciona +1 Hoplite na mesma Região.',
  },
  {
    id: 'beast-breaker',
    title: 'Destruidor de Feras',
    triggerMethod: 'monsters',
    bonusRule: 'Causa +1 Ferimento automático por Hunt e ganha +1 Carta na Mão Oculta ao abater Monstro.',
  },
  {
    id: 'chosen-of-olympus',
    title: 'Eleito do Olimpo',
    triggerMethod: 'king-of-kings',
    bonusRule: 'Seu Build Monument exige 1 ação usada a menos (mín. 2) e começa com +1 Priest no Monumento favorito.',
  },
  {
    id: 'undying-rival',
    title: 'O Imortal',
    triggerMethod: 'any',
    bonusRule: 'Começa o Ato com +1 Carta extra na Mão Oculta (máx. 5) e postura elevada em Duelos.',
  },
  {
    id: 'shadow-of-hubris',
    title: 'Sombra de Húbris',
    triggerMethod: 'any',
    bonusRule: 'Durante Alerta de Húbris, ganha +1 de Força em todas as Batalhas na Região Crítica.',
  },
];

/** Decretos do Olimpo por Ato (5 Atos Épicos — Saga Curta usa Atos 1, 3 e 5) */
export const AGON_CAMPAIGN_DECREES: readonly AgonActDecreeSpec[] = [
  {
    id: 'act-1-bronze-frontiers',
    actNumber: 1,
    title: 'Ato I · Fronteiras de Bronze',
    epigraph: 'Os antigos reinos ruíram; os primeiros Arcontes marcham para reclamar as pólis.',
    tableRule: 'Decreto: Todos os Heróis e Arcontes começam com +1 Hoplite adicional na Região inicial.',
    bonusDifficultyNote: 'Dificuldade base da Crônica.',
  },
  {
    id: 'act-2-shadow-of-temples',
    actNumber: 2,
    title: 'Ato II · Sombra dos Templos',
    epigraph: 'Os deuses exigem sacrifícios; os sacerdotes disputam o controle dos altares.',
    tableRule: 'Decreto: Regiões com Templo concedem +1 de Força defensiva. Construir Templo dá +1 Glória.',
    bonusDifficultyNote: 'Arcontes Nemesis aplicam seus Traits de Ascensão.',
  },
  {
    id: 'act-3-primordial-hunt',
    actNumber: 3,
    title: 'Ato III · A Caçada Primordial',
    epigraph: 'O sangue das guerras despertou bestas ancestrais nos confins de Hellas.',
    tableRule: 'Decreto: Inicie com +1 Monstro extra no mapa. O 1º Monstro abatido concede +1 Artefato extra.',
    bonusDifficultyNote: 'Húbris de Monstros fica ainda mais perigoso!',
  },
  {
    id: 'act-4-monument-siege',
    actNumber: 4,
    title: 'Ato IV · Cerco dos Monumentos',
    epigraph: 'Estátuas colossais erguem-se sobre o Egeu; quem dominar o bronze governará todos.',
    tableRule: 'Decreto: O 1º Build Monument de cada lado sobe o Monumento em +1 nível adicional.',
    bonusDifficultyNote: 'Corrida acelerada para King of Kings.',
  },
  {
    id: 'act-5-twilight-of-hellas',
    actNumber: 5,
    title: 'Ato Final · Crepúsculo de Hellas',
    epigraph: 'A guerra decisiva pelo Trono de Hellas. Nenhuma misericórdia será concedida.',
    tableRule: 'Decreto Final: Todos os Arcontes começam com +1 Carta na Mão Oculta e Pulso do Olimpo sempre ativo.',
    bonusDifficultyNote: 'Escalação automática de +1 degrau de dificuldade (até Olimpiano)!',
  },
];

const DIFFICULTY_LADDER: readonly AgonDifficulty[] = [
  'iniciado',
  'estrategos',
  'arconte',
  'olimpiano',
];

const SCAR_BY_METHOD: Record<
  AgonVictoryMethod,
  { readonly type: AgonScarType; readonly label: string }
> = {
  lands: { type: 'golden-bastion', label: 'Bastião Dourado (inicia Fortificada p/ vencedor)' },
  temples: { type: 'consecrated-shrine', label: 'Santuário Consagrado (inicia com Templo)' },
  monsters: { type: 'blood-lair', label: 'Covil de Sangue (inicia com Monstro ativo)' },
  'king-of-kings': { type: 'divine-pedestal', label: 'Pedestal Divino (Monumento +1 nível)' },
};

const SCAR_MONSTERS = ['medusa', 'minotaur', 'cerberus', 'hydra', 'chimera'] as const;

export function getDecreeForAct(length: 3 | 5, actNumber: number): AgonActDecreeSpec {
  const clamped = Math.max(1, Math.min(length, actNumber));
  if (length === 3) {
    const mapIdx = clamped === 1 ? 0 : clamped === 2 ? 2 : 4;
    return AGON_CAMPAIGN_DECREES[mapIdx]!;
  }
  return AGON_CAMPAIGN_DECREES[clamped - 1] ?? AGON_CAMPAIGN_DECREES[0]!;
}

function appendCampaignLog(log: readonly string[], entry: string): readonly string[] {
  return [entry, ...log].slice(0, 60);
}

function pickRandomRelicOptions(
  unlockedIds: readonly string[],
  rng: RngPort,
): readonly string[] {
  const pool = AGON_CAMPAIGN_RELICS.filter((r) => !unlockedIds.includes(r.id));
  const arr = [...pool];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = rng.nextInt(0, i);
    const a = arr[i];
    const b = arr[j];
    if (a && b) {
      arr[i] = b;
      arr[j] = a;
    }
  }
  return arr.slice(0, 3).map((r) => r.id);
}

function pickTraitForVictory(
  existingTraitIds: readonly string[],
  method: AgonVictoryMethod,
): string | null {
  const preferred = AGON_NEMESIS_TRAITS.find(
    (t) => t.triggerMethod === method && !existingTraitIds.includes(t.id),
  );
  if (preferred) return preferred.id;
  const fallback = AGON_NEMESIS_TRAITS.find((t) => !existingTraitIds.includes(t.id));
  return fallback?.id ?? null;
}

function buildInitialNemesisRoster(
  count: 2 | 3,
  playerHeroId: AgonCampaignSetupConfig['playerHeroId'],
  rng: RngPort,
): readonly AgonCampaignArchon[] {
  const rolled = generateRandomAgonRoster(count, rng, playerHeroId);
  return rolled.map((choice, idx) => ({
    id: `nemesis-${idx + 1}`,
    name: choice.name,
    heroId: choice.heroId,
    doctrineId: choice.doctrineId,
    victories: 0,
    defeats: 0,
    traitIds: [],
  }));
}

export function createInitialAgonCampaign(
  config: AgonCampaignSetupConfig,
  rng: RngPort,
): AgonCampaignState {
  const decree = getDecreeForAct(config.length, 1);
  const roster = buildInitialNemesisRoster(config.archonsPerAct, config.playerHeroId, rng);
  return {
    campaignId: config.campaignId ?? 'agon-chronicle-1',
    title:
      config.title?.trim() ||
      (config.length === 3 ? 'Crônicas de Hellas (3 Atos)' : 'Odisseia dos Arcontes (5 Atos)'),
    playerHeroId: config.playerHeroId,
    length: config.length,
    baseDifficulty: config.baseDifficulty,
    ruleset: config.ruleset,
    archonsPerAct: config.archonsPerAct,
    useAtlantisMap: config.useAtlantisMap,
    useTroyMap: config.useTroyMap,
    currentAct: 1,
    completed: false,
    activeDecreeId: decree.id,
    pendingRelicChoices: [],
    vengeanceTokens: 0,
    unlockedRelicIds: [],
    nemesisRoster: roster,
    mapScars: [],
    actHistory: [],
    activeActSessionLaunched: false,
    log: [
      `Crônica iniciada (${config.length} Atos · Herói: ${config.playerHeroId.toUpperCase()} · ${decree.title}).`,
    ],
  };
}

/** Calcula a dificuldade efetiva do Ato atual (sobe +1 degrau no Ato Final!) */
export function getEffectiveActDifficulty(state: AgonCampaignState): AgonDifficulty {
  const baseIdx = Math.max(0, DIFFICULTY_LADDER.indexOf(state.baseDifficulty));
  const isFinalAct = state.currentAct >= state.length;
  const targetIdx = isFinalAct ? Math.min(DIFFICULTY_LADDER.length - 1, baseIdx + 1) : baseIdx;
  return DIFFICULTY_LADDER[targetIdx] ?? state.baseDifficulty;
}

/** Constrói o setup exato da partida do AGÔN para o Ato atual da Crônica */
export function buildAgonSetupForCurrentAct(state: AgonCampaignState): AgonSetupConfig {
  return {
    sessionId: `${state.campaignId}-act-${state.currentAct}`,
    difficulty: getEffectiveActDifficulty(state),
    ruleset: state.ruleset,
    useAtlantisMap: state.useAtlantisMap,
    useTroyMap: state.useTroyMap,
    archons: state.nemesisRoster.map((archon) => {
      const topTrait = archon.traitIds[0]
        ? AGON_NEMESIS_TRAITS.find((t) => t.id === archon.traitIds[0])
        : null;
      const doc = AGON_DOCTRINES.find((d) => d.id === archon.doctrineId);
      const displayName = topTrait
        ? `${doc?.name ?? archon.name} [${topTrait.title}]`
        : archon.name;
      return {
        name: displayName,
        heroId: archon.heroId,
        doctrineId: archon.doctrineId,
      };
    }),
  };
}

/** Aplica automaticamente as Cicatrizes Permanentes herdadas no Mapa Real de uma nova partida do AGÔN */
export function applyCampaignScarsToAgonState(
  agonState: AgonState,
  campaign: AgonCampaignState,
): AgonState {
  if (campaign.mapScars.length === 0) return agonState;

  const nextRegions = { ...agonState.regions };
  const nextMonuments = { ...agonState.monuments };
  const maxLvl = agonState.ruleset === 'up-3.2' ? 3 : 5;
  const scarLogs: string[] = [];

  campaign.mapScars.forEach((scar, idx) => {
    const reg = nextRegions[scar.regionId];
    if (!reg) return;

    if (scar.type === 'golden-bastion') {
      nextRegions[scar.regionId] = {
        ...reg,
        ownerPlayerId: scar.ownerTag === 'player' ? 'human-player' : agonState.archons[0]?.id ?? null,
        hoplites: Math.max(reg.hoplites, 2),
        fortified: true,
      };
      scarLogs.push(`Cicatriz (Ato ${scar.actNumber}): ${scar.regionId} inicia Fortificada (Bastião Dourado).`);
    } else if (scar.type === 'consecrated-shrine') {
      nextRegions[scar.regionId] = {
        ...reg,
        hasTemple: true,
      };
      scarLogs.push(`Cicatriz (Ato ${scar.actNumber}): ${scar.regionId} inicia com Templo Consagrado.`);
    } else if (scar.type === 'blood-lair') {
      nextRegions[scar.regionId] = {
        ...reg,
        monsterId: SCAR_MONSTERS[idx % SCAR_MONSTERS.length] ?? 'medusa',
      };
      scarLogs.push(`Cicatriz (Ato ${scar.actNumber}): ${scar.regionId} inicia com Monstro (Covil de Sangue).`);
    } else if (scar.type === 'divine-pedestal') {
      const targetMon =
        Object.values(nextMonuments).find((m) => m.regionId === scar.regionId) ??
        Object.values(nextMonuments)[idx % Object.values(nextMonuments).length];
      if (targetMon) {
        const nextLvl = Math.min(maxLvl - 1, targetMon.level + 1);
        nextMonuments[targetMon.id] = {
          ...targetMon,
          level: nextLvl,
        };
        scarLogs.push(`Cicatriz (Ato ${scar.actNumber}): Monumento ${targetMon.id.toUpperCase()} inicia no nível ${nextLvl}.`);
      }
    }
  });

  const synced = syncBoardMetricsToAgonState({
    ...agonState,
    regions: nextRegions,
    monuments: nextMonuments,
    eventLog: [...scarLogs, ...agonState.eventLog].slice(0, 80),
  });

  return synced;
}

export function reduceAgonCampaign(
  state: AgonCampaignState,
  action: AgonCampaignAction,
  rng: RngPort,
): AgonCampaignState {
  switch (action.type) {
    case 'MARK_ACT_LAUNCHED':
      return {
        ...state,
        activeActSessionLaunched: true,
        log: appendCampaignLog(
          state.log,
          `Ato ${state.currentAct}/${state.length} lançado no motor tático do AGÔN.`,
        ),
      };

    case 'REROLL_NEXT_ACT_ROSTER': {
      // Mantém Arcontes Nemesis (com vitórias > 0) e sorteia novos desafiantes para os demais slots!
      const ascendants = state.nemesisRoster.filter((a) => a.victories > 0);
      const needed = Math.max(0, state.archonsPerAct - ascendants.length);
      if (needed === 0) return state;

      const rolled = generateRandomAgonRoster(
        Math.min(4, state.archonsPerAct) as 1 | 2 | 3 | 4,
        rng,
        state.playerHeroId,
      );
      const usedHeroes = new Set([state.playerHeroId, ...ascendants.map((a) => a.heroId)]);
      const usedDocs = new Set(ascendants.map((a) => a.doctrineId));

      const newcomers: AgonCampaignArchon[] = [];
      for (const cand of rolled) {
        if (newcomers.length >= needed) break;
        if (usedHeroes.has(cand.heroId) || usedDocs.has(cand.doctrineId)) continue;
        usedHeroes.add(cand.heroId);
        usedDocs.add(cand.doctrineId);
        newcomers.push({
          id: `nemesis-act${state.currentAct}-${newcomers.length + 1}`,
          name: cand.name,
          heroId: cand.heroId,
          doctrineId: cand.doctrineId,
          victories: 0,
          defeats: 0,
          traitIds: [],
        });
      }

      const combined = [...ascendants, ...newcomers].slice(0, state.archonsPerAct);
      return {
        ...state,
        nemesisRoster: combined.length > 0 ? combined : state.nemesisRoster,
        log: appendCampaignLog(
          state.log,
          `Novos Arcontes desafiantes convocados para o Ato ${state.currentAct} (${ascendants.length} Nemesis preservado(s)).`,
        ),
      };
    }

    case 'RECORD_ACT_RESULT': {
      if (state.completed) return state;
      const decree = getDecreeForAct(state.length, state.currentAct);
      const scarMeta = SCAR_BY_METHOD[action.victoryMethod];
      const winningArchon =
        action.winner === 'archon'
          ? state.nemesisRoster.find((a) => a.id === action.winningArchonId) ??
            state.nemesisRoster[0] ??
            null
          : null;

      const scar: AgonMapScar = {
        id: `scar-act-${state.currentAct}`,
        actNumber: state.currentAct,
        regionId: action.scarRegionId || 'attica',
        type: scarMeta.type,
        ownerTag: action.winner,
        ownerName: action.winner === 'player' ? 'Você (Herói)' : (winningArchon?.name ?? 'Arconte'),
        summary: `${scarMeta.label} — marcado por ${
          action.winner === 'player' ? 'Você' : (winningArchon?.name ?? 'Arconte')
        } no Ato ${state.currentAct}.`,
      };

      // Atualiza Nemesis Roster: quem venceu o Ato Ascende com Trait permanente; derrotados acumulam derrota
      let nextRoster: AgonCampaignArchon[] = state.nemesisRoster.map((a) => {
        if (action.winner === 'archon' && winningArchon && a.id === winningArchon.id) {
          const newTrait = pickTraitForVictory(a.traitIds, action.victoryMethod);
          return {
            ...a,
            victories: a.victories + 1,
            traitIds: newTrait ? [...a.traitIds, newTrait] : a.traitIds,
          };
        }
        return {
          ...a,
          defeats: a.defeats + 1,
        };
      });

      // Se o jogador venceu e ainda há próximo Ato, substitui 1 Arconte sem vitórias por um novo desafiante das 10 Doutrinas!
      const isLastAct = state.currentAct >= state.length;
      if (!isLastAct && action.winner === 'player') {
        const replaceIdx = nextRoster.findIndex((a) => a.victories === 0);
        if (replaceIdx >= 0) {
          const pool = generateRandomAgonRoster(4, rng, state.playerHeroId);
          const usedHeroes = new Set([state.playerHeroId, ...nextRoster.map((a) => a.heroId)]);
          const usedDocs = new Set(nextRoster.map((a) => a.doctrineId));
          const fresh = pool.find((c) => !usedHeroes.has(c.heroId) && !usedDocs.has(c.doctrineId));
          if (fresh) {
            nextRoster = nextRoster.map((a, idx) =>
              idx === replaceIdx
                ? {
                    id: `nemesis-act${state.currentAct + 1}-${idx + 1}`,
                    name: fresh.name,
                    heroId: fresh.heroId,
                    doctrineId: fresh.doctrineId,
                    victories: 0,
                    defeats: 0,
                    traitIds: [],
                  }
                : a,
            );
          }
        }
      }

      const record: AgonActRecord = {
        actNumber: state.currentAct,
        actTitle: decree.title,
        decreeId: decree.id,
        winner: action.winner,
        winningArchonId: winningArchon?.id ?? null,
        winningArchonName: winningArchon?.name ?? null,
        victoryMethod: action.victoryMethod,
        roundsPlayed: Math.max(1, action.roundsPlayed),
        relicChosenId: null,
        scarRegionId: scar.regionId,
        scarType: scar.type,
      };

      const pendingRelics =
        action.winner === 'player' && !isLastAct
          ? pickRandomRelicOptions(state.unlockedRelicIds, rng)
          : [];

      const nextAct = isLastAct ? state.length : state.currentAct + 1;
      const nextDecree = getDecreeForAct(state.length, nextAct);

      return {
        ...state,
        currentAct: nextAct,
        completed: isLastAct,
        activeDecreeId: nextDecree.id,
        pendingRelicChoices: pendingRelics,
        vengeanceTokens:
          action.winner === 'archon' && !isLastAct
            ? state.vengeanceTokens + 1
            : Math.max(0, state.vengeanceTokens - 1),
        nemesisRoster: nextRoster,
        mapScars: [...state.mapScars, scar],
        actHistory: [...state.actHistory, record],
        activeActSessionLaunched: false,
        log: appendCampaignLog(
          state.log,
          action.winner === 'player'
            ? `★ Ato ${state.currentAct} VENCIDO por Você (${action.victoryMethod.toUpperCase()}) em ${record.roundsPlayed} rodadas! Cicatriz em ${scar.regionId}.`
            : `⚔ Ato ${state.currentAct} vencido por ${winningArchon?.name ?? 'Arconte'} (${action.victoryMethod.toUpperCase()}) → Arconte ASCENDEU com Trait Nemesis! (+1 Voto de Vingança).`,
        ),
      };
    }

    case 'CLAIM_RELIC': {
      if (!state.pendingRelicChoices.includes(action.relicId)) return state;
      const relic = AGON_CAMPAIGN_RELICS.find((r) => r.id === action.relicId);
      const updatedHistory = state.actHistory.map((rec, idx) =>
        idx === state.actHistory.length - 1 ? { ...rec, relicChosenId: action.relicId } : rec,
      );
      return {
        ...state,
        pendingRelicChoices: [],
        unlockedRelicIds: [...state.unlockedRelicIds, action.relicId],
        actHistory: updatedHistory,
        log: appendCampaignLog(
          state.log,
          `Relíquia Helênica reivindicada: ${relic?.name ?? action.relicId} (${relic?.godOrigin ?? ''}).`,
        ),
      };
    }
  }
}

export function evaluateAgonCampaignScore(state: AgonCampaignState): AgonCampaignSummaryScore {
  const playerWins = state.actHistory.filter((r) => r.winner === 'player').length;
  const archonWins = state.actHistory.filter((r) => r.winner === 'archon').length;
  const distinctVictoryMethods = new Set(
    state.actHistory.filter((r) => r.winner === 'player').map((r) => r.victoryMethod),
  ).size;

  const diffBonus: Record<AgonDifficulty, number> = {
    iniciado: 0,
    estrategos: 15,
    arconte: 30,
    olimpiano: 50,
  };

  const totalGlory = Math.max(
    0,
    playerWins * 30 +
      state.unlockedRelicIds.length * 10 +
      distinctVictoryMethods * 15 +
      diffBonus[state.baseDifficulty] -
      archonWins * 10,
  );

  const winRatio = state.actHistory.length > 0 ? playerWins / state.actHistory.length : 0;

  let title = 'Sobrevivente do Caos';
  let verdict = 'Os Arcontes dominaram Hellas nesta era — mas a lenda do seu Herói sobrevive.';

  if (winRatio === 1 && state.actHistory.length >= state.length) {
    title = 'Lorde Supremo de Hellas (Invicto!)';
    verdict = 'Vitória absoluta em todos os Atos da Crônica. O Olimpo curva-se diante do seu estandarte!';
  } else if (winRatio >= 0.6) {
    title = 'Estratego Imortal';
    verdict = 'Você prevaleceu na maioria dos Atos e forjou um império duradouro sobre o Egeu.';
  } else if (winRatio >= 0.4) {
    title = 'Campeão do Egeu';
    verdict = 'Uma guerra equilibrada e sangrenta — Hellas permanece dividida sob sua bandeira.';
  }

  return {
    totalGlory,
    playerWins,
    archonWins,
    distinctVictoryMethods,
    title,
    verdict,
  };
}
