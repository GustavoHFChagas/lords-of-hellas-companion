import type {
  HistoryModeId,
  MatchHistoryEntry,
  MatchHistoryOutcome,
  MatchHistoryStats,
} from '../models/matchHistory';
import type { HeroId } from '../models/entities';
import type { RulesetId } from '../models/ruleset';
import {
  appendHistoryEntry,
  computeMatchHistoryStats,
  removeHistoryEntry,
} from '../logic/history/historyEngine';
import { parseSessionRecord, serializeSessionRecord } from '../adapters/saveAdapter';
import { listEnvelopesFromIdb, saveEnvelopeToIdb } from '../diplomat/storage_out';
import { createCryptoSeed } from '../diplomat/rng_out';

const HALL_OF_FAME_SESSION_ID = 'hall-of-fame-history';

export interface NewHistoryEntryInput {
  readonly modeId: HistoryModeId;
  readonly ruleset: RulesetId;
  readonly heroId: HeroId;
  readonly outcome: MatchHistoryOutcome;
  readonly victoryCondition: string;
  readonly rounds: number;
  readonly opponentsSummary: string;
  readonly notes: string;
}

export interface FullBackupBundle {
  readonly format: 'lords-of-hellas-companion-full-backup-v1';
  readonly exportedAtIso: string;
  readonly envelopeCount: number;
  readonly envelopes: readonly unknown[];
}

export function getHistoryStats(entries: readonly MatchHistoryEntry[]): MatchHistoryStats {
  return computeMatchHistoryStats(entries);
}

export function createAndAppendHistoryEntry(
  entries: readonly MatchHistoryEntry[],
  input: NewHistoryEntryInput,
): readonly MatchHistoryEntry[] {
  const entry: MatchHistoryEntry = {
    id: `hist-${createCryptoSeed().toString(16)}`,
    playedAtIso: new Date().toISOString(),
    modeId: input.modeId,
    ruleset: input.ruleset,
    heroId: input.heroId,
    outcome: input.outcome,
    victoryCondition: input.victoryCondition.trim() || 'Vitória padrão',
    rounds: Math.max(1, input.rounds),
    opponentsSummary: input.opponentsSummary.trim() || 'Mesa padrão',
    notes: input.notes.trim(),
  };
  return appendHistoryEntry(entries, entry);
}

export function deleteHistoryEntry(
  entries: readonly MatchHistoryEntry[],
  entryId: string,
): readonly MatchHistoryEntry[] {
  return removeHistoryEntry(entries, entryId);
}

export async function persistMatchHistory(entries: readonly MatchHistoryEntry[]): Promise<void> {
  const envelope = serializeSessionRecord({
    sessionId: HALL_OF_FAME_SESSION_ID,
    modeId: 'competitive',
    ruleset: 'official',
    updatedAtIso: new Date().toISOString(),
    payload: { historyEntries: entries },
  });
  await saveEnvelopeToIdb(envelope);
}

export async function loadSavedMatchHistory(): Promise<readonly MatchHistoryEntry[]> {
  try {
    const all = await listEnvelopesFromIdb();
    for (const raw of all) {
      try {
        const record = parseSessionRecord(raw);
        if (
          record.sessionId === HALL_OF_FAME_SESSION_ID &&
          Array.isArray(record.payload.historyEntries)
        ) {
          return record.payload.historyEntries as MatchHistoryEntry[];
        }
      } catch {
        // Ignora registros inválidos
      }
    }
    return [];
  } catch {
    return [];
  }
}

/** Exporta TODAS as sessões salvas no IndexedDB (Competitivo, Persa, Kronos, AGÔN, Crônicas e Hall of Fame) */
export async function exportFullAppBackupJson(): Promise<string> {
  const envelopes = await listEnvelopesFromIdb();
  const bundle: FullBackupBundle = {
    format: 'lords-of-hellas-companion-full-backup-v1',
    exportedAtIso: new Date().toISOString(),
    envelopeCount: envelopes.length,
    envelopes,
  };
  return JSON.stringify(bundle, null, 2);
}

/** Valida e restaura um Backup Geral (.json) no IndexedDB, retornando quantas sessões foram importadas */
export async function importFullAppBackupJson(rawText: string): Promise<number> {
  const parsed = JSON.parse(rawText) as Partial<FullBackupBundle>;
  if (
    parsed.format !== 'lords-of-hellas-companion-full-backup-v1' ||
    !Array.isArray(parsed.envelopes)
  ) {
    throw new Error('Arquivo inválido: não é um Backup Geral v1 do Lords of Hellas Companion.');
  }

  let restored = 0;
  for (const rawEnv of parsed.envelopes) {
    const validRecord = parseSessionRecord(rawEnv);
    const reserialized = serializeSessionRecord(validRecord);
    await saveEnvelopeToIdb(reserialized);
    restored += 1;
  }
  return restored;
}
