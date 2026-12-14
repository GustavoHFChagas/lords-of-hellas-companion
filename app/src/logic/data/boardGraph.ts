import type { RegionSpec } from '../../models/board';

export const HELLAS_REGIONS: readonly RegionSpec[] = [
  // Red Land (Base)
  { id: 'epirus', name: 'Epirus', land: 'red', module: 'base', hasCity: false, adjacentTo: ['macedonia', 'thessaly', 'acarnania'] },
  { id: 'macedonia', name: 'Macedonia', land: 'red', module: 'base', hasCity: true, adjacentTo: ['epirus', 'thessaly', 'chalkidiki'] },
  { id: 'chalkidiki', name: 'Chalkidiki', land: 'red', module: 'base', hasCity: false, adjacentTo: ['macedonia', 'thessaly', 'lesbos'] },
  { id: 'thessaly', name: 'Thessaly', land: 'red', module: 'base', hasCity: true, hasMonumentSlot: 'zeus', adjacentTo: ['epirus', 'macedonia', 'chalkidiki', 'aetolia', 'locris', 'euboea'] },

  // Yellow Land (Base)
  { id: 'acarnania', name: 'Acarnania', land: 'yellow', module: 'base', hasCity: false, adjacentTo: ['epirus', 'aetolia', 'achaea'] },
  { id: 'aetolia', name: 'Aetolia', land: 'yellow', module: 'base', hasCity: false, adjacentTo: ['acarnania', 'thessaly', 'locris', 'phocis', 'achaea'] },
  { id: 'locris', name: 'Locris', land: 'yellow', module: 'base', hasCity: false, adjacentTo: ['thessaly', 'aetolia', 'phocis', 'boeotia', 'euboea'] },
  { id: 'phocis', name: 'Phocis', land: 'yellow', module: 'base', hasCity: true, adjacentTo: ['aetolia', 'locris', 'boeotia', 'corinthia', 'achaea'] },

  // Blue Land (Base)
  { id: 'euboea', name: 'Euboea', land: 'blue', module: 'base', hasCity: false, adjacentTo: ['thessaly', 'locris', 'boeotia', 'attica', 'lesbos'] },
  { id: 'boeotia', name: 'Boeotia', land: 'blue', module: 'base', hasCity: true, adjacentTo: ['locris', 'phocis', 'euboea', 'corinthia', 'attica'] },
  { id: 'corinthia', name: 'Corinthia', land: 'blue', module: 'base', hasCity: true, adjacentTo: ['phocis', 'boeotia', 'attica', 'achaea', 'arcadia', 'argolis'] },
  { id: 'attica', name: 'Attica', land: 'blue', module: 'base', hasCity: true, hasMonumentSlot: 'athena', adjacentTo: ['euboea', 'boeotia', 'corinthia', 'argolis', 'ionia'] },

  // Green Land (Base)
  { id: 'achaea', name: 'Achaea', land: 'green', module: 'base', hasCity: true, adjacentTo: ['acarnania', 'aetolia', 'phocis', 'corinthia', 'elis', 'arcadia'] },
  { id: 'elis', name: 'Elis', land: 'green', module: 'base', hasCity: false, hasMonumentSlot: 'hermes', adjacentTo: ['achaea', 'arcadia', 'messenia', 'north-atlantis'] },
  { id: 'arcadia', name: 'Arcadia', land: 'green', module: 'base', hasCity: false, adjacentTo: ['achaea', 'corinthia', 'argolis', 'laconia', 'messenia', 'elis'] },
  { id: 'messenia', name: 'Messenia', land: 'green', module: 'base', hasCity: false, hasMonumentSlot: 'messenia', adjacentTo: ['elis', 'arcadia', 'laconia', 'south-atlantis'] },

  // Gray Land (Base)
  { id: 'argolis', name: 'Argolis', land: 'gray', module: 'base', hasCity: true, adjacentTo: ['corinthia', 'attica', 'arcadia', 'laconia', 'crete'] },
  { id: 'laconia', name: 'Laconia (Sparta)', land: 'gray', module: 'base', hasCity: true, isSparta: true, adjacentTo: ['arcadia', 'messenia', 'argolis', 'crete'] },
  { id: 'crete', name: 'Crete', land: 'gray', module: 'base', hasCity: true, adjacentTo: ['argolis', 'laconia', 'south-atlantis', 'ionia'] },

  // Atlantis (Dark Ages 5p)
  { id: 'north-atlantis', name: 'North Atlantis', land: 'atlantis', module: 'atlantis', hasCity: false, adjacentTo: ['elis', 'inner-circle', 'south-atlantis'] },
  { id: 'inner-circle', name: 'Inner Circle (The Factory)', land: 'atlantis', module: 'atlantis', hasCity: true, adjacentTo: ['north-atlantis', 'south-atlantis'] },
  { id: 'south-atlantis', name: 'South Atlantis', land: 'atlantis', module: 'atlantis', hasCity: false, adjacentTo: ['north-atlantis', 'inner-circle', 'messenia', 'crete'] },

  // Troad / City of Steel (6p)
  { id: 'troy', name: 'Troy', land: 'troad', module: 'troad', hasCity: true, isTroy: true, adjacentTo: ['mysia', 'lesbos'] },
  { id: 'mysia', name: 'Mysia', land: 'troad', module: 'troad', hasCity: false, adjacentTo: ['troy', 'lesbos', 'ionia'] },
  { id: 'lesbos', name: 'Lesbos', land: 'troad', module: 'troad', hasCity: false, adjacentTo: ['chalkidiki', 'euboea', 'troy', 'mysia', 'ionia'] },
  { id: 'ionia', name: 'Ionia', land: 'troad', module: 'troad', hasCity: true, adjacentTo: ['attica', 'crete', 'mysia', 'lesbos'] },
];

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
