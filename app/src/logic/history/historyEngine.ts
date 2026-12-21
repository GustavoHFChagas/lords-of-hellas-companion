import type { HeroId } from '../../models/entities';
import type {
  HeroHistorySummary,
  HistoryModeId,
  MatchHistoryEntry,
  MatchHistoryStats,
  ModeHistorySummary,
} from '../../models/matchHistory';

export function appendHistoryEntry(
  entries: readonly MatchHistoryEntry[],
  entry: MatchHistoryEntry,
): readonly MatchHistoryEntry[] {
  return [entry, ...entries].slice(0, 200);
}

export function removeHistoryEntry(
  entries: readonly MatchHistoryEntry[],
  entryId: string,
): readonly MatchHistoryEntry[] {
  return entries.filter((e) => e.id !== entryId);
}

export function computeMatchHistoryStats(entries: readonly MatchHistoryEntry[]): MatchHistoryStats {
  const totalMatches = entries.length;
  const victories = entries.filter((e) => e.outcome === 'victory').length;
  const defeats = totalMatches - victories;
  const winRatePct = totalMatches > 0 ? Math.round((victories / totalMatches) * 100) : 0;

  // Sequência de vitórias (entries está do mais recente para o mais antigo; percorre em ordem cronológica)
  let bestWinStreak = 0;
  let currentStreak = 0;
  for (let i = entries.length - 1; i >= 0; i -= 1) {
    if (entries[i]?.outcome === 'victory') {
      currentStreak += 1;
      if (currentStreak > bestWinStreak) bestWinStreak = currentStreak;
    } else {
      currentStreak = 0;
    }
  }

  const heroMap = new Map<HeroId, { played: number; wins: number }>();
  const modeMap = new Map<HistoryModeId, { played: number; wins: number }>();

  for (const e of entries) {
    const h = heroMap.get(e.heroId) ?? { played: 0, wins: 0 };
    h.played += 1;
    if (e.outcome === 'victory') h.wins += 1;
    heroMap.set(e.heroId, h);

    const m = modeMap.get(e.modeId) ?? { played: 0, wins: 0 };
    m.played += 1;
    if (e.outcome === 'victory') m.wins += 1;
    modeMap.set(e.modeId, m);
  }

  const byHero: HeroHistorySummary[] = Array.from(heroMap.entries())
    .map(([heroId, s]) => ({
      heroId,
      played: s.played,
      wins: s.wins,
      winRatePct: Math.round((s.wins / Math.max(1, s.played)) * 100),
    }))
    .sort((a, b) => b.played - a.played || b.wins - a.wins);

  const byMode: ModeHistorySummary[] = Array.from(modeMap.entries())
    .map(([modeId, s]) => ({
      modeId,
      played: s.played,
      wins: s.wins,
      winRatePct: Math.round((s.wins / Math.max(1, s.played)) * 100),
    }))
    .sort((a, b) => b.played - a.played);

  return {
    totalMatches,
    victories,
    defeats,
    winRatePct,
    bestWinStreak,
    favoriteHeroId: byHero[0]?.heroId ?? null,
    byHero,
    byMode,
  };
}
