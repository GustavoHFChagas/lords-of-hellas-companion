import type {
  BattleResolutionResult,
  BattleSideInput,
  CompetitiveMatchState,
  CompetitivePlayerState,
  CompetitiveSetupConfig,
  RegionBoardState,
  RegularActionId,
  SpecialActionId,
} from '../models/competitive';
import type { MonumentId } from '../models/entities';
import {
  createInitialCompetitiveMatch,
  validateCompetitiveSetup,
  type SetupValidationResult,
} from '../logic/competitive/setupEngine';
import {
  adjustMonumentPriests,
  advanceTempleTrackManual,
  dismissBlessingDraft,
  endPlayerTurn,
  executeBuildMonument,
  toggleRegularAction,
  toggleSetupChecklistItem,
  updatePlayerStats,
  updateRegionState,
  toggleSpecialAction,
} from '../logic/competitive/turnEngine';
import { resolveBattle } from '../logic/competitive/battleEngine';
import {
  evaluateDetailedHunt,
  evaluateHuntProgress,
  rollMonsterDie,
  WEAPON_LABELS,
  WOUND_REWARD_LABELS,
  type DetailedHuntInput,
  type DetailedHuntResult,
  type HuntPreview,
  type MonsterDieResult,
} from '../logic/competitive/huntEngine';
import {
  buildCompetitiveTableViewModel,
  searchCompendium,
  type CompendiumSearchResults,
  type CompetitiveTableViewModel,
} from '../adapters/competitiveVm';
import { parseSessionRecord, serializeSessionRecord } from '../adapters/saveAdapter';
import { listEnvelopesFromIdb, saveEnvelopeToIdb } from '../diplomat/storage_out';
import { createCryptoSeed, createSeededRng } from '../diplomat/rng_out';

export type {
  CompetitiveTableViewModel,
  CompendiumSearchResults,
  SetupValidationResult,
  MonsterDieResult,
  HuntPreview,
  DetailedHuntInput,
  DetailedHuntResult,
};

export { WEAPON_LABELS, WOUND_REWARD_LABELS };

const COMPETITIVE_SESSION_ID = 'competitive-active-match';

export function validateSetup(config: CompetitiveSetupConfig): SetupValidationResult {
  return validateCompetitiveSetup(config);
}

export function startCompetitiveMatch(config: CompetitiveSetupConfig): CompetitiveMatchState {
  const matchId = `loh-${createCryptoSeed().toString(16)}`;
  return createInitialCompetitiveMatch(config, matchId);
}

export function projectCompetitiveViewModel(
  state: CompetitiveMatchState,
): CompetitiveTableViewModel {
  return buildCompetitiveTableViewModel(state);
}

export function queryCompendium(query: string): CompendiumSearchResults {
  return searchCompendium(query);
}

export function applyToggleRegularAction(
  state: CompetitiveMatchState,
  action: RegularActionId,
): CompetitiveMatchState {
  return toggleRegularAction(state, action);
}

export function applyToggleSetupItem(
  state: CompetitiveMatchState,
  itemId: string,
): CompetitiveMatchState {
  return toggleSetupChecklistItem(state, itemId);
}

export function applySpecialAction(
  state: CompetitiveMatchState,
  action: Exclude<SpecialActionId, 'build-monument'>,
): CompetitiveMatchState {
  return toggleSpecialAction(state, action);
}

export function applyBuildMonument(
  state: CompetitiveMatchState,
  monumentId: MonumentId,
): CompetitiveMatchState {
  return executeBuildMonument(state, monumentId);
}

export function applyAdjustMonumentPriests(
  state: CompetitiveMatchState,
  monumentId: MonumentId,
  delta: 1 | -1,
): CompetitiveMatchState {
  return adjustMonumentPriests(state, monumentId, delta);
}

export function applyUpdateRegion(
  state: CompetitiveMatchState,
  regionId: string,
  patch: Partial<RegionBoardState>,
): CompetitiveMatchState {
  return updateRegionState(state, regionId, patch);
}

export function applyAdvanceTempleTrack(state: CompetitiveMatchState): CompetitiveMatchState {
  return advanceTempleTrackManual(state);
}

export function applyDismissBlessingDraft(state: CompetitiveMatchState): CompetitiveMatchState {
  return dismissBlessingDraft(state);
}

export function applyUpdatePlayerStats(
  state: CompetitiveMatchState,
  playerId: string,
  patch: Partial<
    Pick<
      CompetitivePlayerState,
      'leadership' | 'strength' | 'speed' | 'injuries' | 'priestsPool' | 'monstersSlain' | 'gloryTokens'
    >
  >,
): CompetitiveMatchState {
  return updatePlayerStats(state, playerId, patch);
}

export function applyEndTurn(state: CompetitiveMatchState): CompetitiveMatchState {
  return endPlayerTurn(state);
}

export function calculateBattle(
  attacker: BattleSideInput,
  defender: BattleSideInput,
): BattleResolutionResult {
  return resolveBattle(attacker, defender);
}

export function calculateHunt(
  monsterId: string,
  heroStrength: number,
  currentWounds: number,
  newWounds: number,
): HuntPreview | null {
  return evaluateHuntProgress(monsterId, heroStrength, currentWounds, newWounds);
}

export function calculateDetailedHunt(input: DetailedHuntInput): DetailedHuntResult | null {
  return evaluateDetailedHunt(input);
}

export function rollOfficialMonsterDie(): MonsterDieResult {
  const rng = createSeededRng(createCryptoSeed());
  return rollMonsterDie(rng);
}

export async function persistCompetitiveMatch(state: CompetitiveMatchState): Promise<void> {
  const envelope = serializeSessionRecord({
    sessionId: COMPETITIVE_SESSION_ID,
    modeId: 'competitive',
    ruleset: state.ruleset,
    updatedAtIso: new Date().toISOString(),
    payload: { match: state },
  });
  await saveEnvelopeToIdb(envelope);
}

function normalizeLegacyMatchState(raw: CompetitiveMatchState): CompetitiveMatchState {
  return {
    ...raw,
    useAtlantisMap: raw.useAtlantisMap ?? raw.playerCount >= 5,
    useTroyMap: raw.useTroyMap ?? raw.playerCount >= 6,
    optionalModules: raw.optionalModules ?? [],
    selectedMonsterIds: raw.selectedMonsterIds ?? [],
    selectedQuests: raw.selectedQuests ?? [],
  };
}

export async function loadSavedCompetitiveMatch(): Promise<CompetitiveMatchState | null> {
  try {
    const all = await listEnvelopesFromIdb();
    for (const raw of all) {
      try {
        const record = parseSessionRecord(raw);
        if (record.sessionId === COMPETITIVE_SESSION_ID && record.payload.match) {
          return normalizeLegacyMatchState(record.payload.match as CompetitiveMatchState);
        }
      } catch {
        // Ignora saves incompatíveis/corrompidos sem travar o app
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function exportMatchJson(state: CompetitiveMatchState): string {
  const envelope = serializeSessionRecord({
    sessionId: COMPETITIVE_SESSION_ID,
    modeId: 'competitive',
    ruleset: state.ruleset,
    updatedAtIso: new Date().toISOString(),
    payload: { match: state },
  });
  return JSON.stringify(envelope, null, 2);
}

export function importMatchJson(jsonText: string): CompetitiveMatchState {
  const parsedRaw: unknown = JSON.parse(jsonText);
  const record = parseSessionRecord(parsedRaw);
  if (!record.payload.match) {
    throw new Error('Arquivo JSON não contém estado de partida competitiva.');
  }
  return normalizeLegacyMatchState(record.payload.match as CompetitiveMatchState);
}
