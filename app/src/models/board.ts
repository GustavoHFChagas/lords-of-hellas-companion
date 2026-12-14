export type LandId =
  | 'red'
  | 'yellow'
  | 'blue'
  | 'green'
  | 'gray'
  | 'atlantis'
  | 'troad';

export type MapModule = 'base' | 'atlantis' | 'troad';

export type MonumentSlotId = 'zeus' | 'athena' | 'hermes' | 'messenia';

export interface RegionSpec {
  readonly id: string;
  readonly name: string;
  readonly land: LandId;
  readonly module: MapModule;
  readonly population: number;
  readonly hasCity: boolean;
  readonly hasShrine: boolean;
  readonly isSparta?: boolean;
  readonly isTroy?: boolean;
  readonly hasPort?: boolean;
  readonly hasMonumentSlot?: MonumentSlotId;
  readonly adjacentTo: readonly string[];
  readonly seaTrailsTo?: readonly string[];
  /** Coordenadas normalizadas no viewBox 1000 x 700 do Mapa SVG de Hellas */
  readonly x: number;
  readonly y: number;
}
