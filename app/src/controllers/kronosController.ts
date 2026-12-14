import type {
  KronosAction,
  KronosDifficulty,
  KronosExtinctionState,
  KronosHuntCalcInput,
  KronosHuntCalcResult,
} from '../models/kronosExtinction';
import type { SoloOutcome } from '../models/soloPlugin';
import {
  calculateKronosHunt,
  getKronosComputedStats,
  kronosExtinctionPlugin,
} from '../logic/solo/kronosExtinction/kronosEngine';
import { parseSessionRecord, serializeSessionRecord } from '../adapters/saveAdapter';
import { listEnvelopesFromIdb, saveEnvelopeToIdb } from '../diplomat/storage_out';
import { createCryptoSeed, createSeededRng } from '../diplomat/rng_out';

const KRONOS_SESSION_ID = 'kronos-extinction-active-session';

export function startNewKronosSession(
  difficulty: KronosDifficulty,
  harderAnger: boolean,
  playerCount: 1 | 2 | 3,
): KronosExtinctionState {
  const seed = createCryptoSeed();
  return kronosExtinctionPlugin.createInitialState(
    {
      sessionId: `kronos-${seed.toString(16)}`,
      difficulty,
      harderAnger,
      playerCount,
    },
    createSeededRng(seed),
  );
}

export function dispatchKronosAction(
  state: KronosExtinctionState,
  action: KronosAction,
): KronosExtinctionState {
  return kronosExtinctionPlugin.reduce(state, action, createSeededRng(createCryptoSeed()));
}

export function getKronosStats(state: KronosExtinctionState) {
  return getKronosComputedStats(state);
}

export function getKronosOutcome(state: KronosExtinctionState): SoloOutcome {
  return kronosExtinctionPlugin.evaluateOutcome(state);
}

export function evaluateKronosHunt(input: KronosHuntCalcInput): KronosHuntCalcResult {
  return calculateKronosHunt(input);
}

export async function persistKronosSession(state: KronosExtinctionState): Promise<void> {
  const envelope = serializeSessionRecord({
    sessionId: KRONOS_SESSION_ID,
    modeId: 'kronos-extinction',
    ruleset: 'official',
    updatedAtIso: new Date().toISOString(),
    payload: { kronos: state },
  });
  await saveEnvelopeToIdb(envelope);
}

export async function loadSavedKronosSession(): Promise<KronosExtinctionState | null> {
  try {
    const all = await listEnvelopesFromIdb();
    for (const raw of all) {
      try {
        const record = parseSessionRecord(raw);
        if (record.sessionId === KRONOS_SESSION_ID && record.payload.kronos) {
          return record.payload.kronos as KronosExtinctionState;
        }
      } catch {
        // Ignora saves corrompidos
      }
    }
    return null;
  } catch {
    return null;
  }
}
