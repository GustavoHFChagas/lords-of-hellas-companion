import type { HeroSpec } from '../models/entities';
import type { RegionSpec } from '../models/board';
import { HERO_CATALOG } from '../logic/data/heroes';
import { HELLAS_REGIONS } from '../logic/data/boardGraph';
import { COMPANION_MODES_CATALOG, type ModeCatalogEntry } from '../logic/solo/pluginRegistry';

export type { ModeCatalogEntry };

export interface HubViewModel {
  readonly modes: readonly ModeCatalogEntry[];
  readonly heroes: readonly HeroSpec[];
  readonly totalRegions: number;
  readonly baseRegions: number;
  readonly expansionRegions: number;
  readonly regionsByModule: {
    readonly base: readonly RegionSpec[];
    readonly atlantis: readonly RegionSpec[];
    readonly troad: readonly RegionSpec[];
  };
}

export function buildHubViewModel(): HubViewModel {
  const base = HELLAS_REGIONS.filter((r) => r.module === 'base');
  const atlantis = HELLAS_REGIONS.filter((r) => r.module === 'atlantis');
  const troad = HELLAS_REGIONS.filter((r) => r.module === 'troad');

  return {
    modes: COMPANION_MODES_CATALOG,
    heroes: HERO_CATALOG,
    totalRegions: HELLAS_REGIONS.length,
    baseRegions: base.length,
    expansionRegions: atlantis.length + troad.length,
    regionsByModule: { base, atlantis, troad },
  };
}
