export type LandId =
  | 'red'
  | 'yellow'
  | 'blue'
  | 'green'
  | 'gray'
  | 'atlantis'
  | 'troad';

export type MapModule = 'base' | 'atlantis' | 'troad';

export interface RegionSpec {
  readonly id: string;
  readonly name: string;
  readonly land: LandId;
  readonly module: MapModule;
  readonly hasCity: boolean;
  readonly isSparta?: boolean;
  readonly isTroy?: boolean;
  readonly hasMonumentSlot?: 'zeus' | 'athena' | 'hermes' | 'messenia';
  readonly adjacentTo: readonly string[];
}
