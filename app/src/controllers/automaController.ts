import type { HeroId } from '../models/entities';
import type {
  Automa11Action,
  Automa11State,
  AutomaVpInput,
  AutomaVpResult,
} from '../models/automa11';
import {
  AUTOMA_HERO_TABLE,
  calculateAutomaKingOfKingsVp,
  calculateAutomaPlanningScores,
  steelheartAutomaPlugin,
} from '../logic/solo/automa11/automaEngine';
import { createCryptoSeed, createSeededRng } from '../diplomat/rng_out';

export { AUTOMA_HERO_TABLE };

export function startAutoma11Session(heroId: HeroId = 'leonidas'): Automa11State {
  return steelheartAutomaPlugin.createInitialState(
    { heroId },
    createSeededRng(createCryptoSeed()),
  );
}

export function dispatchAutoma11Action(
  state: Automa11State,
  action: Automa11Action,
): Automa11State {
  return steelheartAutomaPlugin.reduce(state, action, createSeededRng(createCryptoSeed()));
}

export function previewAutoma11Scores(state: Automa11State) {
  return calculateAutomaPlanningScores(state.heroId, state.priorities, state.inputs);
}

export function computeAutomaVp(input: AutomaVpInput): AutomaVpResult {
  return calculateAutomaKingOfKingsVp(input);
}
