export type RulesetId = 'official' | 'up-3.2';

export type ExpansionId =
  | 'dark-ages'
  | 'kronos'
  | 'troy'
  | 'apollo'
  | 'atlas'
  | 'leonidas';

export interface RuleDiffEntry {
  readonly id: string;
  readonly category: 'victory' | 'hero' | 'monument' | 'combat' | 'hunt' | 'setup' | 'deck';
  readonly title: string;
  readonly officialText: string;
  readonly up32Text: string;
}
