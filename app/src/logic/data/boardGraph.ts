import type { LandId, RegionSpec } from '../../models/board';

export const LAND_META: Readonly<
  Record<LandId, { readonly name: string; readonly color: string; readonly stroke: string }>
> = {
  red: { name: 'Red Land (Norte)', color: '#991B1B', stroke: '#F87171' },
  yellow: { name: 'Yellow Land (Oeste)', color: '#A16207', stroke: '#FACC15' },
  blue: { name: 'Blue Land (Ática)', color: '#1E40AF', stroke: '#60A5FA' },
  green: { name: 'Green Land (Peloponeso)', color: '#166534', stroke: '#4ADE80' },
  gray: { name: 'Gray/Brown Land (Esparta & Creta)', color: '#78350F', stroke: '#F59E0B' },
  atlantis: { name: 'Atlantis (5p)', color: '#6B21A8', stroke: '#C084FC' },
  troad: { name: 'Troad / Troy (6p)', color: '#3F3F46', stroke: '#E4E4E7' },
};

/**
 * Grafo oficial das 26 Regiões de Hellas com populações e coordenadas exatas
 * calibradas sobre o tabuleiro real `hellas-board-full.webp` (viewBox 1000 x 1000).
 */
export const HELLAS_REGIONS: readonly RegionSpec[] = [
  // Red Land (Base — Norte)
  {
    id: 'epirus',
    name: 'Epirus',
    land: 'red',
    module: 'base',
    population: 2,
    hasCity: false,
    hasShrine: true,
    adjacentTo: ['macedonia', 'thessaly', 'acarnania'],
    x: 145,
    y: 285,
  },
  {
    id: 'macedonia',
    name: 'Macedonia',
    land: 'red',
    module: 'base',
    population: 2,
    hasCity: true,
    hasShrine: false,
    adjacentTo: ['epirus', 'thessaly', 'chalkidiki'],
    x: 295,
    y: 195,
  },
  {
    id: 'chalkidiki',
    name: 'Chalkidiki',
    land: 'red',
    module: 'base',
    population: 4,
    hasCity: true,
    hasShrine: true,
    hasPort: true,
    adjacentTo: ['macedonia', 'thessaly', 'lesbos'],
    seaTrailsTo: ['lesbos'],
    x: 525,
    y: 195,
  },
  {
    id: 'thessaly',
    name: 'Thessaly',
    land: 'red',
    module: 'base',
    population: 4,
    hasCity: true,
    hasShrine: false,
    hasMonumentSlot: 'zeus',
    adjacentTo: ['epirus', 'macedonia', 'chalkidiki', 'aetolia', 'locris', 'euboea'],
    x: 290,
    y: 285,
  },

  // Yellow Land (Base — Oeste)
  {
    id: 'acarnania',
    name: 'Acarnania',
    land: 'yellow',
    module: 'base',
    population: 4,
    hasCity: true,
    hasShrine: true,
    hasPort: true,
    hasMonumentSlot: 'hermes',
    adjacentTo: ['epirus', 'aetolia', 'achaea'],
    x: 95,
    y: 405,
  },
  {
    id: 'aetolia',
    name: 'Aetolia',
    land: 'yellow',
    module: 'base',
    population: 2,
    hasCity: false,
    hasShrine: true,
    adjacentTo: ['acarnania', 'thessaly', 'locris', 'phocis', 'achaea'],
    x: 210,
    y: 455,
  },
  {
    id: 'locris',
    name: 'Locris',
    land: 'yellow',
    module: 'base',
    population: 2,
    hasCity: true,
    hasShrine: false,
    adjacentTo: ['thessaly', 'aetolia', 'phocis', 'boeotia', 'euboea'],
    x: 320,
    y: 425,
  },
  {
    id: 'phocis',
    name: 'Phocis',
    land: 'yellow',
    module: 'base',
    population: 5,
    hasCity: false,
    hasShrine: true,
    adjacentTo: ['aetolia', 'locris', 'boeotia', 'corinthia', 'achaea'],
    x: 415,
    y: 465,
  },

  // Blue Land (Base — Centro / Ática)
  {
    id: 'euboea',
    name: 'Euboea',
    land: 'blue',
    module: 'base',
    population: 2,
    hasCity: true,
    hasShrine: false,
    adjacentTo: ['thessaly', 'locris', 'boeotia', 'attica', 'lesbos'],
    seaTrailsTo: ['lesbos', 'boeotia'],
    x: 635,
    y: 385,
  },
  {
    id: 'boeotia',
    name: 'Boeotia',
    land: 'blue',
    module: 'base',
    population: 2,
    hasCity: true,
    hasShrine: false,
    hasPort: true,
    adjacentTo: ['locris', 'phocis', 'euboea', 'corinthia', 'attica'],
    seaTrailsTo: ['euboea'],
    x: 490,
    y: 560,
  },
  {
    id: 'corinthia',
    name: 'Corinthia',
    land: 'blue',
    module: 'base',
    population: 2,
    hasCity: false,
    hasShrine: true,
    adjacentTo: ['phocis', 'boeotia', 'attica', 'achaea', 'arcadia', 'argolis'],
    x: 410,
    y: 650,
  },
  {
    id: 'attica',
    name: 'Attica',
    land: 'blue',
    module: 'base',
    population: 5,
    hasCity: true,
    hasShrine: true,
    hasMonumentSlot: 'athena',
    adjacentTo: ['euboea', 'boeotia', 'corinthia', 'argolis', 'ionia'],
    seaTrailsTo: ['ionia'],
    x: 535,
    y: 650,
  },

  // Green Land (Base — Peloponeso)
  {
    id: 'achaea',
    name: 'Achaea',
    land: 'green',
    module: 'base',
    population: 2,
    hasCity: true,
    hasShrine: false,
    adjacentTo: ['acarnania', 'aetolia', 'phocis', 'corinthia', 'elis', 'arcadia'],
    x: 245,
    y: 635,
  },
  {
    id: 'elis',
    name: 'Elis',
    land: 'green',
    module: 'base',
    population: 4,
    hasCity: true,
    hasShrine: true,
    adjacentTo: ['achaea', 'arcadia', 'messenia', 'north-atlantis'],
    seaTrailsTo: ['north-atlantis'],
    x: 165,
    y: 720,
  },
  {
    id: 'arcadia',
    name: 'Arcadia',
    land: 'green',
    module: 'base',
    population: 2,
    hasCity: true,
    hasShrine: false,
    adjacentTo: ['achaea', 'corinthia', 'argolis', 'laconia', 'messenia', 'elis'],
    x: 275,
    y: 795,
  },
  {
    id: 'messenia',
    name: 'Messenia',
    land: 'green',
    module: 'base',
    population: 3,
    hasCity: false,
    hasShrine: true,
    hasPort: true,
    hasMonumentSlot: 'messenia',
    adjacentTo: ['elis', 'arcadia', 'laconia', 'south-atlantis'],
    seaTrailsTo: ['south-atlantis'],
    x: 195,
    y: 860,
  },

  // Gray/Brown Land (Base — Esparta & Creta)
  {
    id: 'argolis',
    name: 'Argolis',
    land: 'gray',
    module: 'base',
    population: 3,
    hasCity: true,
    hasShrine: false,
    adjacentTo: ['corinthia', 'attica', 'arcadia', 'laconia', 'crete'],
    seaTrailsTo: ['crete'],
    x: 440,
    y: 725,
  },
  {
    id: 'laconia',
    name: 'Laconia (Sparta)',
    land: 'gray',
    module: 'base',
    population: 5,
    hasCity: true,
    hasShrine: false,
    isSparta: true,
    adjacentTo: ['arcadia', 'messenia', 'argolis', 'crete'],
    seaTrailsTo: ['crete'],
    x: 400,
    y: 880,
  },
  {
    id: 'crete',
    name: 'Crete',
    land: 'gray',
    module: 'base',
    population: 2,
    hasCity: false,
    hasShrine: true,
    hasPort: true,
    adjacentTo: ['argolis', 'laconia', 'south-atlantis', 'ionia'],
    seaTrailsTo: ['argolis', 'laconia', 'south-atlantis', 'ionia'],
    x: 620,
    y: 875,
  },

  // Atlantis (Dark Ages 5p — Direita Inferior Roxo)
  {
    id: 'north-atlantis',
    name: 'North Atlantis',
    land: 'atlantis',
    module: 'atlantis',
    population: 4,
    hasCity: true,
    hasShrine: false,
    hasPort: true,
    adjacentTo: ['elis', 'inner-circle', 'south-atlantis'],
    seaTrailsTo: ['elis'],
    x: 830,
    y: 720,
  },
  {
    id: 'inner-circle',
    name: 'Inner Circle (The Factory)',
    land: 'atlantis',
    module: 'atlantis',
    population: 5,
    hasCity: false,
    hasShrine: true,
    adjacentTo: ['north-atlantis', 'south-atlantis'],
    x: 835,
    y: 835,
  },
  {
    id: 'south-atlantis',
    name: 'South Atlantis',
    land: 'atlantis',
    module: 'atlantis',
    population: 2,
    hasCity: true,
    hasShrine: false,
    adjacentTo: ['north-atlantis', 'inner-circle', 'messenia', 'crete'],
    seaTrailsTo: ['messenia', 'crete'],
    x: 835,
    y: 915,
  },

  // Troad / City of Steel (6p — Direita Superior)
  {
    id: 'troy',
    name: 'Troy',
    land: 'troad',
    module: 'troad',
    population: 5,
    hasCity: true,
    hasShrine: false,
    isTroy: true,
    adjacentTo: ['mysia', 'lesbos'],
    x: 910,
    y: 85,
  },
  {
    id: 'mysia',
    name: 'Mysia',
    land: 'troad',
    module: 'troad',
    population: 2,
    hasCity: false,
    hasShrine: true,
    adjacentTo: ['troy', 'lesbos', 'ionia'],
    x: 920,
    y: 290,
  },
  {
    id: 'lesbos',
    name: 'Lesbos',
    land: 'troad',
    module: 'troad',
    population: 1,
    hasCity: false,
    hasShrine: false,
    hasPort: true,
    adjacentTo: ['chalkidiki', 'euboea', 'troy', 'mysia', 'ionia'],
    seaTrailsTo: ['chalkidiki', 'euboea'],
    x: 795,
    y: 385,
  },
  {
    id: 'ionia',
    name: 'Ionia',
    land: 'troad',
    module: 'troad',
    population: 3,
    hasCity: false,
    hasShrine: true,
    adjacentTo: ['attica', 'crete', 'mysia', 'lesbos'],
    seaTrailsTo: ['attica', 'crete'],
    x: 890,
    y: 510,
  },
];

export function getActiveRegionsForMatch(
  playerCount: number,
  expansions: readonly string[],
  useAtlantisMap?: boolean,
  useTroyMap?: boolean,
): readonly RegionSpec[] {
  const includeAtlantis =
    useAtlantisMap !== undefined ? useAtlantisMap : playerCount >= 5;
  const includeTroad =
    useTroyMap !== undefined ? useTroyMap : playerCount >= 6 || expansions.includes('troy');

  return HELLAS_REGIONS.filter((region) => {
    if (region.module === 'base') return true;
    if (region.module === 'atlantis') return includeAtlantis;
    if (region.module === 'troad') return includeTroad;
    return false;
  });
}

export function validateBoardGraphIntegrity(regions: readonly RegionSpec[]): readonly string[] {
  const errors: string[] = [];
  const byId = new Map(regions.map((r) => [r.id, r]));

  for (const region of regions) {
    for (const neighborId of region.adjacentTo) {
      const neighbor = byId.get(neighborId);
      if (!neighbor) {
        errors.push(`Region "${region.id}" references unknown neighbor "${neighborId}".`);
      } else if (!neighbor.adjacentTo.includes(region.id)) {
        errors.push(`Asymmetric adjacency: "${region.id}" -> "${neighborId}".`);
      }
    }
  }
  return errors;
}
