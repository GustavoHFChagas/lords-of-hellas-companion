import type { SoloModeId, SoloModePlugin } from '../../models/soloPlugin';
import { agonArchonsPlugin } from './frente3Slot';
import { persianInvasionPlugin } from './persianInvasion/persianEngine';

export interface ModeCatalogEntry {
  readonly id: SoloModeId | 'competitive' | 'competitive-up32';
  readonly name: string;
  readonly subtitle: string;
  readonly badge: string;
  readonly phase: string;
  readonly accent: 'bronze' | 'cyan' | 'emerald' | 'crimson' | 'amber';
}

export const REGISTERED_SOLO_PLUGINS: readonly SoloModePlugin[] = [
  persianInvasionPlugin as SoloModePlugin,
  agonArchonsPlugin as SoloModePlugin,
];

export const COMPANION_MODES_CATALOG: readonly ModeCatalogEntry[] = [
  {
    id: 'competitive',
    name: 'Competitivo & Player Aid',
    subtitle: 'Setup 2–6p, Mapa SVG de 26 Regiões, Monumentos, Combate, Caçada, Multi FAQ e Teaching Mode.',
    badge: 'Fase 1',
    phase: 'Base + 5 Expansões',
    accent: 'bronze',
  },
  {
    id: 'competitive-up32',
    name: 'Unofficial Patch 3.2',
    subtitle: 'Toggle Oficial ↔ UP 3.2 com diff visual, decks UP Events/Quests, mercado face-up e 7 Deuses Ativos.',
    badge: 'Fase 2',
    phase: '@STEELHE4RT UP 3.2',
    accent: 'cyan',
  },
  {
    id: 'persian-invasion',
    name: 'Solo Oficial & Campanha',
    subtitle: 'Persian Invasion (2 Atos, 48 Scripts, Xerxes Board, Population Attitude, Failed Quests & Solo FAQ).',
    badge: 'Fase 3',
    phase: 'Campanha Oficial',
    accent: 'emerald',
  },
  {
    id: 'kronos-extinction',
    name: 'Kronos A.I. Extinction + Automa 1.1',
    subtitle: 'Modo Solo/Co-op contra o Titã Kronos (Ato 1/2, Correntes) + motor Planning Scores do Automa 1.1.',
    badge: 'Fase 4',
    phase: 'Solo / Co-op Custom',
    accent: 'crimson',
  },
  {
    id: 'agon-archons',
    name: 'AGÔN: A Guerra dos Arcontes',
    subtitle: 'Novo Modo Solo original com 2–3 Arcontes Rivais disputando todas as 4 vitórias e cartas de combate reais.',
    badge: 'Frente 3',
    phase: 'Plugin Nativo',
    accent: 'amber',
  },
];
