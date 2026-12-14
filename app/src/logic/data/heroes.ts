import type { HeroSpec } from '../../models/entities';

export const HERO_CATALOG: readonly HeroSpec[] = [
  {
    id: 'achilles',
    name: 'Achilles',
    source: 'base',
    specialAbility: 'During Battle, you may reroll or play extra aggression with Hoplites (Base Hero).',
    startingBonus: 'Starts with +1 Strength.',
  },
  {
    id: 'heracles',
    name: 'Heracles',
    source: 'base',
    specialAbility: 'Bonus against Monsters during Hunts.',
    startingBonus: 'Starts with 1 extra Combat Card / Monster advantage.',
  },
  {
    id: 'perseus',
    name: 'Perseus',
    source: 'base',
    specialAbility: 'Enhanced movement and Hero mobility across Hellas.',
    startingBonus: 'Starts with +1 Speed.',
  },
  {
    id: 'helena',
    name: 'Helena',
    source: 'base',
    specialAbility: 'Diplomatic / Leadership advantage in controlling Regions and Temples.',
    startingBonus: 'Starts with +1 Leadership.',
  },
  {
    id: 'leonidas',
    name: 'Leonidas',
    source: 'stretch-goal',
    specialAbility:
      'During Battle, your Combat Cards gain +1 Strength per each Casualty Symbol on them.',
    startingBonus: 'Leonidas starts with 2 Combat Cards.',
    errataNote:
      '1ª tiragem/protótipo KS indicava apenas +1 por carta com símbolo de baixa. Adotada a versão retail revisada (+1 por cada Casualty Symbol).',
    up32Note:
      'No Unofficial Patch 3.2, Starting Bonus é ignorado e todos os atributos começam em 2.',
  },
  {
    id: 'odysseus',
    name: 'Odysseus',
    source: 'dark-ages',
    specialAbility: 'Tactical cunning and sea/port mobility.',
    startingBonus: 'Dark Ages Hero.',
    up32Note: 'Recebe ajuste de habilidade no Unofficial Patch 3.2.',
  },
  {
    id: 'cleito',
    name: 'Cleito',
    source: 'dark-ages',
    specialAbility: 'Atlantean ruler specializing in Atlantis / sea operations.',
    startingBonus: 'Dark Ages Hero.',
  },
  {
    id: 'cassandra',
    name: 'Cassandra',
    source: 'kronos',
    specialAbility: 'Foresight over Events and Fate.',
    startingBonus: 'Kronos Expansion Hero.',
    up32Note: 'Recebe ajuste de habilidade no Unofficial Patch 3.2.',
  },
  {
    id: 'hector',
    name: 'Hector',
    source: 'troy',
    specialAbility: 'Master defender of Cities and Troy.',
    startingBonus: 'City of Steel (Troy) Expansion Hero.',
  },
];
