import type { LandId } from '../../models/board';
import type { CompetitiveMatchState, PlayerVictoryProgress } from '../../models/competitive';
import { getActiveRegionsForMatch } from '../data/boardGraph';

export function evaluateCompetitiveVictory(
  state: CompetitiveMatchState,
): readonly PlayerVictoryProgress[] {
  const activeRegions = getActiveRegionsForMatch(
    state.playerCount,
    state.expansions,
    state.useAtlantisMap,
    state.useTroyMap,
  );

  // Agrupa regiões ativas por Land
  const regionsByLand = new Map<LandId, string[]>();
  for (const region of activeRegions) {
    const list = regionsByLand.get(region.land) ?? [];
    list.push(region.id);
    regionsByLand.set(region.land, list);
  }

  const landsTarget = state.playerCount === 2 ? 3 : 2;
  const templesTarget = state.playerCount === 2 && state.ruleset === 'up-3.2' ? 4 : 5;
  const monstersTarget = 3;
  const kingOfKingsEnabled = !(state.playerCount === 2 && state.ruleset === 'official');

  // Encontra o primeiro monumento ativado (King of Kings)
  const activatedMonument = Object.values(state.monuments).find((m) => m.activated) ?? null;

  return state.players.map((player) => {
    const controlledLandIds: LandId[] = [];

    for (const [landId, regionIds] of regionsByLand.entries()) {
      // Regra Oficial 3p: Blue Land não conta para a condição de vitória de 2 Lands
      if (state.playerCount === 3 && state.ruleset === 'official' && landId === 'blue') {
        continue;
      }

      const controlsAll =
        regionIds.length > 0 &&
        regionIds.every((regId) => state.regions[regId]?.ownerPlayerId === player.id);

      if (controlsAll) {
        controlledLandIds.push(landId);
      }
    }

    let templesControlled = 0;
    for (const region of activeRegions) {
      const regState = state.regions[region.id];
      if (!regState) continue;
      // Inner Circle (The Factory) conta como Templo quando controlado!
      const countsAsTemple = regState.hasTemple || region.id === 'inner-circle';
      if (countsAsTemple && regState.ownerPlayerId === player.id) {
        templesControlled += 1;
      }
    }

    const activatedOwnerId = activatedMonument
      ? (state.regions[activatedMonument.regionId]?.ownerPlayerId ?? null)
      : null;

    const controlsActivatedMonument =
      kingOfKingsEnabled && activatedMonument !== null && activatedOwnerId === player.id;

    // UP 3.2: se ninguém controlar a Região ao fim dos 3 tokens, vence quem ativou o Monumento!
    const up32ActivatorTiebreakWin =
      kingOfKingsEnabled &&
      state.ruleset === 'up-3.2' &&
      activatedMonument !== null &&
      activatedMonument.activationTokensLeft <= 0 &&
      activatedOwnerId === null &&
      activatedMonument.activatedByPlayerId === player.id;

    const kingOfKingsWon =
      (controlsActivatedMonument &&
        activatedMonument !== null &&
        activatedMonument.activationTokensLeft <= 0) ||
      up32ActivatorTiebreakWin;

    let winCondition: PlayerVictoryProgress['winCondition'] = null;
    if (kingOfKingsWon) {
      winCondition = 'king-of-kings';
    } else if (controlledLandIds.length >= landsTarget) {
      winCondition = 'lands';
    } else if (templesControlled >= templesTarget) {
      winCondition = 'temples';
    } else if (player.monstersSlain >= monstersTarget) {
      winCondition = 'monsters';
    }

    const isThreateningWin =
      winCondition === null &&
      (controlledLandIds.length >= landsTarget - 1 ||
        templesControlled >= templesTarget - 1 ||
        player.monstersSlain >= monstersTarget - 1 ||
        (controlsActivatedMonument && (activatedMonument?.activationTokensLeft ?? 3) <= 1));

    return {
      playerId: player.id,
      playerName: player.name,
      color: player.color,
      landsControlled: controlledLandIds.length,
      landsTarget,
      controlledLandIds,
      templesControlled,
      templesTarget,
      monstersSlain: player.monstersSlain,
      monstersTarget,
      kingOfKingsActive: controlsActivatedMonument,
      kingOfKingsTurnsLeft: controlsActivatedMonument
        ? (activatedMonument?.activationTokensLeft ?? null)
        : null,
      isWinner: winCondition !== null,
      winCondition,
      isThreateningWin,
    };
  });
}
