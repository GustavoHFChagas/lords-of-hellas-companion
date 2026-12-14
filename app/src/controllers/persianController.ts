import type {
  PersianAction,
  PersianBattleInput,
  PersianBattleResult,
  PersianCampaignState,
} from '../models/persianCampaign';
import type { SoloOutcome } from '../models/soloPlugin';
import {
  calculatePersianBattle,
  persianInvasionPlugin,
} from '../logic/solo/persianInvasion/persianEngine';
import {
  ACT1_AFTERMATH_STEPS,
  PERSIAN_LANDS,
  PROLOGUE_TABLE_B_QUESTS,
  SOLO_FAQ_ENTRIES,
  VANGUARD_PATH,
} from '../logic/data/persianScripts';
import { parseSessionRecord, serializeSessionRecord } from '../adapters/saveAdapter';
import { listEnvelopesFromIdb, saveEnvelopeToIdb } from '../diplomat/storage_out';
import { createCryptoSeed, createSeededRng } from '../diplomat/rng_out';

export {
  ACT1_AFTERMATH_STEPS,
  PERSIAN_LANDS,
  PROLOGUE_TABLE_B_QUESTS,
  SOLO_FAQ_ENTRIES,
  VANGUARD_PATH,
};

const PERSIAN_SESSION_ID = 'persian-invasion-active-campaign';

export function startNewPersianCampaign(): PersianCampaignState {
  const seed = createCryptoSeed();
  return persianInvasionPlugin.createInitialState(
    { campaignId: `persia-${seed.toString(16)}` },
    createSeededRng(seed),
  );
}

export function dispatchPersianAction(
  state: PersianCampaignState,
  action: PersianAction,
): PersianCampaignState {
  const rng = createSeededRng(createCryptoSeed());
  return persianInvasionPlugin.reduce(state, action, rng);
}

export function getPersianOutcome(state: PersianCampaignState): SoloOutcome {
  return persianInvasionPlugin.evaluateOutcome(state);
}

export function resolvePersianBattle(input: PersianBattleInput): PersianBattleResult {
  return calculatePersianBattle(input);
}

export async function persistPersianCampaign(state: PersianCampaignState): Promise<void> {
  const envelope = serializeSessionRecord({
    sessionId: PERSIAN_SESSION_ID,
    modeId: 'persian-invasion',
    ruleset: 'official',
    updatedAtIso: new Date().toISOString(),
    payload: { campaign: state },
  });
  await saveEnvelopeToIdb(envelope);
}

export async function loadSavedPersianCampaign(): Promise<PersianCampaignState | null> {
  try {
    const all = await listEnvelopesFromIdb();
    for (const raw of all) {
      try {
        const record = parseSessionRecord(raw);
        if (record.sessionId === PERSIAN_SESSION_ID && record.payload.campaign) {
          return record.payload.campaign as PersianCampaignState;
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

export function exportPersianCampaignJson(state: PersianCampaignState): string {
  const envelope = serializeSessionRecord({
    sessionId: PERSIAN_SESSION_ID,
    modeId: 'persian-invasion',
    ruleset: 'official',
    updatedAtIso: new Date().toISOString(),
    payload: { campaign: state },
  });
  return JSON.stringify(envelope, null, 2);
}

export function importPersianCampaignJson(jsonText: string): PersianCampaignState {
  const parsedRaw: unknown = JSON.parse(jsonText);
  const record = parseSessionRecord(parsedRaw);
  if (!record.payload.campaign) {
    throw new Error('Arquivo JSON não contém save da Campanha Persa.');
  }
  return record.payload.campaign as PersianCampaignState;
}
