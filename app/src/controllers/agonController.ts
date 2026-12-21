import type { RegionSpec } from '../models/board';
import type { MonumentBoardState, PlayerColor, RegionBoardState } from '../models/competitive';
import type { HeroId, MonsterSpec } from '../models/entities';
import type {
  AgonAction,
  AgonDuelDecisionInput,
  AgonDuelDecisionResult,
  AgonHubrisEvaluation,
  AgonMapHighlight,
  AgonState,
} from '../models/agon';
import type { SoloOutcome } from '../models/soloPlugin';
import {
  AGON_DOCTRINES,
  AGON_HERO_SIGNATURES,
  AGON_ORACLE_DECK,
  AGON_RULES_CHAPTERS,
  agonArchonsPlugin,
  decideArchonDuelCard,
  evaluateAutoHubris,
  generateRandomAgonRoster,
  getAgonTargetHighlights,
  type AgonArchonSetupChoice,
  type AgonSetupConfig,
} from '../logic/solo/frente3Slot';
import { getActiveRegionsForMatch, LAND_META } from '../logic/data/boardGraph';
import { MONSTER_CATALOG } from '../logic/data/monsters';
import { parseSessionRecord, serializeSessionRecord } from '../adapters/saveAdapter';
import { listEnvelopesFromIdb, saveEnvelopeToIdb } from '../diplomat/storage_out';
import { createCryptoSeed, createSeededRng } from '../diplomat/rng_out';

export type { AgonArchonSetupChoice, AgonSetupConfig };
export { AGON_DOCTRINES, AGON_HERO_SIGNATURES, AGON_ORACLE_DECK, AGON_RULES_CHAPTERS };

export function rollRandomAgonRoster(
  archonCount: 1 | 2 | 3 | 4,
  excludedHeroId?: HeroId,
): readonly AgonArchonSetupChoice[] {
  return generateRandomAgonRoster(archonCount, createSeededRng(createCryptoSeed()), excludedHeroId);
}

const AGON_SESSION_ID = 'agon-archons-active-session';
const ARCHON_FALLBACK_COLORS: readonly PlayerColor[] = ['red', 'yellow', 'green', 'purple', 'orange'];

export interface AgonMapBoardProjection {
  readonly activeRegions: readonly RegionSpec[];
  readonly landMeta: typeof LAND_META;
  readonly monsters: readonly MonsterSpec[];
  readonly boardState: {
    readonly players: readonly { readonly id: string; readonly name: string; readonly color: PlayerColor }[];
    readonly regions: Readonly<Record<string, RegionBoardState>>;
    readonly monuments: Readonly<Record<string, MonumentBoardState>>;
  };
}

function normalizeLegacyAgonState(raw: AgonState): AgonState {
  const useAtlantisMap = raw.useAtlantisMap ?? false;
  const useTroyMap = raw.useTroyMap ?? false;
  const active = getActiveRegionsForMatch(3, [], useAtlantisMap, useTroyMap);
  const existingRegions = raw.regions ?? {};
  const regions: Record<string, RegionBoardState> = {};
  for (const r of active) {
    regions[r.id] = existingRegions[r.id] ?? {
      ownerPlayerId: null,
      hoplites: 0,
      fortified: false,
      hasTemple: false,
      monsterId: null,
      hasQuest: false,
    };
  }

  const baseLevel = raw.ruleset === 'up-3.2' ? 0 : 1;
  const monuments: Record<string, MonumentBoardState> =
    raw.monuments && Object.keys(raw.monuments).length > 0
      ? { ...raw.monuments }
      : {
          zeus: { id: 'zeus', regionId: 'thessaly', level: baseLevel, priestsPlaced: 0, activated: false, activatedByPlayerId: null, activationTokensLeft: 3 },
          athena: { id: 'athena', regionId: 'attica', level: baseLevel, priestsPlaced: 0, activated: false, activatedByPlayerId: null, activationTokensLeft: 3 },
          hermes: { id: 'hermes', regionId: 'acarnania', level: baseLevel, priestsPlaced: 0, activated: false, activatedByPlayerId: null, activationTokensLeft: 3 },
        };

  return {
    ...raw,
    useAtlantisMap,
    useTroyMap,
    playerColor: raw.playerColor ?? 'blue',
    playerLandsControlled: raw.playerLandsControlled ?? 0,
    playerTemplesControlled: raw.playerTemplesControlled ?? 0,
    playerMonstersSlain: raw.playerMonstersSlain ?? 0,
    hubrisAutoMode: raw.hubrisAutoMode ?? true,
    archons: raw.archons.map((a, idx) => ({
      ...a,
      color: a.color ?? ARCHON_FALLBACK_COLORS[idx] ?? 'red',
    })),
    regions,
    monuments,
  };
}

export function computeAgonTargetHighlights(
  state: AgonState,
  archonId?: string,
): AgonMapHighlight {
  return getAgonTargetHighlights(normalizeLegacyAgonState(state), archonId);
}

export function evaluateAgonAutoHubris(state: AgonState): AgonHubrisEvaluation {
  return evaluateAutoHubris(normalizeLegacyAgonState(state));
}

export function projectAgonMapViewModel(state: AgonState): AgonMapBoardProjection {
  const normalized = normalizeLegacyAgonState(state);
  const activeRegions = getActiveRegionsForMatch(
    3,
    [],
    normalized.useAtlantisMap,
    normalized.useTroyMap,
  );
  const players = [
    { id: 'human-player', name: 'Você (Herói)', color: normalized.playerColor },
    ...normalized.archons.map((a) => ({
      id: a.id,
      name: a.name,
      color: a.color,
    })),
  ];

  return {
    activeRegions,
    landMeta: LAND_META,
    monsters: MONSTER_CATALOG,
    boardState: {
      players,
      regions: normalized.regions,
      monuments: normalized.monuments,
    },
  };
}

export function startNewAgonSession(config: AgonSetupConfig): AgonState {
  const seed = createCryptoSeed();
  return agonArchonsPlugin.createInitialState(
    { ...config, sessionId: `agon-${seed.toString(16)}` },
    createSeededRng(seed),
  );
}

export function dispatchAgonAction(state: AgonState, action: AgonAction): AgonState {
  const safeState = normalizeLegacyAgonState(state);
  return agonArchonsPlugin.reduce(safeState, action, createSeededRng(createCryptoSeed()));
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
          return normalizeLegacyAgonState(record.payload.agon as AgonState);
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
