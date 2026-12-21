import type { AgonState } from '../models/agon';
import type {
  AgonCampaignAction,
  AgonCampaignSetupConfig,
  AgonCampaignState,
  AgonCampaignSummaryScore,
} from '../models/agonCampaign';
import {
  AGON_CAMPAIGN_DECREES,
  AGON_CAMPAIGN_RELICS,
  AGON_NEMESIS_TRAITS,
  applyCampaignScarsToAgonState,
  buildAgonSetupForCurrentAct,
  createInitialAgonCampaign,
  evaluateAgonCampaignScore,
  getDecreeForAct,
  getEffectiveActDifficulty,
  reduceAgonCampaign,
} from '../logic/solo/frente3Slot/campaignEngine';
import { agonArchonsPlugin } from '../logic/solo/frente3Slot';
import { parseSessionRecord, serializeSessionRecord } from '../adapters/saveAdapter';
import { listEnvelopesFromIdb, saveEnvelopeToIdb } from '../diplomat/storage_out';
import { createCryptoSeed, createSeededRng } from '../diplomat/rng_out';

export {
  AGON_CAMPAIGN_DECREES,
  AGON_CAMPAIGN_RELICS,
  AGON_NEMESIS_TRAITS,
  getDecreeForAct,
  getEffectiveActDifficulty,
};

const AGON_CAMPAIGN_SESSION_ID = 'agon-campaign-active-session';

export function startNewAgonCampaign(config: AgonCampaignSetupConfig): AgonCampaignState {
  const seed = createCryptoSeed();
  return createInitialAgonCampaign(
    { ...config, campaignId: `agon-chronicle-${seed.toString(16)}` },
    createSeededRng(seed),
  );
}

export function dispatchAgonCampaignAction(
  state: AgonCampaignState,
  action: AgonCampaignAction,
): AgonCampaignState {
  return reduceAgonCampaign(state, action, createSeededRng(createCryptoSeed()));
}

export function getAgonCampaignScore(state: AgonCampaignState): AgonCampaignSummaryScore {
  return evaluateAgonCampaignScore(state);
}

/** Cria a sessão tática do AGÔN para o Ato atual já com Nemesis, Dificuldade e Cicatrizes no Mapa Real */
export function launchAgonMatchForCurrentAct(campaign: AgonCampaignState): {
  readonly nextCampaign: AgonCampaignState;
  readonly matchState: AgonState;
} {
  const seed = createCryptoSeed();
  const rng = createSeededRng(seed);
  const setup = buildAgonSetupForCurrentAct(campaign);
  const rawMatch = agonArchonsPlugin.createInitialState(setup, rng);
  const scarredMatch = applyCampaignScarsToAgonState(rawMatch, campaign);
  const nextCampaign = reduceAgonCampaign(campaign, { type: 'MARK_ACT_LAUNCHED' }, rng);
  return { nextCampaign, matchState: scarredMatch };
}

export async function persistAgonCampaign(state: AgonCampaignState): Promise<void> {
  const envelope = serializeSessionRecord({
    sessionId: AGON_CAMPAIGN_SESSION_ID,
    modeId: 'agon-archons',
    ruleset: state.ruleset,
    updatedAtIso: new Date().toISOString(),
    payload: { agonCampaign: state },
  });
  await saveEnvelopeToIdb(envelope);
}

export async function loadSavedAgonCampaign(): Promise<AgonCampaignState | null> {
  try {
    const all = await listEnvelopesFromIdb();
    for (const raw of all) {
      try {
        const record = parseSessionRecord(raw);
        if (record.sessionId === AGON_CAMPAIGN_SESSION_ID && record.payload.agonCampaign) {
          return record.payload.agonCampaign as AgonCampaignState;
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

export function exportAgonCampaignJson(state: AgonCampaignState): string {
  const envelope = serializeSessionRecord({
    sessionId: AGON_CAMPAIGN_SESSION_ID,
    modeId: 'agon-archons',
    ruleset: state.ruleset,
    updatedAtIso: new Date().toISOString(),
    payload: { agonCampaign: state },
  });
  return JSON.stringify(envelope, null, 2);
}

export function importAgonCampaignJson(rawText: string): AgonCampaignState {
  const parsedJson = JSON.parse(rawText) as unknown;
  const record = parseSessionRecord(parsedJson);
  const campaign = record.payload.agonCampaign as AgonCampaignState | undefined;
  if (!campaign || !campaign.campaignId || !Array.isArray(campaign.nemesisRoster)) {
    throw new Error('JSON inválido: não contém uma Crônica do AGÔN válida.');
  }
  return campaign;
}
