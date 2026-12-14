export type HeroId =
  | 'achilles'
  | 'heracles'
  | 'perseus'
  | 'helena'
  | 'leonidas'
  | 'odysseus'
  | 'cleito'
  | 'cassandra'
  | 'hector';

export interface HeroSpec {
  readonly id: HeroId;
  readonly name: string;
  readonly source: 'base' | 'stretch-goal' | 'dark-ages' | 'kronos' | 'troy';
  readonly specialAbility: string;
  readonly startingBonus: string;
  readonly errataNote?: string;
  readonly up32Note?: string;
}
