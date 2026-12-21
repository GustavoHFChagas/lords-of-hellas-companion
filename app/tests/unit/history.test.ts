import { describe, expect, it } from 'vitest';
import type { MatchHistoryEntry } from '../../src/models/matchHistory';
import {
  appendHistoryEntry,
  computeMatchHistoryStats,
  removeHistoryEntry,
} from '../../src/logic/history/historyEngine';

describe('Hall of Fame — Histórico de Partidas & Estatísticas', () => {
  it('calcula win rate, melhor sequência de vitórias, herói favorito e resumo por modo', () => {
    let entries: readonly MatchHistoryEntry[] = [];

    const samples: MatchHistoryEntry[] = [
      {
        id: 'h1',
        playedAtIso: '2026-12-01T10:00:00Z',
        modeId: 'agon-archons',
        ruleset: 'official',
        heroId: 'leonidas',
        outcome: 'victory',
        victoryCondition: '2 Lands',
        rounds: 6,
        opponentsSummary: 'Hegemon + Caçador',
        notes: '',
      },
      {
        id: 'h2',
        playedAtIso: '2026-12-02T10:00:00Z',
        modeId: 'agon-archons',
        ruleset: 'up-3.2',
        heroId: 'leonidas',
        outcome: 'victory',
        victoryCondition: '5 Templos',
        rounds: 7,
        opponentsSummary: 'Espartano + Oráculo',
        notes: '',
      },
      {
        id: 'h3',
        playedAtIso: '2026-12-03T10:00:00Z',
        modeId: 'kronos-extinction',
        ruleset: 'official',
        heroId: 'achilles',
        outcome: 'defeat',
        victoryCondition: 'Extinção',
        rounds: 9,
        opponentsSummary: 'Kronos Moderate',
        notes: '',
      },
      {
        id: 'h4',
        playedAtIso: '2026-12-04T10:00:00Z',
        modeId: 'competitive-up32',
        ruleset: 'up-3.2',
        heroId: 'leonidas',
        outcome: 'victory',
        victoryCondition: '3 Monstros',
        rounds: 8,
        opponentsSummary: 'Mesa 4p',
        notes: 'Abateu Medusa no último turno',
      },
    ];

    for (const s of samples) {
      entries = appendHistoryEntry(entries, s);
    }

    expect(entries).toHaveLength(4);
    expect(entries[0]?.id).toBe('h4'); // Mais recente primeiro

    const stats = computeMatchHistoryStats(entries);
    expect(stats.totalMatches).toBe(4);
    expect(stats.victories).toBe(3);
    expect(stats.defeats).toBe(1);
    expect(stats.winRatePct).toBe(75);
    expect(stats.bestWinStreak).toBe(2); // h1 -> h2
    expect(stats.favoriteHeroId).toBe('leonidas');
    expect(stats.byHero[0]).toEqual({ heroId: 'leonidas', played: 3, wins: 3, winRatePct: 100 });
    expect(stats.byMode.find((m) => m.modeId === 'agon-archons')).toEqual({
      modeId: 'agon-archons',
      played: 2,
      wins: 2,
      winRatePct: 100,
    });

    const afterDelete = removeHistoryEntry(entries, 'h3');
    expect(afterDelete).toHaveLength(3);
    expect(computeMatchHistoryStats(afterDelete).bestWinStreak).toBe(3);
  });
});
