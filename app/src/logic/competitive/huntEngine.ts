import type { RngPort } from '../../models/rng';
import type { MonsterWeaponType, MonsterWoundSlot, WoundRewardType } from '../../models/entities';
import type { RulesetId } from '../../models/ruleset';
import { MONSTER_CATALOG } from '../data/monsters';

export type MonsterDieFace = 'move' | 'attack' | 'move-and-attack' | 'nothing';

export interface MonsterDieResult {
  readonly face: MonsterDieFace;
  readonly label: string;
  readonly instruction: string;
}

export interface HuntPreview {
  readonly monsterId: string;
  readonly monsterName: string;
  readonly cardsToDraw: number;
  readonly currentWounds: number;
  readonly woundsToKill: number;
  readonly remainingWounds: number;
  readonly isSlain: boolean;
  readonly rewardArtifact: string;
}

export type HuntOutcomeStatus = 'slain' | 'wounded-survived' | 'failed-no-wounds' | 'hero-ko';

export interface DetailedHuntInput {
  readonly monsterId: string;
  readonly heroStrength: number;
  readonly priorWoundSlotIds: readonly string[];
  readonly newWoundSlotIds: readonly string[];
  readonly heroInjuriesBefore: number;
  readonly injuriesTakenThisHunt: number;
  readonly endedBySpecialOrRetreat: boolean;
  readonly ruleset: RulesetId;
  readonly otherPlayerWoundsCount?: number;
}

export interface DetailedHuntResult {
  readonly monsterId: string;
  readonly monsterName: string;
  readonly cardsToDraw: number;
  readonly priorWoundsCount: number;
  readonly newWoundsCount: number;
  readonly totalWoundsAfter: number;
  readonly woundsToKill: number;
  readonly remainingWounds: number;
  readonly newWoundSlots: readonly MonsterWoundSlot[];
  readonly unlockedSlotRewards: readonly WoundRewardType[];
  readonly outcome: HuntOutcomeStatus;
  readonly outcomeTitle: string;
  readonly outcomeSummary: string;
  readonly killRewards: readonly string[];
  readonly woundRewardInstruction: string;
  readonly survivalNotes: readonly string[];
  readonly totalHeroInjuriesAfter: number;
}

export const WEAPON_LABELS: Readonly<Record<MonsterWeaponType, string>> = {
  sword: 'Espada',
  spear: 'Lança',
  axe: 'Machado',
  mace: 'Maça',
  bow: 'Arco',
  torch: 'Tocha',
};

export const WOUND_REWARD_LABELS: Readonly<Record<WoundRewardType, string>> = {
  none: 'Ferimento comum',
  priest: '+1 Priest (no seu Priest Pool)',
  artifact: '+1 Neutral Artifact',
};

const MONSTER_DIE_FACES: readonly MonsterDieResult[] = [
  {
    face: 'move',
    label: 'Seta (Move)',
    instruction: 'O jogador à esquerda move o Monstro 1 Região adjacente (sem causar Region Attack).',
  },
  {
    face: 'move',
    label: 'Seta (Move)',
    instruction: 'O jogador à esquerda move o Monstro 1 Região adjacente (sem causar Region Attack).',
  },
  {
    face: 'attack',
    label: 'Chama (Region Attack)',
    instruction: 'Execute imediatamente o Region Attack deste Monstro na Região atual.',
  },
  {
    face: 'attack',
    label: 'Chama (Region Attack)',
    instruction: 'Execute imediatamente o Region Attack deste Monstro na Região atual.',
  },
  {
    face: 'move-and-attack',
    label: 'Seta + Chama (Move & Attack)',
    instruction: 'Mova o Monstro 1 Região e execute o Region Attack na nova Região!',
  },
  {
    face: 'nothing',
    label: 'Vazio (Sem Ação)',
    instruction: 'O Monstro permanece parado e não ataca nesta Fase dos Monstros.',
  },
];

export function rollMonsterDie(rng: RngPort): MonsterDieResult {
  const index = rng.nextInt(0, MONSTER_DIE_FACES.length - 1);
  return MONSTER_DIE_FACES[index] ?? MONSTER_DIE_FACES[0]!;
}

export function evaluateHuntProgress(
  monsterId: string,
  heroStrength: number,
  currentWounds: number,
  newWoundsDealt: number,
): HuntPreview | null {
  const monster = MONSTER_CATALOG.find((m) => m.id === monsterId);
  if (!monster) return null;

  const totalWounds = Math.max(0, Math.min(monster.woundsToKill, currentWounds + newWoundsDealt));
  const remainingWounds = Math.max(0, monster.woundsToKill - totalWounds);

  return {
    monsterId: monster.id,
    monsterName: monster.ptBrName ? `${monster.name} (${monster.ptBrName})` : monster.name,
    cardsToDraw: Math.max(1, heroStrength),
    currentWounds: totalWounds,
    woundsToKill: monster.woundsToKill,
    remainingWounds,
    isSlain: remainingWounds === 0,
    rewardArtifact: monster.rewardArtifact,
  };
}

export function evaluateDetailedHunt(input: DetailedHuntInput): DetailedHuntResult | null {
  const monster = MONSTER_CATALOG.find((m) => m.id === input.monsterId);
  if (!monster) return null;

  const validSlotIds = new Set(monster.woundSlots.map((s) => s.id));
  const priorSet = new Set(input.priorWoundSlotIds.filter((id) => validSlotIds.has(id)));
  const newSet = new Set(
    input.newWoundSlotIds.filter((id) => validSlotIds.has(id) && !priorSet.has(id)),
  );

  const newWoundSlots = monster.woundSlots.filter((s) => newSet.has(s.id));
  const totalWoundsAfter = priorSet.size + newSet.size;
  const remainingWounds = Math.max(0, monster.woundsToKill - totalWoundsAfter);

  const unlockedSlotRewards = newWoundSlots
    .map((s) => s.reward)
    .filter((r): r is Exclude<WoundRewardType, 'none'> => r !== 'none');

  const rawInjuries = Math.max(0, input.heroInjuriesBefore) + Math.max(0, input.injuriesTakenThisHunt);
  const hitFourthInjury = rawInjuries >= 4;
  const totalHeroInjuriesAfter = Math.min(3, rawInjuries);

  let outcome: HuntOutcomeStatus;
  let outcomeTitle: string;
  let outcomeSummary: string;

  if (remainingWounds === 0) {
    outcome = 'slain';
    outcomeTitle = 'CAÇADA BEM-SUCEDIDA — MONSTRO ABATIDO!';
    outcomeSummary = `Você cobriu todos os ${monster.woundsToKill} Ferimentos de ${monster.name}!`;
  } else if (newSet.size === 0) {
    outcome = 'failed-no-wounds';
    outcomeTitle = 'CAÇADA FRACASSADA — SEM FERIMENTOS CAUSADOS';
    outcomeSummary =
      'Pela regra oficial, você precisa causar ao menos 1 Ferimento por rodada; caso contrário a Caçada termina imediatamente sem recompensas.';
  } else if (hitFourthInjury) {
    outcome = 'hero-ko';
    outcomeTitle = 'CAÇADA INTERROMPIDA — LIMITE DE 4º DANO (INJURY)';
    outcomeSummary =
      'Seu Herói sofreria o 4º Dano: em vez de sofrer o 4º, a Caçada encerra imediatamente (mantendo 3 Injuries e os Ferimentos já causados no Monstro).';
  } else {
    outcome = 'wounded-survived';
    outcomeTitle = input.endedBySpecialOrRetreat
      ? 'CAÇADA ENCERRADA — MONSTRO FERIDO SOBREVIVEU'
      : 'CAÇADA EM ANDAMENTO / PARCIAL — MONSTRO FERIDO';
    outcomeSummary = `Você causou ${newSet.size} novo(s) Ferimento(s). Ainda faltam ${remainingWounds} Ferimento(s) para abater ${monster.name}.`;
  }

  const killRewards: string[] =
    outcome === 'slain'
      ? [
          '+1 Monstro Abatido (conta para Vitória por 3 Monstros)',
          `Monster Artifact: ${monster.rewardArtifact}`,
          'Glory Token da Land onde ocorreu a Caçada',
          ...(input.ruleset === 'up-3.2' && (input.otherPlayerWoundsCount ?? 0) >= 4
            ? [
                'UP 3.2: Outro jogador com 4+ Control Tokens neste Monstro leva a Bandeja (também conta p/ vitória de 3 Monstros; empate vai p/ jogador ativo)!',
              ]
            : []),
        ]
      : [];

  // Regra UP 3.2: se todos os slots SEM recompensa estiverem cobertos após a Hunt, já entrega o Monster Artifact!
  const allNonRewardSlotsCovered = monster.woundSlots
    .filter((s) => s.reward === 'none')
    .every((s) => priorSet.has(s.id) || newSet.has(s.id));
  if (input.ruleset === 'up-3.2' && outcome !== 'slain' && allNonRewardSlotsCovered && newSet.size > 0) {
    killRewards.push(
      `UP 3.2 (Todos os Wounds comuns cobertos): você já conquista o Monster Artifact (${monster.rewardArtifact})!`,
    );
  }

  let woundRewardInstruction: string;
  if (unlockedSlotRewards.length === 0) {
    woundRewardInstruction =
      newSet.size === 0
        ? 'Nenhuma recompensa de ferimento (0 ferimentos marcados nesta Caçada).'
        : 'Nenhum dos ferimentos cobertos nesta Caçada possui ícone de recompensa (azul/ouro).';
  } else if (input.ruleset === 'up-3.2') {
    const names = unlockedSlotRewards.map((r) => WOUND_REWARD_LABELS[r]).join(' + ');
    woundRewardInstruction = `UP 3.2 — Ganhe TODAS instantaneamente: ${names}.`;
  } else {
    const uniqueNames = Array.from(new Set(unlockedSlotRewards)).map((r) => WOUND_REWARD_LABELS[r]);
    woundRewardInstruction =
      unlockedSlotRewards.length === 1
        ? `Recompensa de Ferimento conquistada: ${uniqueNames[0]}.`
        : `Regra Oficial — Escolha 1 recompensa dentre os slots cobertos nesta Caçada: ${uniqueNames.join(' OU ')}.`;
  }

  const survivalNotes: string[] = [];
  if (input.ruleset === 'up-3.2') {
    survivalNotes.push(
      'UP 3.2: Ordem invertida — Monstro ataca PRIMEIRO, Herói ataca depois! Marque os Wounds com seus Control Tokens.',
    );
  }
  if (outcome !== 'slain' && newSet.size > 0) {
    survivalNotes.push(
      `Os ${totalWoundsAfter}/${monster.woundsToKill} Ferimentos permanecem marcados na bandeja de ${monster.name}.`,
    );
  }
  if (outcome === 'wounded-survived' || outcome === 'hero-ko') {
    survivalNotes.push(
      'Ao encerrar a Caçada, descarte Combat Cards excedentes até seu limite de mão (3 cartas; ou 5 controlando Troy).',
    );
  }
  if (input.endedBySpecialOrRetreat) {
    survivalNotes.push(`Verifique o Special Attack: ${monster.specialAttack}`);
  }

  return {
    monsterId: monster.id,
    monsterName: monster.ptBrName ? `${monster.name} (${monster.ptBrName})` : monster.name,
    cardsToDraw: Math.max(1, input.heroStrength),
    priorWoundsCount: priorSet.size,
    newWoundsCount: newSet.size,
    totalWoundsAfter,
    woundsToKill: monster.woundsToKill,
    remainingWounds,
    newWoundSlots,
    unlockedSlotRewards,
    outcome,
    outcomeTitle,
    outcomeSummary,
    killRewards,
    woundRewardInstruction,
    survivalNotes,
    totalHeroInjuriesAfter,
  };
}
