import type {
  AgonAction,
  AgonDuelDecisionInput,
  AgonDuelDecisionResult,
  AgonState,
} from '../models/agon';
import type { SoloOutcome } from '../models/soloPlugin';
import {
  AGON_DOCTRINES,
  AGON_HERO_SIGNATURES,
  AGON_ORACLE_DECK,
  agonArchonsPlugin,
  decideArchonDuelCard,
  type AgonSetupConfig,
} from '../logic/solo/frente3Slot';
import { parseSessionRecord, serializeSessionRecord } from '../adapters/saveAdapter';
import { listEnvelopesFromIdb, saveEnvelopeToIdb } from '../diplomat/storage_out';
import { createCryptoSeed, createSeededRng } from '../diplomat/rng_out';

export { AGON_DOCTRINES, AGON_HERO_SIGNATURES, AGON_ORACLE_DECK };

const AGON_SESSION_ID = 'agon-archons-active-session';

export function startNewAgonSession(config: AgonSetupConfig): AgonState {
  const seed = createCryptoSeed();
  return agonArchonsPlugin.createInitialState(
    { ...config, sessionId: `agon-${seed.toString(16)}` },
    createSeededRng(seed),
  );
}

export function dispatchAgonAction(state: AgonState, action: AgonAction): AgonState {
  return agonArchonsPlugin.reduce(state, action, createSeededRng(createCryptoSeed()));
}

export function getAgonOutcome(state: AgonState): SoloOutcome {
  return agonArchonsPlugin.evaluateOutcome(state);
}

export function evaluateArchonDuel(input: AgonDuelDecisionInput): AgonDuelDecisionResult {
  return decideArchonDuelCard(input);
}

export async function persistAgonSession(state: AgonState): Promise<void> {
  const envelope = serializeSessionRecord({
    sessionId: AGON_SESSION_ID,
    modeId: 'agon-archons',
    ruleset: state.ruleset,
    updatedAtIso: new Date().toISOString(),
    payload: { agon: state },
  });
  await saveEnvelopeToIdb(envelope);
}

export async function loadSavedAgonSession(): Promise<AgonState | null> {
  try {
    const all = await listEnvelopesFromIdb();
    for (const raw of all) {
      try {
        const record = parseSessionRecord(raw);
        if (record.sessionId === AGON_SESSION_ID && record.payload.agon) {
          return record.payload.agon as AgonState;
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
