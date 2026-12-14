import type { RngPort } from '../../models/rng';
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
