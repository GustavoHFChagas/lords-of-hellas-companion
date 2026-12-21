import type { LandId } from '../../../models/board';
import type { HeroId } from '../../../models/entities';
import type { MonumentBoardState, PlayerColor, RegionBoardState } from '../../../models/competitive';
import type { RngPort } from '../../../models/rng';
import type { RulesetId } from '../../../models/ruleset';
import type {
  AgonAction,
  AgonArchonState,
  AgonClashResult,
  AgonDifficulty,
  AgonDoctrineId,
  AgonDoctrineSpec,
  AgonDuelDecisionInput,
  AgonDuelDecisionResult,
  AgonHeroSignature,
  AgonHubrisEvaluation,
  AgonMapHighlight,
  AgonOracleCard,
  AgonPosture,
  AgonRulesChapter,
  AgonSpecialAction,
  AgonState,
} from '../../../models/agon';
import type {
  SoloDirectiveStep,
  SoloMapOverlay,
  SoloModePlugin,
  SoloOutcome,
} from '../../../models/soloPlugin';
import { COMBAT_CARD_CATALOG } from '../../data/combatCards';
import { getActiveRegionsForMatch, LAND_META } from '../../data/boardGraph';

const CARD_BY_ID = new Map(COMBAT_CARD_CATALOG.map((c) => [c.id, c]));

/** Catálogo Completo das 18 Cartas do Oráculo de Guerra — AGÔN v0.1 */
export const AGON_ORACLE_DECK: readonly AgonOracleCard[] = [
  { number: 1, name: 'Falange Implacável', seal: 'ares', movement: 'OFENSIVA', posture: 'Fúria', olympusPulse: '—' },
  { number: 2, name: 'Avanço de Bronze', seal: 'ares', movement: 'OFENSIVA', posture: 'Disciplinado', olympusPulse: 'Fortificar Grátis (1 Hoplite em Cidade controlada)' },
  { number: 3, name: 'Cerco de Esparta', seal: 'ares', movement: 'EXPANSÃO', posture: 'Fúria', olympusPulse: '+1 Carta de Combate (se mão < 2)' },
  { number: 4, name: 'Lança Relâmpago', seal: 'ares', movement: 'OPORTUNISMO', posture: 'Blefe', olympusPulse: '—' },
  { number: 5, name: 'Hegemonia Helênica', seal: 'dominion', movement: 'EXPANSÃO', posture: 'Disciplinado', olympusPulse: '—' },
  { number: 6, name: 'Muralhas de Aço', seal: 'dominion', movement: 'CONSOLIDAÇÃO', posture: 'Cauteloso', olympusPulse: 'Fortificar Grátis (1 Hoplite em Cidade controlada)' },
  { number: 7, name: 'Marcha das Pólis', seal: 'dominion', movement: 'EXPANSÃO', posture: 'Disciplinado', olympusPulse: '+1 Carta de Combate (se mão < 2)' },
  { number: 8, name: 'Guarnição Real', seal: 'dominion', movement: 'CONSOLIDAÇÃO', posture: 'Cauteloso', olympusPulse: '—' },
  { number: 9, name: 'Sangue de Herói', seal: 'glory', movement: 'OPORTUNISMO', posture: 'Fúria', olympusPulse: '—' },
  { number: 10, name: 'Caminho das Lendas', seal: 'glory', movement: 'OPORTUNISMO', posture: 'Disciplinado', olympusPulse: '+1 Carta de Combate (se mão < 2)' },
  { number: 11, name: 'Sombra da Besta', seal: 'glory', movement: 'OFENSIVA', posture: 'Blefe', olympusPulse: 'Fúria Monstruosa (Monstro adjacente ao jogador faz Stomp/Move)' },
  { number: 12, name: 'Oráculo Sagrado', seal: 'faith', movement: 'CONSOLIDAÇÃO', posture: 'Cauteloso', olympusPulse: 'Fervor (se tiver Priest e Monumento cheio, troca por +1 Atributo)' },
  { number: 13, name: 'Procissão dos Templos', seal: 'faith', movement: 'EXPANSÃO', posture: 'Disciplinado', olympusPulse: '—' },
  { number: 14, name: 'Bênção do Santuário', seal: 'faith', movement: 'CONSOLIDAÇÃO', posture: 'Cauteloso', olympusPulse: '+1 Carta de Combate (se mão < 2)' },
  { number: 15, name: 'Engano de Odisseu', seal: 'guile', movement: 'OPORTUNISMO', posture: 'Blefe', olympusPulse: '+1 Carta de Combate (se mão < 2)' },
  { number: 16, name: 'Finta Tática', seal: 'guile', movement: 'OFENSIVA', posture: 'Blefe', olympusPulse: 'Fortificar Grátis (1 Hoplite em Cidade controlada)' },
  { number: 17, name: 'Desígnio dos Deuses', seal: 'olympus', movement: 'CONSOLIDAÇÃO', posture: 'Disciplinado', olympusPulse: 'Fervor (se tiver Priest e Monumento cheio, troca por +1 Atributo)' },
  { number: 18, name: 'Vontade do Olimpo', seal: 'olympus', movement: 'OFENSIVA', posture: 'Fúria', olympusPulse: 'Fúria Monstruosa (Monstro adjacente ao jogador faz Stomp/Move)' },
];

/** 6 Doutrinas (4 Base + 2 Expansões) — Mapa Exato dos 6 Selos de Comando */
export const AGON_DOCTRINES: readonly AgonDoctrineSpec[] = [
  {
    id: 'hegemon',
    name: 'O Hegemon',
    epithet: 'Espada de Atena',
    primaryGoal: '2 Lands completas',
    secondaryGoal: '5 Templos',
    monumentOrder: 'Athena (Leadership) > Hermes (Speed) > Zeus (Strength)',
    spatialTarget: 'Região que falta para completar a Land onde já controla mais Regiões (empate: Land menor, ex: Gray/Esparta).',
    buildMonumentMinUsed: 3,
    sealMap: {
      ares: { primary: 'March', fallback: 'Recruit' },
      dominion: { primary: 'Recruit', fallback: 'March' },
      glory: { primary: 'Usurp', fallback: 'Hunt' },
      faith: { primary: 'Build Temple', fallback: 'Recruit' },
      guile: { primary: 'Prepare', fallback: 'Usurp' },
      olympus: { primary: 'Build Monument', fallback: 'March' },
    },
  },
  {
    id: 'cacador',
    name: 'O Caçador',
    epithet: 'Raio de Zeus',
    primaryGoal: '3 Monstros abatidos',
    secondaryGoal: '2 Lands',
    monumentOrder: 'Zeus (Strength) > Hermes (Speed) > Athena (Leadership)',
    spatialTarget: 'Herói busca Monstro com menos ferimentos restantes; Hoplites buscam Cidades/Santuários ou Glory.',
    buildMonumentMinUsed: 3,
    sealMap: {
      ares: { primary: 'Hunt', fallback: 'Prepare' },
      dominion: { primary: 'Prepare', fallback: 'March' },
      glory: { primary: 'Hunt', fallback: 'Usurp' },
      faith: { primary: 'Build Temple', fallback: 'Hunt' },
      guile: { primary: 'Usurp', fallback: 'Prepare' },
      olympus: { primary: 'Build Monument', fallback: 'Hunt' },
    },
  },
  {
    id: 'hierofante',
    name: 'O Hierofante',
    epithet: 'Chama dos Templos',
    primaryGoal: '5 Templos',
    secondaryGoal: 'King of Kings',
    monumentOrder: 'Hermes (Speed) > Athena (Leadership) > Zeus (Strength)',
    spatialTarget: 'Região com Templo fora do controle → senão, Região com Shrine (priorizando Oráculo de Delfos / Phocis).',
    buildMonumentMinUsed: 3,
    sealMap: {
      ares: { primary: 'March', fallback: 'Build Temple' },
      dominion: { primary: 'Build Temple', fallback: 'Recruit' },
      glory: { primary: 'Usurp', fallback: 'Prepare' },
      faith: { primary: 'Build Temple', fallback: 'Usurp' },
      guile: { primary: 'Recruit', fallback: 'Prepare' },
      olympus: { primary: 'Build Monument', fallback: 'Build Temple' },
    },
  },
  {
    id: 'arquiteto',
    name: 'O Arquiteto',
    epithet: 'Coroa do Olimpo',
    primaryGoal: 'King of Kings (3 turnos)',
    secondaryGoal: '5 Templos',
    monumentOrder: 'Monumento MAIS ALTO (empate: Athena > Zeus > Hermes)',
    spatialTarget: 'Região do Monumento mais alto → senão, Templos (gerar Priests) e Cidades vizinhas ao Monumento.',
    buildMonumentMinUsed: 2,
    sealMap: {
      ares: { primary: 'March', fallback: 'Recruit' },
      dominion: { primary: 'Recruit', fallback: 'Build Temple' },
      glory: { primary: 'Prepare', fallback: 'Hunt' },
      faith: { primary: 'Build Temple', fallback: 'Build Monument' },
      guile: { primary: 'Build Monument', fallback: 'Usurp' },
      olympus: { primary: 'Build Monument', fallback: 'Recruit' },
    },
  },
  {
    id: 'talassocrata',
    name: 'O Talassocrata',
    epithet: 'Tridente de Poseidon / Atlas',
    primaryGoal: 'Atlas Overload / 2 Lands Costeiras',
    secondaryGoal: '5 Templos',
    monumentOrder: 'Poseidon/Atlas > Hermes > Athena',
    spatialTarget: 'Portos padronizados e envio de Hoplites a Atlas para ataques anfíbios.',
    buildMonumentMinUsed: 3,
    sealMap: {
      ares: { primary: 'March', fallback: 'Recruit' },
      dominion: { primary: 'Recruit', fallback: 'March' },
      glory: { primary: 'Usurp', fallback: 'Prepare' },
      faith: { primary: 'Build Temple', fallback: 'Recruit' },
      guile: { primary: 'Prepare', fallback: 'March' },
      olympus: { primary: 'Build Monument', fallback: 'Recruit' },
    },
  },
  {
    id: 'forjador',
    name: 'O Forjador Sombrio',
    epithet: 'Portões de Hades / Hefesto',
    primaryGoal: '2 Lands + Controle do Submundo / Relíquias',
    secondaryGoal: '3 Monstros',
    monumentOrder: 'Hades/Hephaestus > Zeus > Athena',
    spatialTarget: 'Portões de Hades abertos (Resurrection/Awakening) e coleta de Orichalkum.',
    buildMonumentMinUsed: 3,
    sealMap: {
      ares: { primary: 'March', fallback: 'Hunt' },
      dominion: { primary: 'Prepare', fallback: 'Recruit' },
      glory: { primary: 'Hunt', fallback: 'Usurp' },
      faith: { primary: 'Build Temple', fallback: 'Prepare' },
      guile: { primary: 'Usurp', fallback: 'March' },
      olympus: { primary: 'Build Monument', fallback: 'Prepare' },
    },
  },
  {
    id: 'espartano',
    name: 'O Espartano',
    epithet: 'Escudo de Lacônia',
    primaryGoal: 'Guerra de Atrito → 2 Lands',
    secondaryGoal: '3 Monstros',
    monumentOrder: 'Athena (Leadership) > Zeus (Strength) > Hermes (Speed)',
    spatialTarget: 'Fronteira inimiga mais forte e Esparta/Cidades — força batalhas sangrentas e fortifica constantemente.',
    buildMonumentMinUsed: 3,
    sealMap: {
      ares: { primary: 'March', fallback: 'Recruit' },
      dominion: { primary: 'March', fallback: 'Prepare' },
      glory: { primary: 'Hunt', fallback: 'Usurp' },
      faith: { primary: 'Recruit', fallback: 'Build Temple' },
      guile: { primary: 'March', fallback: 'Prepare' },
      olympus: { primary: 'Build Monument', fallback: 'March' },
    },
  },
  {
    id: 'oraculo',
    name: 'O Oráculo',
    epithet: 'Visão de Delfos',
    primaryGoal: '5 Templos & Domínio por Bênçãos',
    secondaryGoal: 'King of Kings',
    monumentOrder: 'Hermes (Speed) > Zeus (Strength) > Athena (Leadership)',
    spatialTarget: 'Oráculo de Delfos (Phocis), Quests de Artefatos e Shrines desprotegidos via Usurp cirúrgico.',
    buildMonumentMinUsed: 3,
    sealMap: {
      ares: { primary: 'Usurp', fallback: 'Prepare' },
      dominion: { primary: 'Build Temple', fallback: 'Usurp' },
      glory: { primary: 'Prepare', fallback: 'Usurp' },
      faith: { primary: 'Build Temple', fallback: 'Prepare' },
      guile: { primary: 'Usurp', fallback: 'Build Temple' },
      olympus: { primary: 'Build Monument', fallback: 'Build Temple' },
    },
  },
  {
    id: 'tirano',
    name: 'O Tirano',
    epithet: 'Lança de Tróia',
    primaryGoal: 'Golpe de King of Kings / Usurpação',
    secondaryGoal: '2 Lands',
    monumentOrder: 'Monumento MAIS ALTO (empate: Zeus > Athena > Hermes)',
    spatialTarget: 'Acumula cartas via Prepare, rouba Regiões enfraquecidas com Usurp e acelera Build Monument (só 2 ações!).',
    buildMonumentMinUsed: 2,
    sealMap: {
      ares: { primary: 'Usurp', fallback: 'March' },
      dominion: { primary: 'Prepare', fallback: 'Recruit' },
      glory: { primary: 'Usurp', fallback: 'Prepare' },
      faith: { primary: 'Build Monument', fallback: 'Build Temple' },
      guile: { primary: 'Usurp', fallback: 'Build Monument' },
      olympus: { primary: 'Build Monument', fallback: 'Usurp' },
    },
  },
  {
    id: 'mirmidao',
    name: 'O Mirmidão',
    epithet: 'Vingança de Aquiles',
    primaryGoal: '3 Monstros + Invasão Relâmpago (2 Lands)',
    secondaryGoal: 'King of Kings',
    monumentOrder: 'Zeus (Strength) > Athena (Leadership) > Hermes (Speed)',
    spatialTarget: 'Caça Monstros feridos para conquistar Glory Tokens e imediatamente usurpar/marchar na mesma Land.',
    buildMonumentMinUsed: 3,
    sealMap: {
      ares: { primary: 'Hunt', fallback: 'March' },
      dominion: { primary: 'March', fallback: 'Hunt' },
      glory: { primary: 'Usurp', fallback: 'Hunt' },
      faith: { primary: 'Prepare', fallback: 'Build Temple' },
      guile: { primary: 'Hunt', fallback: 'Usurp' },
      olympus: { primary: 'Build Monument', fallback: 'Hunt' },
    },
  },
];

/** Assinaturas de 1 linha preservadas para os 9 Heróis */
export const AGON_HERO_SIGNATURES: readonly AgonHeroSignature[] = [
  { heroId: 'leonidas', heroName: 'Leonidas', naturalDoctrine: 'hegemon', startingBonus: '2 Combat Cards', aiSignatureRule: 'Em toda Batalha, cada Carta de Combate ganha +1 Força por CADA Casualty Symbol nela (nunca evita baixas se tiver Hoplites!).' },
  { heroId: 'achilles', heroName: 'Achilles', naturalDoctrine: 'hegemon', startingBonus: 'Speed 2', aiSignatureRule: 'Acompanha sempre o maior exército em ataque/defesa e soma min(Speed, Strength) à Força naquela Batalha.' },
  { heroId: 'heracles', heroName: 'Heracles', naturalDoctrine: 'cacador', startingBonus: 'Strength 2', aiSignatureRule: 'Troca Glory Token sobressalente por 1 Neutral Artifact no início do turno.' },
  { heroId: 'perseus', heroName: 'Perseus', naturalDoctrine: 'cacador', startingBonus: '1 Glory Token', aiSignatureRule: 'Sempre que executa Prepare, teleporta instantaneamente para a Região Alvo do Herói (Monstro/Húbris/Usurp)!' },
  { heroId: 'helena', heroName: 'Helena', naturalDoctrine: 'hierofante', startingBonus: '1 Neutral Artifact', aiSignatureRule: 'Guarda a Região mais valiosa controlada (Monumento > Templo > Cidade); inimigos não entram lá sem Herói!' },
  { heroId: 'cleito', heroName: 'Cleito', naturalDoctrine: 'hierofante', startingBonus: '1 Priest', aiSignatureRule: 'Com 2+ Injuries no início da Fase de Movimento, cura 1 Injury em vez de mover o Herói.' },
  { heroId: 'odysseus', heroName: 'Odysseus', naturalDoctrine: 'hegemon', startingBonus: 'Herói separado', aiSignatureRule: 'Reduz em -1 a População Neutra de Cidades/Esparta onde o Herói estiver (inclusive em Usurp).' },
  { heroId: 'cassandra', heroName: 'Cassandra', naturalDoctrine: 'arquiteto', startingBonus: 'Controle inicial', aiSignatureRule: 'No Blessing Draft, olha 1 carta extra e escolhe a de maior afinidade com sua Doutrina.' },
  { heroId: 'hector', heroName: 'Hector', naturalDoctrine: 'arquiteto', startingBonus: 'Leadership 2', aiSignatureRule: 'Prioriza Fortificar 1 Hoplite em Cidades/Esparta/Troy (+1 Força extra = +2 Cidade / +3 Esparta!).' },
];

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

function drawRandomCombatCards(count: number, rng: RngPort): string[] {
  const ids: string[] = [];
  for (let i = 0; i < count; i += 1) {
    const idx = rng.nextInt(0, COMBAT_CARD_CATALOG.length - 1);
    const c = COMBAT_CARD_CATALOG[idx];
    if (c) ids.push(c.id);
  }
  return ids;
}

function appendLog(log: readonly string[], entry: string): readonly string[] {
  return [entry, ...log].slice(0, 80);
}

/** Motor de Decisão de Duelo Carta-a-Carta (Mão Oculta Real + Postura + Baixas Reais + Leonidas) */
export function decideArchonDuelCard(input: AgonDuelDecisionInput): AgonDuelDecisionResult {
  if (
    input.remainingHandCardIds.length === 0 ||
    input.cardsPlayedSoFar >= input.maxCardsAllowed
  ) {
    return {
      decision: 'pass',
      cardId: null,
      cardName: null,
      addedStrength: 0,
      addedCasualties: 0,
      leonidasBonus: 0,
      reason: 'Sem cartas restantes ou limite de cartas na Batalha atingido.',
    };
  }

  const diff = input.archonCurrentStrength - input.playerCurrentStrength;
  const isWinningNow = input.archonIsDefender ? diff >= 0 : diff > 0;

  if (input.playerHasPassed && isWinningNow) {
    return {
      decision: 'pass',
      cardId: null,
      cardName: null,
      addedStrength: 0,
      addedCasualties: 0,
      leonidasBonus: 0,
      reason: 'Jogador já passou e o Arconte já lidera a Batalha.',
    };
  }

  const tenacityBonus = input.difficulty === 'arconte' || input.difficulty === 'olimpiano' ? 1 : 0;
  const postureMargin: Record<AgonPosture, number> = {
    Cauteloso: 1 + tenacityBonus,
    Disciplinado: 2 + tenacityBonus,
    Fúria: 3 + tenacityBonus,
    Blefe: 2,
  };

  if (input.posture === 'Blefe' && input.cardsPlayedSoFar >= 2) {
    return {
      decision: 'pass',
      cardId: null,
      cardName: null,
      addedStrength: 0,
      addedCasualties: 0,
      leonidasBonus: 0,
      reason: 'Postura BLEFE: limite de 2 cartas atingido — o Arconte passa!',
    };
  }

  if (!input.playerHasPassed && diff >= postureMargin[input.posture]) {
    return {
      decision: 'pass',
      cardId: null,
      cardName: null,
      addedStrength: 0,
      addedCasualties: 0,
      leonidasBonus: 0,
      reason: `Margem da Postura ${input.posture} (+${postureMargin[input.posture]}) já alcançada.`,
    };
  }

  const deficit = Math.max(0, -diff);
  const maxPerCard =
    input.posture === 'Cauteloso' ? 2 : input.posture === 'Disciplinado' ? 3 : 4;
  if (deficit > input.remainingHandCardIds.length * maxPerCard && input.posture !== 'Fúria') {
    return {
      decision: 'pass',
      cardId: null,
      cardName: null,
      addedStrength: 0,
      addedCasualties: 0,
      leonidasBonus: 0,
      reason: `Anti-suicídio (${input.posture}): déficit de ${deficit} impossível de reverter.`,
    };
  }

  // Checa a carta do topo da Mão Oculta (respeitando estritamente o limite de baixas <= Hoplites!)
  const topCardId = input.remainingHandCardIds[0];
  const card = topCardId ? CARD_BY_ID.get(topCardId) : undefined;
  if (!card) {
    return {
      decision: 'pass',
      cardId: null,
      cardName: null,
      addedStrength: 0,
      addedCasualties: 0,
      leonidasBonus: 0,
      reason: 'Carta não encontrada.',
    };
  }

  if (input.casualtiesPlayedSoFar + card.casualties > input.archonHoplites) {
    return {
      decision: 'pass',
      cardId: null,
      cardName: null,
      addedStrength: 0,
      addedCasualties: 0,
      leonidasBonus: 0,
      reason: `Carta do topo (${card.name}, ${card.casualties}☠) excederia os ${input.archonHoplites} Hoplites → devolve ao fundo e PASSA!`,
    };
  }

  const leonidasBonus = input.archonHeroId === 'leonidas' ? card.casualties : 0;
  return {
    decision: 'play',
    cardId: card.id,
    cardName: card.name,
    addedStrength: card.strength + leonidasBonus,
    addedCasualties: card.casualties,
    leonidasBonus,
    reason:
      leonidasBonus > 0
        ? `Postura ${input.posture} joga ${card.name} (+${card.strength} base +${leonidasBonus} Leonidas, ${card.casualties}☠)!`
        : `Postura ${input.posture} joga ${card.name} (+${card.strength} Força, ${card.casualties}☠).`,
  };
}

/** Choque de Arcontes (10 segundos) — Arconte vs Arconte com 1 carta real de cada mão! */
export function resolveArchonClash(
  attacker: AgonArchonState,
  defender: AgonArchonState,
  attackerHoplites: number,
  defenderHoplites: number,
  defenderFortBonus: 0 | 1 | 2,
): AgonClashResult {
  const evalOne = (archon: AgonArchonState, hoplites: number) => {
    const cid = archon.handCardIds[0];
    const card = cid ? CARD_BY_ID.get(cid) : undefined;
    if (!card) return { str: 0, cas: 0, label: 'sem carta' };
    if (card.casualties > hoplites) {
      return { str: 1, cas: 0, label: `${card.name} (excedeu baixas → +1)` };
    }
    const leo = archon.heroId === 'leonidas' ? card.casualties : 0;
    return {
      str: card.strength + leo,
      cas: card.casualties,
      label: `${card.name} (+${card.strength + leo}${leo > 0 ? ' Leo' : ''}, ${card.casualties}☠)`,
    };
  };

  const aCard = evalOne(attacker, attackerHoplites);
  const dCard = evalOne(defender, defenderHoplites);
  const attackerTotal = attackerHoplites + aCard.str;
  const defenderTotal = defenderHoplites + defenderFortBonus + dCard.str;
  const attackerWins = attackerTotal > defenderTotal;

  const bothPlayed = attacker.handCardIds.length > 0 && defender.handCardIds.length > 0;
  const aBaseCas = bothPlayed ? Math.max(1, aCard.cas) : aCard.cas;
  const dBaseCas = bothPlayed ? Math.max(1, dCard.cas) : dCard.cas;

  const attackerLosses = Math.min(attackerHoplites, aBaseCas + (attackerWins ? 0 : 1));
  const defenderLosses = Math.min(defenderHoplites, dBaseCas + (attackerWins ? 1 : 0));
  const winnerName = attackerWins ? attacker.name : defender.name;

  return {
    attackerName: attacker.name,
    defenderName: defender.name,
    attackerTotal,
    defenderTotal,
    attackerLosses,
    defenderLosses,
    winnerName,
    summary: `Choque de Arcontes: ${attacker.name} [${attackerTotal}: ${aCard.label}] vs ${defender.name} [${defenderTotal}: ${dCard.label}] → Vitória de ${winnerName}! Baixas: ${attacker.name} -${attackerLosses}H, ${defender.name} -${defenderLosses}H.`,
  };
}

/** Guia Completo de Regras de AGÔN: A Guerra dos Arcontes (v0.1) — Embutido no App */
export const AGON_RULES_CHAPTERS: readonly AgonRulesChapter[] = [
  {
    id: 'agon-r-overview',
    number: '01',
    title: 'Visão Geral & Qual Mapa Usar',
    summary:
      'AGÔN usa o TABULEIRO COMPETITIVO PADRÃO de Lords of Hellas (o mesmo do multiplayer, 19 a 26 Regiões)!',
    bullets: [
      'Padrão recomendado (3 Facções): Você + 2 Arcontes no mapa Base (19 Regiões, 6 Templos; no Base puro a Land Azul não conta p/ 2 Lands, mas no UP 3.2 conta).',
      'Grande Guerra (4 Facções): Você + 3 Arcontes no mapa Base (8 Templos, todas as Lands contam). Com Atlantis/Troy ativos, use até 26 Regiões!',
      'Todas as 4 condições de vitória oficiais estão 100% vivas: 2 Lands, 5 Templos, 3 Monstros e King of Kings (3 turnos reais após ativar o 1º Monumento)!',
      'Acompanhe o mapa físico usando a aba "Mapa Real" aqui dentro de AGÔN: toque nas Regiões para marcar Controlador (Você ou cada Arconte), Hoplites, Templos, Monstros e Monumentos.',
    ],
  },
  {
    id: 'agon-r-setup',
    number: '02',
    title: 'Setup & 4 Níveis de Dificuldade',
    summary: 'Prepare o tabuleiro multiplayer normalmente e monte 1 tabuleiro de Herói + Exército para cada Arconte.',
    bullets: [
      'Cada Arconte recebe 1 Doutrina distinta, 1 Herói, 6 Used Action Tokens, 15 Hoplites, 4 Priests, 15 Control Tokens e 1 Carta de Combate virada para baixo (Mão Oculta real — Leonidas começa com 2!).',
      'Posicionamento: os Arcontes posicionam primeiro (Herói + 2 Hoplites em uma Land vazia, na Cidade de menor População — Pop 2 já ganha Control Token!), depois você escolhe sua base e joga o 1º turno.',
      'Dificuldades — Iniciado: ignora Pulso do Olimpo (~75% vitórias). Estrategos (Padrão): regras completas (~50%). Arconte: +1 Carta e +1 Hoplite inicial + tenacidade em batalha/caça (~35%). Olimpiano: tudo anterior + 1 Priest inicial e +1 Carta a todos Arcontes no Build Monument (~20%).',
    ],
  },
  {
    id: 'agon-r-turn',
    number: '03',
    title: 'Ciclo de Turno do Arconte (4 Fases)',
    summary: 'Na vez de cada Arconte, toque em "Virar Oráculo de Guerra" — a carta comanda as 4 fases em ~30 segundos:',
    bullets: [
      'FASE 1 — Artefatos, Assinatura & Oração (Prayer): ativa Artefatos aplicáveis e o Pulso do Olimpo (dif. Estrategos+). Se tiver Priest, envia 1 ao 1º Monumento livre na Ordem da Doutrina e resolve o poder (Athena recruta; Zeus compra p/ Mão Oculta; Hermes move exército).',
      'FASE 2 — Alerta de Húbris: se alguém estiver a 1 passo de vencer (King of Kings ativo, 4 Templos, 2ª Land a 1 Região, ou 2 Monstros c/ monstro ferido), ative o Alerta de Húbris! Os Arcontes redirecionam Herói e Hoplites para contestar a Região Crítica.',
      'FASE 3 — Movimento (Herói & Hoplites): Herói avança Quest ou vai ao Alvo (Hunt/Usurp/Assinatura). Hoplites (até Leadership) seguem a ordem A→B→C: (A) Captura Segura sem batalha (Hoplitas ≥ Pop) → (B) Ataque Viável (se OFENSIVA ou Húbris) → (C) Aproximação/Fortificação. Se tiver 0 Hoplites no mapa, recruta 2 no Herói.',
      'FASE 4 — Ação Especial: o app traduz automaticamente o Selo da carta pela Doutrina (Principal → Reserva → Build Monument quando atingir o mínimo de ações usadas: 2 p/ Arquiteto, 3 p/ demais).',
    ],
  },
  {
    id: 'agon-r-actions',
    number: '04',
    title: 'Como o Arconte Executa as 7 Ações Especiais',
    summary: 'Regras limpas e sem ambiguidade para resolver cada Special Action na mesa:',
    bullets: [
      'Recruit: recruta o máximo em todas as Cidades/Esparta controladas (no UP 3.2, até Speed Cidades). Se houver inimigo a ≤2 passos, 1 Hoplite já entra Fortificado.',
      'March: pega o maior exército móvel (≥2 Hoplites) a 1 passo do Alvo (deixando 1 atrás se for Templo/Monumento) e move/invade.',
      'Build Temple: constrói no Shrine controlado de maior prioridade (Phocis/Oráculo > The Factory > menor ameaça). No Blessing Draft, pega a 1ª Bênção que combine com sua Doutrina.',
      'Prepare: escolhe 2 opções na ordem: 1º Curar 1 Injury (se 2+ Injuries) → 2º Recrutar 1 Hoplite no Herói (se <6 no mapa) → 3º Comprar 1 Combat Card p/ Mão Oculta.',
      'Usurp: se puder usurpar a Região do Herói (Glory Token ou Strength ≥ Pop/Hoplitas no UP 3.2), toma controle e recruta 1 Hoplite.',
      'Hunt (Cartas Reais): compra Strength cartas (+1 em Arconte/Olimpiano), revela tudo e marca todos os ferimentos/combos possíveis. Se matou: 1 Injury só se Monstro tinha 6+ Wounds (0 se Heracles Str≥4). Se sobreviveu: 1 Injury (≥2 ferimentos) ou 2 Injuries (0–1 ferimento).',
      'Build Monument: constrói o Monumento da Ordem da Doutrina (Arquiteto sempre sobe o mais alto p/ acelerar King of Kings), reseta tokens e resolve Monster Phase + Event.',
    ],
  },
  {
    id: 'agon-r-combat',
    number: '05',
    title: 'Combate Real (Posturas + Baixas) & Choque de Arcontes',
    summary: 'Diferente de outros automas, em AGÔN as cartas, baixas reais e Leonidas brilham 100%!',
    bullets: [
      'Arconte vs Você (Duelo Tático): use o painel "Duelo Tático" na aba Arcontes! A Postura da última carta do Oráculo define quando ele joga ou passa (Cauteloso +1, Disciplinado +2, Fúria +3, Blefe máx. 2 cartas). Se a carta do topo exceder os Hoplites dele em caveiras, ele PASSA. Se for Leonidas, soma +1 Força por CADA Casualty Symbol!',
      'Baixas Reais: ambos sofrem baixas conforme os Casualty Symbols das cartas jogadas; perdedor perde +1 Hoplite extra e recua.',
      'Arconte vs Arconte (Choque de 10s): clique em "Resolver Choque" — cada Arconte vira 1 carta real da Mão Oculta, aplica bônus/baixas reais e define o vencedor em 1 clique!',
    ],
  },
  {
    id: 'agon-r-ecos',
    number: '06',
    title: 'Ecos de Poder, Bússola de Desempate & Expansões',
    summary: 'Zero paralisia de análise em Artefatos, Bênçãos, Desempates e Expansões:',
    bullets: [
      'Ecos de Poder (Artefatos & Bênçãos dos Arcontes): Artefatos de Deuses mantêm efeito real (Owl +1 Carta; Thunder 1 Ferimento/Injury; Boots teleporta ao Alvo). Demais Artefatos/Bênçãos viram 3 Selos rápidos: Guerra (+1 Força em Batalha), Caça (+1 Ferimento livre em Hunt) ou Domínio (-1 Pop Neutra ou +1 Hoplite no Recruit).',
      'Bússola de Desempate (3 linhas): 1º Menor População/Defensores → 2º Região de quem está mais perto de vencer (empate: Você) → 3º Sentido horário a partir do Norte (Red → Yellow → Blue → Gray → Orange → Purple → Brown), esquerda p/ direita.',
      'UP 3.2 & Todas as Expansões: compatível com UP 3.2 (Atributos=2, Base+3 + Activate Monument, Control Tokens em Hunt) E com Poseidon, Atlantis/Talos, Hades Active (Resurrection/Awakening!), Hephaestus, Apollo, Atlas e Troy!',
    ],
  },
];

const ARCHON_COLORS: readonly PlayerColor[] = ['red', 'yellow', 'green', 'purple', 'orange'];

function buildInitialAgonRegions(
  useAtlantisMap: boolean,
  useTroyMap: boolean,
): Record<string, RegionBoardState> {
  const regions: Record<string, RegionBoardState> = {};
  const active = getActiveRegionsForMatch(3, [], useAtlantisMap, useTroyMap);
  for (const r of active) {
    regions[r.id] = {
      ownerPlayerId: null,
      hoplites: 0,
      fortified: false,
      hasTemple: false,
      monsterId: null,
      hasQuest: false,
    };
  }
  return regions;
}

function buildInitialAgonMonuments(ruleset: RulesetId): Record<string, MonumentBoardState> {
  const baseLevel = ruleset === 'up-3.2' ? 0 : 1;
  return {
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
}

export interface AgonArchonSetupChoice {
  readonly name: string;
  readonly heroId: HeroId;
  readonly doctrineId: AgonDoctrineId;
}

/** Sorteia um elenco variado de 1 a 4 Arcontes sem repetir Herói nem Doutrina */
export function generateRandomAgonRoster(
  archonCount: 1 | 2 | 3 | 4,
  rng: RngPort,
  excludedHeroId?: HeroId,
): readonly AgonArchonSetupChoice[] {
  const heroPool = AGON_HERO_SIGNATURES.map((h) => h.heroId).filter((id) => id !== excludedHeroId);
  const shuffledHeroes = shufflePure(heroPool, rng);
  const shuffledDoctrines = shufflePure(AGON_DOCTRINES, rng);
  const roman = ['I', 'II', 'III', 'IV'] as const;

  return Array.from({ length: archonCount }, (_, idx) => {
    const heroId = shuffledHeroes[idx] ?? 'leonidas';
    const doc = shuffledDoctrines[idx] ?? AGON_DOCTRINES[0]!;
    return {
      name: `Arconte ${roman[idx] ?? idx + 1} (${doc.name.replace(/^O\s+/, '')})`,
      heroId,
      doctrineId: doc.id,
    };
  });
}

export interface AgonSetupConfig {
  readonly sessionId?: string;
  readonly difficulty?: AgonDifficulty;
  readonly ruleset?: RulesetId;
  readonly useAtlantisMap?: boolean;
  readonly useTroyMap?: boolean;
  readonly archons?: readonly AgonArchonSetupChoice[];
}

export function createInitialAgonState(config: AgonSetupConfig, rng: RngPort): AgonState {
  const difficulty = config.difficulty ?? 'estrategos';
  const ruleset = config.ruleset ?? 'official';
  const useAtlantisMap = config.useAtlantisMap ?? false;
  const useTroyMap = config.useTroyMap ?? false;
  const extraCard = difficulty === 'arconte' || difficulty === 'olimpiano' ? 1 : 0;

  const specs =
    config.archons && config.archons.length > 0
      ? config.archons
      : [
          { name: 'Arconte I (Hegemon)', heroId: 'leonidas' as HeroId, doctrineId: 'hegemon' as AgonDoctrineId },
          { name: 'Arconte II (Caçador)', heroId: 'heracles' as HeroId, doctrineId: 'cacador' as AgonDoctrineId },
        ];

  const archons: AgonArchonState[] = specs.map((s, idx) => {
    const startCards = (s.heroId === 'leonidas' && ruleset === 'official' ? 2 : 1) + extraCard;
    return {
      id: `archon-${idx + 1}`,
      name: s.name,
      color: ARCHON_COLORS[idx] ?? 'orange',
      heroId: s.heroId,
      doctrineId: s.doctrineId,
      usedActions: [],
      handCardIds: drawRandomCombatCards(startCards, rng),
      landsControlled: 0,
      templesControlled: 0,
      monstersSlain: 0,
      injuries: 0,
      lastCard: null,
      lastResolvedAction: null,
      lastActionWasFallback: false,
    };
  });

  return {
    sessionId: config.sessionId ?? 'agon-1',
    difficulty,
    ruleset,
    useAtlantisMap,
    useTroyMap,
    playerColor: 'blue',
    playerLandsControlled: 0,
    playerTemplesControlled: 0,
    playerMonstersSlain: 0,
    roundNumber: 1,
    activeArchonIndex: 0,
    oracleDeck: shufflePure(AGON_ORACLE_DECK, rng),
    oracleDiscard: [],
    hubrisAutoMode: true,
    hubrisAlert: 'none',
    hubrisRegionNote: '',
    archons,
    regions: buildInitialAgonRegions(useAtlantisMap, useTroyMap),
    monuments: buildInitialAgonMonuments(ruleset),
    lastClashSummary: null,
    eventLog: [
      `AGÔN: A Guerra dos Arcontes iniciado (${archons.length} Arcontes · Dificuldade: ${difficulty.toUpperCase()} · Ruleset: ${ruleset.toUpperCase()}).`,
    ],
  };
}

/** Recalcula automaticamente Lands e Templos de todos (Você + Arcontes) a partir do Mapa Real */
export function syncBoardMetricsToAgonState(state: AgonState): AgonState {
  const activeRegions = getActiveRegionsForMatch(3, [], state.useAtlantisMap, state.useTroyMap);
  const byLand = new Map<string, typeof activeRegions[number][]>();
  for (const reg of activeRegions) {
    const list = byLand.get(reg.land) ?? [];
    list.push(reg);
    byLand.set(reg.land, list);
  }

  const landsByOwner = new Map<string, number>();
  const templesByOwner = new Map<string, number>();

  for (const reg of activeRegions) {
    const rs = state.regions[reg.id];
    if (rs?.ownerPlayerId && rs.hasTemple) {
      templesByOwner.set(rs.ownerPlayerId, (templesByOwner.get(rs.ownerPlayerId) ?? 0) + 1);
    }
  }

  for (const [, landRegs] of byLand.entries()) {
    if (landRegs.length === 0) continue;
    const firstOwner = state.regions[landRegs[0]!.id]?.ownerPlayerId ?? null;
    if (!firstOwner) continue;
    const controlsAll = landRegs.every(
      (r) => state.regions[r.id]?.ownerPlayerId === firstOwner,
    );
    if (controlsAll) {
      landsByOwner.set(firstOwner, (landsByOwner.get(firstOwner) ?? 0) + 1);
    }
  }

  return {
    ...state,
    playerLandsControlled: landsByOwner.get('human-player') ?? 0,
    playerTemplesControlled: templesByOwner.get('human-player') ?? 0,
    archons: state.archons.map((a) => ({
      ...a,
      landsControlled: landsByOwner.get(a.id) ?? 0,
      templesControlled: templesByOwner.get(a.id) ?? 0,
    })),
  };
}

/** Avalia automaticamente o Alerta de Húbris com base no Mapa Real, Monumentos e Placar */
export function evaluateAutoHubris(state: AgonState): AgonHubrisEvaluation {
  const activeRegions = getActiveRegionsForMatch(3, [], state.useAtlantisMap, state.useTroyMap);
  const maxLvl = state.ruleset === 'up-3.2' ? 3 : 5;

  // 1. King of Kings (Monumento no nível máximo ou ativado)
  const completedMonuments = Object.values(state.monuments).filter(
    (m) => m.level >= maxLvl || m.activated,
  );
  if (completedMonuments.length > 0) {
    const regionIds = completedMonuments.map((m) => m.regionId);
    const names = completedMonuments
      .map((m) => `${m.id.toUpperCase()} (${m.regionId})`)
      .join(', ');
    return {
      alert: 'king-of-kings',
      note: `King of Kings ativo em ${names}`,
      criticalRegionIds: regionIds,
    };
  }

  const factions = [
    {
      id: 'human-player',
      name: 'Você (Herói)',
      lands: state.playerLandsControlled,
      temples: state.playerTemplesControlled,
      monsters: state.playerMonstersSlain,
    },
    ...state.archons.map((a) => ({
      id: a.id,
      name: a.name,
      lands: a.landsControlled,
      temples: a.templesControlled,
      monsters: a.monstersSlain,
    })),
  ];

  // 2. Templos (>= 4 Templos — a 1 Templo da vitória!)
  const templeThreat = [...factions]
    .filter((f) => f.temples >= 4)
    .sort((a, b) => b.temples - a.temples)[0];
  if (templeThreat) {
    const leaderTemples = activeRegions
      .filter((r) => {
        const rs = state.regions[r.id];
        return rs?.ownerPlayerId === templeThreat.id && rs.hasTemple;
      })
      .map((r) => r.id);
    const fallbackShrines =
      leaderTemples.length > 0
        ? leaderTemples
        : activeRegions.filter((r) => r.hasShrine).map((r) => r.id);
    return {
      alert: 'temples',
      note: `${templeThreat.name} tem ${templeThreat.temples}/5 Templos!`,
      criticalRegionIds: fallbackShrines.slice(0, 4),
    };
  }

  // 3. Lands (já tem >= 1 Land e falta 1 Região para a 2ª Land — ou já controla >= 2 Lands)
  const byLand = new Map<LandId, typeof activeRegions[number][]>();
  for (const reg of activeRegions) {
    const list = byLand.get(reg.land) ?? [];
    list.push(reg);
    byLand.set(reg.land, list);
  }

  for (const f of factions) {
    if (f.lands >= 2) {
      const ownedIds = activeRegions
        .filter((r) => state.regions[r.id]?.ownerPlayerId === f.id)
        .map((r) => r.id)
        .slice(0, 4);
      return {
        alert: 'lands',
        note: `${f.name} controla ${f.lands} Lands!`,
        criticalRegionIds: ownedIds,
      };
    }
    if (f.lands >= 1) {
      for (const [landId, regs] of byLand.entries()) {
        if (regs.length < 2) continue;
        const missing = regs.filter((r) => state.regions[r.id]?.ownerPlayerId !== f.id);
        if (missing.length === 1) {
          const missingReg = missing[0]!;
          const landLabel = LAND_META[landId]?.name ?? landId;
          return {
            alert: 'lands',
            note: `${f.name} a 1 Região da 2ª Land (${landLabel} → ${missingReg.name})!`,
            criticalRegionIds: [missingReg.id],
          };
        }
      }
    }
  }

  // 4. Monstros (>= 2 Monstros abatidos — a 1 Monstro da vitória!)
  const monsterThreat = [...factions]
    .filter((f) => f.monsters >= 2)
    .sort((a, b) => b.monsters - a.monsters)[0];
  if (monsterThreat) {
    const monsterRegions = activeRegions
      .filter((r) => Boolean(state.regions[r.id]?.monsterId))
      .map((r) => r.id);
    return {
      alert: 'monsters',
      note: `${monsterThreat.name} abateu ${monsterThreat.monsters}/3 Monstros!`,
      criticalRegionIds: monsterRegions.slice(0, 4),
    };
  }

  return { alert: 'none', note: '', criticalRegionIds: [] };
}

function applyAutoHubrisIfEnabled(state: AgonState): AgonState {
  if (!state.hubrisAutoMode) return state;
  const ev = evaluateAutoHubris(state);
  if (ev.alert === state.hubrisAlert && ev.note === state.hubrisRegionNote) {
    return state;
  }
  const logEntry =
    ev.alert === 'none'
      ? 'Auto-Húbris: crise encerrada no Mapa Real (retornando às Doutrinas).'
      : `⚠ AUTO-HÚBRIS (${ev.alert.toUpperCase()}): ${ev.note}`;
  return {
    ...state,
    hubrisAlert: ev.alert,
    hubrisRegionNote: ev.note,
    eventLog: appendLog(state.eventLog, logEntry),
  };
}

/** Calcula as Regiões sugeridas no Mapa Real para um Arconte (ou para a crise de Húbris ativa) */
export function getAgonTargetHighlights(state: AgonState, archonId?: string): AgonMapHighlight {
  if (state.hubrisAlert !== 'none') {
    const ev = evaluateAutoHubris(state);
    if (ev.criticalRegionIds.length > 0) {
      return {
        regionIds: ev.criticalRegionIds,
        reason: `⚠ HÚBRIS (${state.hubrisAlert.toUpperCase()}): ${state.hubrisRegionNote || ev.note}`,
        isHubris: true,
      };
    }
  }

  const archon =
    (archonId ? state.archons.find((a) => a.id === archonId) : undefined) ??
    state.archons[state.activeArchonIndex] ??
    state.archons[0];
  if (!archon) {
    return { regionIds: [], reason: '', isHubris: false };
  }

  const activeRegions = getActiveRegionsForMatch(3, [], state.useAtlantisMap, state.useTroyMap);
  const doctrine = AGON_DOCTRINES.find((d) => d.id === archon.doctrineId) ?? AGON_DOCTRINES[0]!;
  const action = archon.lastResolvedAction;

  // 1. Caçador / Mirmidão / ação Hunt → Monstros ativos ou Quests
  if (action === 'Hunt' || doctrine.id === 'cacador' || doctrine.id === 'mirmidao') {
    const withMonsters = activeRegions
      .filter((r) => Boolean(state.regions[r.id]?.monsterId))
      .map((r) => r.id);
    if (withMonsters.length > 0) {
      return {
        regionIds: withMonsters.slice(0, 4),
        reason: `${archon.name} (${doctrine.name}): caçar Monstro ativo no mapa.`,
        isHubris: false,
      };
    }
    const withQuests = activeRegions
      .filter((r) => Boolean(state.regions[r.id]?.hasQuest))
      .map((r) => r.id);
    if (withQuests.length > 0) {
      return {
        regionIds: withQuests.slice(0, 4),
        reason: `${archon.name} (${doctrine.name}): avançar sobre Quests ativas.`,
        isHubris: false,
      };
    }
  }

  // 2. Hierofante / Oráculo / ação Build Temple → Shrines sem Templo ou Templos inimigos
  if (action === 'Build Temple' || doctrine.id === 'hierofante' || doctrine.id === 'oraculo') {
    const openShrines = activeRegions
      .filter((r) => r.hasShrine && !state.regions[r.id]?.hasTemple)
      .map((r) => r.id);
    if (openShrines.length > 0) {
      return {
        regionIds: openShrines.slice(0, 4),
        reason: `${archon.name} (${doctrine.name}): priorizar Shrines livres para construir Templos.`,
        isHubris: false,
      };
    }
  }

  // 3. Arquiteto / Forjador / ação Build Monument → Regiões com Monumentos
  if (action === 'Build Monument' || doctrine.id === 'arquiteto' || doctrine.id === 'forjador') {
    const monumentRegs = Object.values(state.monuments)
      .map((m) => m.regionId)
      .filter((id) => Boolean(state.regions[id]));
    if (monumentRegs.length > 0) {
      return {
        regionIds: monumentRegs.slice(0, 4),
        reason: `${archon.name} (${doctrine.name}): disputar Regiões de Monumentos e Priests.`,
        isHubris: false,
      };
    }
  }

  // 4. Talassocrata → Regiões com Porto
  if (doctrine.id === 'talassocrata') {
    const ports = activeRegions
      .filter((r) => r.hasPort && state.regions[r.id]?.ownerPlayerId !== archon.id)
      .map((r) => r.id);
    if (ports.length > 0) {
      return {
        regionIds: ports.slice(0, 4),
        reason: `${archon.name} (${doctrine.name}): dominar rotas costeiras e Portos.`,
        isHubris: false,
      };
    }
  }

  // 5. Territorial (Hegemon / Espartano / Tirano / fallback): Land mais próxima de fechar ou Cidades de alta população
  const byLand = new Map<LandId, typeof activeRegions[number][]>();
  for (const reg of activeRegions) {
    const list = byLand.get(reg.land) ?? [];
    list.push(reg);
    byLand.set(reg.land, list);
  }
  let bestLandMissing: string[] = [];
  let bestLandLabel = '';
  let bestRatio = -1;
  for (const [landId, regs] of byLand.entries()) {
    const ownedCount = regs.filter((r) => state.regions[r.id]?.ownerPlayerId === archon.id).length;
    const missing = regs.filter((r) => state.regions[r.id]?.ownerPlayerId !== archon.id);
    if (ownedCount > 0 && missing.length > 0) {
      const ratio = ownedCount / regs.length;
      if (ratio > bestRatio) {
        bestRatio = ratio;
        bestLandMissing = missing.map((r) => r.id);
        bestLandLabel = LAND_META[landId]?.name ?? landId;
      }
    }
  }
  if (bestLandMissing.length > 0) {
    return {
      regionIds: bestLandMissing.slice(0, 4),
      reason: `${archon.name} (${doctrine.name}): fechar controle completo da Land ${bestLandLabel}.`,
      isHubris: false,
    };
  }

  const primeCities = activeRegions
    .filter((r) => r.hasCity && state.regions[r.id]?.ownerPlayerId !== archon.id)
    .sort((a, b) => b.population - a.population)
    .map((r) => r.id);
  return {
    regionIds: primeCities.slice(0, 4),
    reason: `${archon.name} (${doctrine.name}): expandir sobre Cidades estratégicas (${doctrine.spatialTarget}).`,
    isHubris: false,
  };
}

export function reduceAgonState(
  state: AgonState,
  action: AgonAction,
  rng: RngPort,
): AgonState {
  switch (action.type) {
    case 'RUN_ARCHON_TURN': {
      const archonIdx = state.archons.findIndex((a) => a.id === action.archonId);
      const archon = state.archons[archonIdx];
      if (!archon) return state;

      let deck = [...state.oracleDeck];
      let discard = [...state.oracleDiscard];
      if (deck.length === 0 && discard.length > 0) {
        deck = shufflePure(discard, rng);
        discard = [];
      }
      const card = deck.shift();
      if (!card) return state;
      discard.push(card);

      const doctrine = AGON_DOCTRINES.find((d) => d.id === archon.doctrineId) ?? AGON_DOCTRINES[0]!;
      const mapping = doctrine.sealMap[card.seal];

      let chosen: AgonSpecialAction;
      let usedFallback = false;

      const used = new Set(archon.usedActions);
      const canBuildMonument = archon.usedActions.length >= doctrine.buildMonumentMinUsed;

      if (mapping.primary === 'Build Monument') {
        if (canBuildMonument) {
          chosen = 'Build Monument';
        } else if (!used.has(mapping.fallback)) {
          chosen = mapping.fallback;
          usedFallback = true;
        } else {
          chosen =
            (['Recruit', 'Prepare', 'March', 'Build Temple'] as const).find((a) => !used.has(a)) ??
            'Build Monument';
          usedFallback = true;
        }
      } else if (!used.has(mapping.primary)) {
        chosen = mapping.primary;
      } else if (mapping.fallback !== 'Build Monument' && !used.has(mapping.fallback)) {
        chosen = mapping.fallback;
        usedFallback = true;
      } else {
        chosen = 'Build Monument';
        usedFallback = true;
      }

      const isBuildMonument = chosen === 'Build Monument';
      const pulseDrawsCard =
        state.difficulty !== 'iniciado' &&
        card.olympusPulse.includes('+1 Carta') &&
        archon.handCardIds.length < 2;

      const nextArchons = state.archons.map((a, idx) => {
        if (isBuildMonument) {
          const olimpianoCard =
            state.difficulty === 'olimpiano' && a.handCardIds.length < 4
              ? drawRandomCombatCards(1, rng)
              : [];
          return {
            ...a,
            usedActions: [],
            handCardIds: [...a.handCardIds, ...olimpianoCard],
            lastCard: idx === archonIdx ? card : a.lastCard,
            lastResolvedAction: idx === archonIdx ? chosen : a.lastResolvedAction,
            lastActionWasFallback: idx === archonIdx ? usedFallback : a.lastActionWasFallback,
          };
        }
        if (idx !== archonIdx) return a;
        const extra = [
          ...(pulseDrawsCard ? drawRandomCombatCards(1, rng) : []),
          ...(chosen === 'Prepare' && a.handCardIds.length < 4 ? drawRandomCombatCards(1, rng) : []),
        ];
        return {
          ...a,
          usedActions: [...a.usedActions, chosen],
          handCardIds: [...a.handCardIds, ...extra].slice(0, 5),
          lastCard: card,
          lastResolvedAction: chosen,
          lastActionWasFallback: usedFallback,
        };
      });

      const nextIdx = (archonIdx + 1) % state.archons.length;
      const nextRound = nextIdx === 0 ? state.roundNumber + 1 : state.roundNumber;

      return {
        ...state,
        roundNumber: nextRound,
        activeArchonIndex: nextIdx,
        oracleDeck: deck,
        oracleDiscard: discard,
        archons: nextArchons,
        eventLog: appendLog(
          state.eventLog,
          `${archon.name} virou #${card.number} "${card.name}" (${card.seal.toUpperCase()} / ${card.movement} / ${card.posture}) → ${chosen.toUpperCase()}${isBuildMonument ? ' (RESET GLOBAL!)' : ''}.`,
        ),
      };
    }

    case 'RESET_ALL_TOKENS': {
      return {
        ...state,
        archons: state.archons.map((a) => ({
          ...a,
          usedActions: [],
          handCardIds:
            state.difficulty === 'olimpiano' && a.handCardIds.length < 4
              ? [...a.handCardIds, ...drawRandomCombatCards(1, rng)]
              : a.handCardIds,
        })),
        eventLog: appendLog(
          state.eventLog,
          `Build Monument por ${action.triggeredBy}: tokens de todos os Arcontes resetados!`,
        ),
      };
    }

    case 'SET_HUBRIS':
      return {
        ...state,
        hubrisAutoMode: false,
        hubrisAlert: action.alert,
        hubrisRegionNote: action.note,
      };

    case 'SET_HUBRIS_AUTO': {
      const reenabled: AgonState = { ...state, hubrisAutoMode: true };
      const ev = evaluateAutoHubris(reenabled);
      return {
        ...reenabled,
        hubrisAlert: ev.alert,
        hubrisRegionNote: ev.note,
      };
    }

    case 'ADJUST_PLAYER_MONSTERS': {
      const next: AgonState = {
        ...state,
        playerMonstersSlain: Math.max(0, Math.min(3, state.playerMonstersSlain + action.delta)),
      };
      return applyAutoHubrisIfEnabled(next);
    }

    case 'ADJUST_ARCHON_STAT': {
      const next: AgonState = {
        ...state,
        archons: state.archons.map((a) =>
          a.id === action.archonId
            ? {
                ...a,
                [action.stat]: Math.max(0, Math.min(5, a[action.stat] + action.delta)),
              }
            : a,
        ),
      };
      return applyAutoHubrisIfEnabled(next);
    }

    case 'DRAW_ARCHON_COMBAT_CARD':
      return {
        ...state,
        archons: state.archons.map((a) =>
          a.id === action.archonId
            ? { ...a, handCardIds: [...a.handCardIds, ...drawRandomCombatCards(1, rng)] }
            : a,
        ),
      };

    case 'CONSUME_ARCHON_COMBAT_CARD':
      return {
        ...state,
        archons: state.archons.map((a) => {
          if (a.id !== action.archonId) return a;
          const idx = a.handCardIds.indexOf(action.cardId);
          if (idx < 0) return a;
          return {
            ...a,
            handCardIds: a.handCardIds.filter((_, i) => i !== idx),
          };
        }),
      };

    case 'RESOLVE_ARCHON_CLASH': {
      const attacker = state.archons.find((a) => a.id === action.attackerId);
      const defender = state.archons.find((a) => a.id === action.defenderId);
      if (!attacker || !defender || attacker.id === defender.id) return state;

      const clash = resolveArchonClash(
        attacker,
        defender,
        action.attackerHoplites,
        action.defenderHoplites,
        action.defenderFortBonus,
      );

      // Consome a 1ª carta da mão de cada Arconte que tinha carta
      const nextArchons = state.archons.map((a) =>
        a.id === attacker.id || a.id === defender.id
          ? { ...a, handCardIds: a.handCardIds.slice(1) }
          : a,
      );

      return {
        ...state,
        archons: nextArchons,
        lastClashSummary: clash.summary,
        eventLog: appendLog(state.eventLog, clash.summary),
      };
    }

    case 'UPDATE_REGION': {
      const current = state.regions[action.regionId];
      if (!current) return state;
      const updated: RegionBoardState = {
        ...current,
        ...action.patch,
        hoplites: Math.max(0, action.patch.hoplites ?? current.hoplites),
      };
      const withRegion: AgonState = {
        ...state,
        regions: {
          ...state.regions,
          [action.regionId]: updated,
        },
        eventLog: appendLog(state.eventLog, `Mapa AGÔN: Região ${action.regionId} atualizada.`),
      };
      return applyAutoHubrisIfEnabled(syncBoardMetricsToAgonState(withRegion));
    }

    case 'ADJUST_MONUMENT': {
      const mon = state.monuments[action.monumentId];
      if (!mon) return state;
      const maxLvl = state.ruleset === 'up-3.2' ? 3 : 5;
      const nextLvl = Math.max(0, Math.min(maxLvl, mon.level + action.delta));
      const next: AgonState = {
        ...state,
        monuments: {
          ...state.monuments,
          [action.monumentId]: {
            ...mon,
            level: nextLvl,
            activated: nextLvl >= maxLvl,
          },
        },
      };
      return applyAutoHubrisIfEnabled(next);
    }
  }
}

export function evaluateAgonOutcome(state: AgonState): SoloOutcome {
  if (state.playerLandsControlled >= 2) {
    return { status: 'victory', reason: 'Você venceu por Warlord of Hellas (2 Lands completas no Mapa)!' };
  }
  if (state.playerTemplesControlled >= 5) {
    return { status: 'victory', reason: 'Você venceu por Favored of the Gods (5 Templos no Mapa)!' };
  }
  if (state.playerMonstersSlain >= 3) {
    return { status: 'victory', reason: 'Você venceu por Monster Slayer (3 Monstros abatidos)!' };
  }
  for (const a of state.archons) {
    if (a.landsControlled >= 2) {
      return { status: 'defeat', reason: `${a.name} venceu por Warlord of Hellas (2 Lands)!` };
    }
    if (a.templesControlled >= 5) {
      return { status: 'defeat', reason: `${a.name} venceu por Favored of the Gods (5 Templos)!` };
    }
    if (a.monstersSlain >= 3) {
      return { status: 'defeat', reason: `${a.name} venceu por Monster Slayer (3 Monstros)!` };
    }
  }
  return { status: 'ongoing' };
}

export const agonArchonsPlugin: SoloModePlugin<AgonState, AgonAction, AgonSetupConfig> = {
  id: 'agon-archons',
  name: 'AGÔN: A Guerra dos Arcontes',
  subtitle: 'Novo Modo Solo original (Frente 3) — 2–3 Arcontes com Doutrinas, Oráculo de Guerra (18 cartas), Mão Oculta real e Alerta de Húbris.',
  rulesetDependency: 'any',
  supportsCoop: false,
  mapSide: 'standard',
  status: 'ready',

  createInitialState(config, rng) {
    return createInitialAgonState(config, rng);
  },

  reduce(state, action, rng) {
    return reduceAgonState(state, action, rng);
  },

  evaluateOutcome(state) {
    return evaluateAgonOutcome(state);
  },

  getCurrentDirectives(state): readonly SoloDirectiveStep[] {
    const active = state.archons[state.activeArchonIndex];
    return [
      {
        id: 'agon-turn',
        title: `Rodada ${state.roundNumber} — Próximo Arconte: ${active?.name ?? '—'}`,
        description:
          state.hubrisAlert !== 'none'
            ? `ALERTA DE HÚBRIS ATIVO (${state.hubrisAlert.toUpperCase()}): todos os Arcontes redirecionam para contestar ${state.hubrisRegionNote || 'a Região Crítica'}!`
            : 'Vire a carta do topo do Oráculo de Guerra para o Arconte ativo (Fase 1 Artefatos/Prayer → Fase 2 Húbris → Fase 3 Movimento → Fase 4 Ação Especial).',
        ruleRef: 'AGÔN v0.1 Seção 3.5',
      },
    ];
  },

  getMapOverlay(state): SoloMapOverlay {
    const hl = getAgonTargetHighlights(state);
    return { regionBadges: {}, highlightedRegions: hl.regionIds };
  },
};
