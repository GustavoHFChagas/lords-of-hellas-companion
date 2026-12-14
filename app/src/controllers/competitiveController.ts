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
import type { RulesetId } from '../models/ruleset';
import type { Up32ActiveGodGuide, Up32MarketState } from '../models/up32';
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
  executeActivateMonument,
  executeBuildMonument,
  toggleRegularAction,
  toggleSetupChecklistItem,
  updatePlayerStats,
  updateRegionState,
  toggleSpecialAction,
} from '../logic/competitive/turnEngine';
import {
  claimUp32BlessingSlot,
  completeUp32Quest,
  drawUp32Event,
  exhaustUnclaimedUp32Blessings,
  getUp32QuestRegionDisplay,
  markUp32MonsterSlain,
  refillUp32EventMarket,
  refreshUp32MarketOnBuild,
  revealNextUp32Quest,
} from '../logic/competitive/up32DeckEngine';
import {
  UP32_ACTIVE_GODS,
  UP32_MONSTER_LEVELS,
  UP32_REMOVED_ARTIFACTS,
  UP32_REMOVED_BLESSINGS,
} from '../logic/data/up32Catalog';
import { filterUp32Diffs, type DiffCategoryFilter } from '../logic/rules/diffEngine';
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
  DiffCategoryFilter,
  Up32ActiveGodGuide,
  Up32MarketState,
};

export {
  WEAPON_LABELS,
  WOUND_REWARD_LABELS,
  UP32_ACTIVE_GODS,
  UP32_MONSTER_LEVELS,
  UP32_REMOVED_ARTIFACTS,
  UP32_REMOVED_BLESSINGS,
  getUp32QuestRegionDisplay,
};

const COMPETITIVE_SESSION_ID = 'competitive-active-match';

export function queryUp32Diffs(category: DiffCategoryFilter, query: string) {
  return filterUp32Diffs(category, query);
}

export function validateSetup(config: CompetitiveSetupConfig): SetupValidationResult {
  return validateCompetitiveSetup(config);
}

export function startCompetitiveMatch(config: CompetitiveSetupConfig): CompetitiveMatchState {
  const seed = createCryptoSeed();
  const matchId = `loh-${seed.toString(16)}`;
  return createInitialCompetitiveMatch(config, matchId, createSeededRng(seed));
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

export function applyActivateMonument(
  state: CompetitiveMatchState,
  monumentId: MonumentId,
): CompetitiveMatchState {
  return executeActivateMonument(state, monumentId);
}

export function applyUp32DrawEvent(
  state: CompetitiveMatchState,
  source: 'faceup-0' | 'faceup-1' | 'deck',
): CompetitiveMatchState {
  if (!state.up32Market) return state;
  const rng = createSeededRng(createCryptoSeed());
  const nextMarket = drawUp32Event(state.up32Market, source, rng);
  const summary = nextMarket.lastResolvedEvent?.summary ?? 'Evento UP 3.2 resolvido.';
  return {
    ...state,
    up32Market: nextMarket,
    eventLog: [`[UP 3.2 Evento] ${summary}`, ...state.eventLog].slice(0, 60),
  };
}

export function applyUp32RefillMarket(state: CompetitiveMatchState): CompetitiveMatchState {
  if (!state.up32Market) return state;
  const rng = createSeededRng(createCryptoSeed());
  return {
    ...state,
    up32Market: refillUp32EventMarket(state.up32Market, rng),
  };
}

export function applyUp32RefreshOnBuild(state: CompetitiveMatchState): CompetitiveMatchState {
  if (!state.up32Market) return state;
  const rng = createSeededRng(createCryptoSeed());
  return {
    ...state,
    up32Market: refreshUp32MarketOnBuild(state.up32Market, rng),
    eventLog: ['[UP 3.2] Mercado Face-Up renovado após Build Monument.', ...state.eventLog].slice(0, 60),
  };
}

export function applyUp32CompleteQuest(
  state: CompetitiveMatchState,
  questId: string,
): CompetitiveMatchState {
  if (!state.up32Market) return state;
  return {
    ...state,
    up32Market: completeUp32Quest(state.up32Market, questId),
    eventLog: [`[UP 3.2] Quest concluída (${questId}).`, ...state.eventLog].slice(0, 60),
  };
}

export function applyUp32RevealQuest(state: CompetitiveMatchState): CompetitiveMatchState {
  if (!state.up32Market) return state;
  return {
    ...state,
    up32Market: revealNextUp32Quest(state.up32Market),
  };
}

export function applyUp32MarkMonsterSlain(
  state: CompetitiveMatchState,
  monsterId: string,
): CompetitiveMatchState {
  if (!state.up32Market) return state;
  return {
    ...state,
    up32Market: markUp32MonsterSlain(state.up32Market, monsterId),
  };
}

export function applyUp32ClaimBlessing(
  state: CompetitiveMatchState,
  godId: MonumentId,
  slotIndex: number,
): CompetitiveMatchState {
  if (!state.up32Market) return state;
  return {
    ...state,
    up32Market: claimUp32BlessingSlot(state.up32Market, godId, slotIndex),
  };
}

export function applyUp32ExhaustBlessings(state: CompetitiveMatchState): CompetitiveMatchState {
  if (!state.up32Market) return state;
  return {
    ...state,
    up32Market: exhaustUnclaimedUp32Blessings(state.up32Market),
    eventLog: [
      '[UP 3.2] Blessings não escolhidas marcadas como Exaustas (+1 Combat Card ao escolher).',
      ...state.eventLog,
    ].slice(0, 60),
  };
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
  ruleset: RulesetId = 'official',
): BattleResolutionResult {
  return resolveBattle(attacker, defender, ruleset);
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
