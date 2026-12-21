import type { RegionSpec } from '../models/board';
import type {
  CompetitiveMatchState,
  PlayerVictoryProgress,
  SetupChecklistItem,
} from '../models/competitive';
import type {
  ArmyUpgradeSpec,
  ArtifactSpec,
  BlessingSpec,
  CombatCardSpec,
  FaqEntry,
  HeroSpec,
  MonsterSpec,
  MonumentSpec,
  QuestSpec,
  TeachingChapter,
} from '../models/entities';
import { getActiveRegionsForMatch, LAND_META } from '../logic/data/boardGraph';
import { HERO_CATALOG } from '../logic/data/heroes';
import { MONSTER_CATALOG } from '../logic/data/monsters';
import { MONUMENT_CATALOG } from '../logic/data/monuments';
import { COMBAT_CARD_CATALOG } from '../logic/data/combatCards';
import {
  ARMY_UPGRADE_CATALOG,
  ARTIFACT_CATALOG,
  BLESSING_CATALOG,
  QUEST_CATALOG,
} from '../logic/data/expandedCards';
import { MULTI_FAQ_ENTRIES, TEACHING_CHAPTERS } from '../logic/data/referenceData';
import { evaluateCompetitiveVictory } from '../logic/competitive/victoryEngine';
import { generateSetupChecklist } from '../logic/competitive/setupEngine';

export interface CompetitiveTableViewModel {
  readonly state: CompetitiveMatchState;
  readonly activeRegions: readonly RegionSpec[];
  readonly victoryProgress: readonly PlayerVictoryProgress[];
  readonly setupChecklist: readonly SetupChecklistItem[];
  readonly winner: PlayerVictoryProgress | null;
  readonly landMeta: typeof LAND_META;
}

export interface CompendiumSearchResults {
  readonly heroes: readonly HeroSpec[];
  readonly monsters: readonly MonsterSpec[];
  readonly monuments: readonly MonumentSpec[];
  readonly combatCards: readonly CombatCardSpec[];
  readonly blessings: readonly BlessingSpec[];
  readonly artifacts: readonly ArtifactSpec[];
  readonly quests: readonly QuestSpec[];
  readonly armyUpgrades: readonly ArmyUpgradeSpec[];
  readonly faqs: readonly FaqEntry[];
  readonly teachingChapters: readonly TeachingChapter[];
}

export function buildCompetitiveTableViewModel(
  state: CompetitiveMatchState,
): CompetitiveTableViewModel {
  const activeRegions = getActiveRegionsForMatch(
    state.playerCount,
    state.expansions,
    state.useAtlantisMap,
    state.useTroyMap,
  );
  const victoryProgress = evaluateCompetitiveVictory(state);
  const winner = victoryProgress.find((p) => p.isWinner) ?? null;
  const setupChecklist = generateSetupChecklist({
    ruleset: state.ruleset,
    playerCount: state.playerCount,
    expansions: state.expansions,
    useAtlantisMap: state.useAtlantisMap,
    useTroyMap: state.useTroyMap,
    optionalModules: state.optionalModules,
    selectedMonsterIds: state.selectedMonsterIds,
    selectedQuests: state.selectedQuests,
    messeniaGod: state.messeniaGod,
    players: state.players.map((p) => ({
      id: p.id,
      name: p.name,
      color: p.color,
      heroId: p.heroId,
    })),
  });

  return {
    state,
    activeRegions,
    victoryProgress,
    setupChecklist,
    winner,
    landMeta: LAND_META,
  };
}

export function searchCompendium(query: string): CompendiumSearchResults {
  const q = query.trim().toLowerCase();
  if (!q) {
    return {
      heroes: HERO_CATALOG,
      monsters: MONSTER_CATALOG,
      monuments: MONUMENT_CATALOG,
      combatCards: COMBAT_CARD_CATALOG,
      blessings: BLESSING_CATALOG,
      artifacts: ARTIFACT_CATALOG,
      quests: QUEST_CATALOG,
      armyUpgrades: ARMY_UPGRADE_CATALOG,
      faqs: MULTI_FAQ_ENTRIES,
      teachingChapters: TEACHING_CHAPTERS,
    };
  }

  return {
    heroes: HERO_CATALOG.filter((h) =>
      `${h.name} ${h.ptBrName ?? ''} ${h.specialAbility} ${h.startingBonus}`
        .toLowerCase()
        .includes(q),
    ),
    monsters: MONSTER_CATALOG.filter((m) =>
      `${m.name} ${m.ptBrName ?? ''} ${m.specialAttack} ${m.regionAttack} ${m.passive ?? ''} ${m.rewardArtifact}`
        .toLowerCase()
        .includes(q),
    ),
    monuments: MONUMENT_CATALOG.filter((m) =>
      `${m.name} ${m.godArtifact} ${m.levels.map((l) => l.effect).join(' ')}`
        .toLowerCase()
        .includes(q),
    ),
    combatCards: COMBAT_CARD_CATALOG.filter((c) =>
      `${c.name} ${c.ptBrName ?? ''} ${c.battleEffect} ${c.huntEffect} ${c.weapon}`
        .toLowerCase()
        .includes(q),
    ),
    blessings: BLESSING_CATALOG.filter((b) =>
      `${b.name} ${b.god} ${b.source} ${b.timing} ${b.effect} ${b.up32Note ?? ''}`
        .toLowerCase()
        .includes(q),
    ),
    artifacts: ARTIFACT_CATALOG.filter((a) =>
      `${a.name} ${a.category} ${a.source} ${a.origin} ${a.effect}`
        .toLowerCase()
        .includes(q),
    ),
    quests: QUEST_CATALOG.filter((qt) =>
      `${qt.name} ${qt.region} ${qt.up32AltRegion ?? ''} ${qt.source} ${qt.requirements} ${qt.reward} ${qt.tableNote ?? ''}`
        .toLowerCase()
        .includes(q),
    ),
    armyUpgrades: ARMY_UPGRADE_CATALOG.filter((u) =>
      `${u.name} ${u.category} ${u.source} ${u.costOrTrigger} ${u.effect}`
        .toLowerCase()
        .includes(q),
    ),
    faqs: MULTI_FAQ_ENTRIES.filter((f) =>
      `${f.question} ${f.answer} ${f.category}`.toLowerCase().includes(q),
    ),
    teachingChapters: TEACHING_CHAPTERS.filter((t) =>
      `${t.title} ${t.summary} ${t.bulletPoints.join(' ')}`.toLowerCase().includes(q),
    ),
  };
}
