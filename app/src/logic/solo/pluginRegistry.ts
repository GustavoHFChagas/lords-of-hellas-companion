import type { SoloModeId, SoloModePlugin } from '../../models/soloPlugin';
import { agonArchonsPlugin } from './frente3Slot';
import { persianInvasionPlugin } from './persianInvasion/persianEngine';
import { kronosExtinctionPlugin } from './kronosExtinction/kronosEngine';
import { steelheartAutomaPlugin } from './automa11/automaEngine';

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
  kronosExtinctionPlugin as SoloModePlugin,
  steelheartAutomaPlugin as SoloModePlugin,
  agonArchonsPlugin as SoloModePlugin,
];

export const COMPANION_MODES_CATALOG: readonly ModeCatalogEntry[] = [
  {
    id: 'competitive',
    name: 'Competitivo & Player Aid',
    subtitle: 'Setup 2–6p, Mapa Real de 26 Regiões, Monumentos, Combate, Caçada, Multi FAQ e Teaching Mode.',
    badge: 'Fase 1',
    phase: 'Base + 5 Expansões',
    accent: 'bronze',
  },
  {
    id: 'competitive-up32',
    name: 'Unofficial Patch 3.2',
    subtitle: 'Toggle Oficial ↔ UP 3.2 com diff visual, decks UP Events/Quests, mercado face-up e 8 Deuses Ativos.',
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
    name: 'Kronos A.I. Extinction v3.0',
    subtitle: 'Solo (2 Heróis) ou Co-op (2–3p) contra o Titã Kronos — Act 1 Deck (19 cartas), Correntes e Matriz Ato 2.',
    badge: 'Fase 4A',
    phase: 'Solo / Co-op Custom',
    accent: 'crimson',
  },
  {
    id: 'steelheart-automa',
    name: 'Unofficial Automa 1.1',
    subtitle: 'Motor de Planning Scores (0–7), Tabela dos 9 Heróis, Hero Realignment e Endgame King of Kings por VP (UP 3.2).',
    badge: 'Fase 4B',
    phase: '@STEELHE4RT Automa',
    accent: 'cyan',
  },
  {
    id: 'agon-archons',
    name: 'AGÔN: A Guerra dos Arcontes',
    subtitle: 'Novo Modo Solo original (Frente 3) — 2–3 Arcontes, Oráculo de Guerra (18 cartas), Mão Oculta real e Alerta de Húbris.',
    badge: 'Frente 3',
    phase: 'Plugin Nativo',
    accent: 'amber',
  },
];
