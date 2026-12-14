import type { RngPort } from '../../models/rng';
import type { SoloModePlugin } from '../../models/soloPlugin';

export interface AgonStubState {
  readonly round: number;
  readonly archonCount: number;
}

export type AgonStubAction = { readonly type: 'ADVANCE_ROUND' };

export interface AgonStubConfig {
  readonly archonCount?: number;
}

export const agonArchonsPlugin: SoloModePlugin<AgonStubState, AgonStubAction, AgonStubConfig> = {
  id: 'agon-archons',
  name: 'AGÔN: A Guerra dos Arcontes',
  subtitle: 'Novo Modo Solo (3–4 facções disputando todas as 4 condições de vitória)',
  rulesetDependency: 'any',
  supportsCoop: false,
  mapSide: 'standard',
  status: 'planned',

  createInitialState(config: AgonStubConfig, _rng: RngPort): AgonStubState {
    void _rng;
    return {
      round: 1,
      archonCount: config.archonCount ?? 2,
    };
  },

  reduce(state: AgonStubState, action: AgonStubAction, _rng: RngPort): AgonStubState {
    void _rng;
    if (action.type === 'ADVANCE_ROUND') {
      return { ...state, round: state.round + 1 };
    }
    return state;
  },

  evaluateOutcome(): { readonly status: 'ongoing' } {
    return { status: 'ongoing' };
  },

  getCurrentDirectives(state: AgonStubState) {
    return [
      {
        id: `agon-round-${state.round}`,
        title: `Rodada ${state.round} — Slot AGÔN pronto para integração`,
        description: `Motor preparado para ${state.archonCount} Arcontes Rivais (Oráculo de Guerra + Alerta de Húbris + Choque de Arcontes).`,
      },
    ];
  },

  getMapOverlay() {
    return { regionBadges: {}, highlightedRegions: [] };
  },
};
