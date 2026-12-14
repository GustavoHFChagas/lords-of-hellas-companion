import { useMemo, useState } from 'react';
import type {
  CompetitivePlayerConfig,
  CompetitiveSetupConfig,
  OptionalModuleId,
  PlayerColor,
} from '../../../models/competitive';
import type { HeroId, HeroSpec, MonsterSpec, MonumentId } from '../../../models/entities';
import type { ExpansionId, RulesetId } from '../../../models/ruleset';
import { validateSetup } from '../../../controllers/competitiveController';
import {
  getMonsterArtPath,
  HeroCrest,
  LohHelmIcon,
  LohMonsterIcon,
  LohMonumentIcon,
  LohQuestIcon,
} from './HellasArtwork';
import { AlertTriangle, CheckCircle2, Play, ArrowLeft, Map as MapIcon, GitCompare } from 'lucide-react';

interface SetupWizardProps {
  readonly heroes: readonly HeroSpec[];
  readonly monsters: readonly MonsterSpec[];
  readonly initialRuleset?: RulesetId;
  readonly onOpenUp32Diff?: () => void;
  readonly onStartMatch: (config: CompetitiveSetupConfig) => void;
  readonly onCancel: () => void;
}

const DEFAULT_COLORS: readonly PlayerColor[] = [
  'red',
  'blue',
  'yellow',
  'green',
  'purple',
  'orange',
];

const DEFAULT_HEROES: readonly HeroId[] = [
  'leonidas',
  'achilles',
  'heracles',
  'perseus',
  'helena',
  'hector',
];

const BASE_MONSTER_IDS: readonly string[] = [
  'chimera',
  'cyclops',
  'sphinx',
  'minotaur',
  'hydra',
  'medusa',
  'cerberus',
];

const QUEST_OPTIONS: readonly { readonly name: string; readonly source: string }[] = [
  { name: 'Golden Fleece', source: 'Base' },
  { name: 'Calydonian Hunt', source: 'Base' },
  { name: 'Saving Prometheus', source: 'Base' },
  { name: 'Aid to Atlas', source: 'Base' },
  { name: 'Cattle of Geryon', source: 'Base' },
  { name: 'Orpheus in Underworld', source: 'Base' },
  { name: 'Apples of Hesperides', source: 'Base' },
  { name: 'Labyrinth of Crete', source: 'Base' },
  { name: 'Saving Persephone', source: 'Atlantis' },
  { name: 'Graeae', source: 'Atlantis' },
  { name: "Pirithous' Wedding", source: 'Atlantis' },
  { name: 'Walls of Troy', source: 'Troy' },
  { name: 'Finding Omphalos', source: 'Kronos' },
];

const EXPANSION_OPTIONS: readonly { id: ExpansionId; label: string; note: string }[] = [
  { id: 'leonidas', label: 'Leonidas (KSE)', note: 'Herói +1 Força/Casualty' },
  { id: 'dark-ages', label: 'Dark Ages', note: 'Poseidon, Hades, Hephaestus, Typhon, Python' },
  { id: 'troy', label: 'City of Steel (Troy)', note: 'Hector, Satyr, Arachne, Troy' },
  { id: 'apollo', label: 'Lord of the Sun (Apollo)', note: 'Apollo Monument + 9 Muses' },
  { id: 'atlas', label: 'Atlas', note: 'Hesperides Garden / Overload' },
  { id: 'kronos', label: 'Kronos (Cassandra)', note: 'Hero Cassandra' },
];

const OPTIONAL_MODULE_OPTIONS: readonly { id: OptionalModuleId; label: string; note: string }[] = [
  {
    id: 'army-upgrades',
    label: 'Habilidades de Exército (Army Upgrades)',
    note: '6 tabuleiros Tier 1 / Tier 2 (City of Steel)',
  },
  {
    id: 'orichalkum-constructs',
    label: 'Orichalkum & Constructs',
    note: 'Tokens de Orichalkum + 10 cartas Construct',
  },
  {
    id: 'chiron-training',
    label: "Chiron's Training Cards",
    note: '6 cartas especiais de treinamento',
  },
  {
    id: 'additional-combat-cards',
    label: '+6 Cartas de Combate (Dark Ages)',
    note: 'Sudden Strike, Final Charge, Tactical Withdrawal...',
  },
  {
    id: 'apollo-muses',
    label: '9 Musas de Apollo',
    note: 'Cartas de Musas + movimento no mapa',
  },
  {
    id: 'terrain-3d',
    label: 'Expansão de Terreno 3D',
    note: 'Cidades, Templos e Monumentos físicos em 3D',
  },
];

const MESSENIA_OPTIONS: readonly {
  id: MonumentId | null;
  label: string;
  up32Only?: boolean;
}[] = [
  { id: null, label: 'Nenhum (Apenas Base: Zeus, Athena, Hermes)' },
  { id: 'poseidon', label: 'Poseidon (Active — Fleet & Ports)' },
  { id: 'hades', label: 'Hades (Active — Underworld & Gates)' },
  { id: 'hephaestus', label: 'Hephaestus (Active — Relics & Orichalkum/Constructs)' },
  { id: 'apollo', label: 'Apollo (Active — 9 Muses & Prophecy)' },
  { id: 'atlas', label: 'Atlas (Hesperides Garden → Overload)' },
  { id: 'athena', label: 'Athena (UP 3.2 Active — Sparta & Army Upgrades)', up32Only: true },
  { id: 'zeus', label: "Zeus (UP 3.2 Active — Determination & Pandora's Box)", up32Only: true },
  { id: 'hermes', label: 'Hermes (UP 3.2 Active — Opportunity & Deuses Fora de Jogo)', up32Only: true },
];

export function SetupWizard({
  heroes,
  monsters,
  initialRuleset = 'official',
  onOpenUp32Diff,
  onStartMatch,
  onCancel,
}: SetupWizardProps) {
  const [ruleset, setRuleset] = useState<RulesetId>(initialRuleset);
  const [playerCount, setPlayerCount] = useState<2 | 3 | 4 | 5 | 6>(3);
  const [useAtlantisMap, setUseAtlantisMap] = useState<boolean>(false);
  const [useTroyMap, setUseTroyMap] = useState<boolean>(false);
  const [expansions, setExpansions] = useState<ExpansionId[]>(['leonidas']);
  const [optionalModules, setOptionalModules] = useState<OptionalModuleId[]>([
    'additional-combat-cards',
  ]);
  const [selectedMonsterIds, setSelectedMonsterIds] = useState<string[]>([...BASE_MONSTER_IDS]);
  const [selectedQuests, setSelectedQuests] = useState<string[]>([
    'Golden Fleece',
    'Calydonian Hunt',
    'Saving Prometheus',
  ]);
  const [messeniaGod, setMesseniaGod] = useState<MonumentId | null>(null);
  const [players, setPlayers] = useState<CompetitivePlayerConfig[]>([
    { id: 'p1', name: 'Jogador 1', color: 'red', heroId: 'leonidas' },
    { id: 'p2', name: 'Jogador 2', color: 'blue', heroId: 'achilles' },
    { id: 'p3', name: 'Jogador 3', color: 'yellow', heroId: 'heracles' },
  ]);

  const handlePlayerCountChange = (count: 2 | 3 | 4 | 5 | 6) => {
    setPlayerCount(count);
    // Padrão oficial: Atlantis entra em 5-6p; Troy entra em 6p (mas o usuário pode alterar livremente!)
    setUseAtlantisMap(count >= 5);
    setUseTroyMap(count >= 6);
    setPlayers((prev) => {
      const next = [...prev];
      while (next.length < count) {
        const idx = next.length;
        next.push({
          id: `p${idx + 1}`,
          name: `Jogador ${idx + 1}`,
          color: DEFAULT_COLORS[idx] ?? 'orange',
          heroId: DEFAULT_HEROES[idx] ?? 'odysseus',
        });
      }
      return next.slice(0, count);
    });
  };

  const toggleExpansion = (id: ExpansionId) => {
    setExpansions((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleOptionalModule = (id: OptionalModuleId) => {
    setOptionalModules((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const toggleMonster = (id: string) => {
    setSelectedMonsterIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const toggleQuest = (name: string) => {
    setSelectedQuests((prev) =>
      prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name],
    );
  };

  const updatePlayer = (index: number, patch: Partial<CompetitivePlayerConfig>) => {
    setPlayers((prev) => prev.map((p, i) => (i === index ? { ...p, ...patch } : p)));
  };

  const config: CompetitiveSetupConfig = useMemo(
    () => ({
      ruleset,
      playerCount,
      expansions,
      useAtlantisMap,
      useTroyMap,
      optionalModules,
      selectedMonsterIds,
      selectedQuests,
      messeniaGod,
      players,
    }),
    [
      ruleset,
      playerCount,
      expansions,
      useAtlantisMap,
      useTroyMap,
      optionalModules,
      selectedMonsterIds,
      selectedQuests,
      messeniaGod,
      players,
    ],
  );

  const validation = useMemo(() => validateSetup(config), [config]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-hud text-xs font-bold uppercase tracking-widest text-cyan-300">
            Modo Competitivo · Configuração Completa da Mesa
          </p>
          <h2 className="font-display text-3xl font-bold uppercase text-[#F0CC7B]">
            Configurar Nova Partida
          </h2>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="hellas-panel inline-flex min-h-[42px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold text-stone-200 hover:border-[#F0CC7B]"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar
        </button>
      </div>

      {/* 0. Ruleset (Oficial vs Unofficial Patch 3.2) */}
      <section className="hellas-panel rounded-xl border border-cyan-400/40 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 font-display text-xl font-bold uppercase text-cyan-300">
            <GitCompare className="h-5 w-5" />
            Ruleset da Partida (Oficial ↔ UP 3.2)
          </h3>
          {onOpenUp32Diff && (
            <button
              type="button"
              onClick={onOpenUp32Diff}
              className="rounded-lg border border-cyan-400/50 bg-cyan-950/50 px-3 py-1.5 text-xs font-bold text-cyan-200 hover:bg-cyan-900/50"
            >
              Ver Diff Completo (Δ UP 3.2)
            </button>
          )}
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              setRuleset('official');
              if (messeniaGod === 'athena' || messeniaGod === 'zeus' || messeniaGod === 'hermes') {
                setMesseniaGod(null);
              }
            }}
            className={`rounded-xl border p-3.5 text-left transition ${
              ruleset === 'official'
                ? 'border-[#F0CC7B] bg-amber-950/35 text-amber-50'
                : 'border-stone-800 bg-[#0d1014] text-stone-400 hover:border-stone-600'
            }`}
          >
            <p className="font-display text-xl font-bold uppercase text-[#F0CC7B]">
              Regras Oficiais (2018 + FAQ)
            </p>
            <p className="mt-0.5 text-xs opacity-85">
              Atributos começam em 1, Starting Bonus ativo, Monumentos 5 níveis, Monster Die e
              baralho de Events padrão.
            </p>
          </button>
          <button
            type="button"
            onClick={() => setRuleset('up-3.2')}
            className={`rounded-xl border p-3.5 text-left transition ${
              ruleset === 'up-3.2'
                ? 'border-cyan-400 bg-cyan-950/45 text-cyan-50'
                : 'border-stone-800 bg-[#0d1014] text-stone-400 hover:border-cyan-500/40'
            }`}
          >
            <p className="font-display text-xl font-bold uppercase text-cyan-300">
              Unofficial Patch 3.2 (@STEELHE4RT)
            </p>
            <p className="mt-0.5 text-xs opacity-85">
              Atributos em 2, Base+3 Monumentos + Activate Monument, Decks UP Events/Quests
              integrados no app, Mercado 2 Face-Up e 8 Deuses Ativos!
            </p>
          </button>
        </div>
      </section>

      {/* 1. Jogadores + Mapas Extras (Atlantis / Troy) */}
      <section className="hellas-panel rounded-xl p-4">
        <h3 className="mb-3 flex items-center gap-2 font-display text-xl font-bold uppercase text-[#F0CC7B]">
          <MapIcon className="h-5 w-5 text-cyan-400" />
          1. Jogadores &amp; Extensões de Mapa
        </h3>
        <div className="grid grid-cols-5 gap-2">
          {([2, 3, 4, 5, 6] as const).map((count) => (
            <button
              key={count}
              type="button"
              onClick={() => handlePlayerCountChange(count)}
              className={`min-h-[48px] rounded-lg border font-hud text-2xl font-bold transition ${
                playerCount === count
                  ? 'hellas-btn-gold border-[#F0CC7B]'
                  : 'border-stone-700 bg-[#0d1014] text-stone-300 hover:border-[#F0CC7B]/60'
              }`}
            >
              {count}P
            </button>
          ))}
        </div>

        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setUseAtlantisMap((v) => !v)}
            className={`flex items-center justify-between rounded-lg border p-3 text-left transition ${
              useAtlantisMap
                ? 'border-purple-400 bg-purple-950/50 text-purple-100'
                : 'border-stone-800 bg-[#0d1014] text-stone-400 hover:border-stone-600'
            }`}
          >
            <div>
              <p className="font-display text-lg font-bold uppercase">
                Mapa de Atlantis (+3 Regiões)
              </p>
              <p className="font-rules text-xs opacity-80">
                Padrão oficial em 5–6 jogadores (North/South Atlantis + The Factory)
              </p>
            </div>
            <span
              className={`rounded px-2 py-0.5 font-hud text-sm font-bold uppercase ${
                useAtlantisMap ? 'bg-purple-400 text-[#0b0d10]' : 'bg-stone-800 text-stone-400'
              }`}
            >
              {useAtlantisMap ? 'ATIVO' : 'OFF'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setUseTroyMap((v) => !v)}
            className={`flex items-center justify-between rounded-lg border p-3 text-left transition ${
              useTroyMap
                ? 'border-amber-400 bg-amber-950/45 text-amber-100'
                : 'border-stone-800 bg-[#0d1014] text-stone-400 hover:border-stone-600'
            }`}
          >
            <div>
              <p className="font-display text-lg font-bold uppercase">
                Mapa de Troy / Troad (+4 Regiões)
              </p>
              <p className="font-rules text-xs opacity-80">
                Padrão oficial em 6 jogadores (Troy, Mysia, Lesbos, Ionia)
              </p>
            </div>
            <span
              className={`rounded px-2 py-0.5 font-hud text-sm font-bold uppercase ${
                useTroyMap ? 'bg-amber-400 text-[#0b0d10]' : 'bg-stone-800 text-stone-400'
              }`}
            >
              {useTroyMap ? 'ATIVO' : 'OFF'}
            </span>
          </button>
        </div>
      </section>

      {/* 2. Expansões, Módulos Opcionais & Deus em Messenia */}
      <section className="hellas-panel rounded-xl p-4">
        <h3 className="mb-3 flex items-center gap-2 font-display text-xl font-bold uppercase text-[#F0CC7B]">
          <LohMonumentIcon className="h-5 w-5 text-[#F0CC7B]" />
          2. Expansões, Habilidades de Exército &amp; Módulos Opcionais
        </h3>

        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {EXPANSION_OPTIONS.map((exp) => {
            const active = expansions.includes(exp.id);
            return (
              <button
                key={exp.id}
                type="button"
                onClick={() => toggleExpansion(exp.id)}
                className={`rounded-lg border p-2.5 text-left transition ${
                  active
                    ? 'border-cyan-400/75 bg-cyan-950/40 text-cyan-100'
                    : 'border-stone-800 bg-[#0d1014] text-stone-300 hover:border-[#F0CC7B]/50'
                }`}
              >
                <p className="font-display text-base font-bold uppercase">{exp.label}</p>
                <p className="font-rules text-[11px] text-stone-400">{exp.note}</p>
              </button>
            );
          })}
        </div>

        <p className="mb-2 mt-4 font-display text-base font-bold uppercase tracking-wider text-amber-300">
          Módulos Opcionais Ativos na Mesa
        </p>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {OPTIONAL_MODULE_OPTIONS.map((mod) => {
            const active = optionalModules.includes(mod.id);
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => toggleOptionalModule(mod.id)}
                className={`rounded-lg border p-2.5 text-left transition ${
                  active
                    ? 'border-[#F0CC7B] bg-[#C99748]/20 text-amber-50'
                    : 'border-stone-800 bg-[#0d1014] text-stone-400 hover:border-stone-600'
                }`}
              >
                <p className="text-xs font-bold">{active ? '✓ ' : ''}{mod.label}</p>
                <p className="font-rules mt-0.5 text-[11px] opacity-80">{mod.note}</p>
              </button>
            );
          })}
        </div>

        <div className="mt-4">
          <label className="mb-1.5 block font-display text-base font-bold uppercase text-stone-300">
            Monumento Active Mode em Messenia (máx. 1 no Oficial)
          </label>
          <select
            value={messeniaGod ?? ''}
            onChange={(e) =>
              setMesseniaGod(e.target.value ? (e.target.value as MonumentId) : null)
            }
            className="min-h-[44px] w-full rounded-lg border border-stone-700 bg-[#0d1014] px-3 text-sm text-stone-100"
          >
            {MESSENIA_OPTIONS.filter((opt) => ruleset === 'up-3.2' || !opt.up32Only).map((opt) => (
              <option key={opt.id ?? 'none'} value={opt.id ?? ''}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* 3. Monstros & Missões (Quests) na Partida */}
      <section className="hellas-panel rounded-xl p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 font-display text-xl font-bold uppercase text-orange-300">
            <LohMonsterIcon className="h-5 w-5 text-orange-400" />
            3. Monstros em Jogo ({selectedMonsterIds.length}/{monsters.length})
          </h3>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedMonsterIds([...BASE_MONSTER_IDS])}
              className="rounded border border-stone-700 bg-[#0d1014] px-2.5 py-1 text-xs text-stone-300 hover:border-[#F0CC7B]"
            >
              Só 7 Base
            </button>
            <button
              type="button"
              onClick={() => setSelectedMonsterIds(monsters.map((m) => m.id))}
              className="rounded border border-orange-500/45 bg-orange-950/35 px-2.5 py-1 text-xs text-orange-200"
            >
              Todos (15)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {monsters.map((m) => {
            const active = selectedMonsterIds.includes(m.id);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => toggleMonster(m.id)}
                className={`flex items-center gap-2 rounded-lg border p-1.5 text-left transition ${
                  active
                    ? 'border-orange-400 bg-orange-950/40 text-white'
                    : 'border-stone-800 bg-[#0d1014] text-stone-500 opacity-70 hover:opacity-100'
                }`}
              >
                <img
                  src={getMonsterArtPath(m.id)}
                  alt={m.name}
                  className="h-9 w-9 shrink-0 rounded object-cover"
                  loading="lazy"
                />
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-bold uppercase">{m.name}</p>
                  <p className="text-[10px] opacity-75">{m.source}</p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-4 border-t border-stone-800 pt-3">
          <h4 className="mb-2 flex items-center gap-1.5 font-display text-lg font-bold uppercase text-emerald-300">
            <LohQuestIcon className="h-4 w-4 text-emerald-400" />
            Missões / Quests Ativas ({selectedQuests.length})
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {QUEST_OPTIONS.map((q) => {
              const active = selectedQuests.includes(q.name);
              return (
                <button
                  key={q.name}
                  type="button"
                  onClick={() => toggleQuest(q.name)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition ${
                    active
                      ? 'border-emerald-400/70 bg-emerald-950/45 text-emerald-200'
                      : 'border-stone-800 bg-[#0d1014] text-stone-400 hover:border-stone-600'
                  }`}
                >
                  {active ? '✓ ' : ''}
                  {q.name} <span className="opacity-60">({q.source})</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Draft de Heróis */}
      <section className="hellas-panel rounded-xl p-4">
        <h3 className="mb-3 flex items-center gap-2 font-display text-xl font-bold uppercase text-[#F0CC7B]">
          <LohHelmIcon className="h-5 w-5 text-[#F0CC7B]" />
          4. Jogadores, Cores &amp; Heróis
        </h3>
        <div className="space-y-2.5">
          {players.map((player, idx) => (
            <div
              key={player.id}
              className="flex flex-wrap items-center gap-2.5 rounded-lg border border-stone-800 bg-[#0d1014] p-2.5"
            >
              <HeroCrest heroId={player.heroId} />
              <div className="grid flex-1 gap-2 sm:grid-cols-3">
                <input
                  type="text"
                  value={player.name}
                  onChange={(e) => updatePlayer(idx, { name: e.target.value })}
                  className="min-h-[42px] rounded-md border border-stone-700 bg-[#15191f] px-3 text-sm text-white"
                  placeholder={`Jogador ${idx + 1}`}
                />

                <select
                  value={player.color}
                  onChange={(e) => updatePlayer(idx, { color: e.target.value as PlayerColor })}
                  className="min-h-[42px] rounded-md border border-stone-700 bg-[#15191f] px-3 text-sm text-stone-200"
                >
                  {DEFAULT_COLORS.map((c) => (
                    <option key={c} value={c}>
                      Cor: {c.toUpperCase()}
                    </option>
                  ))}
                </select>

                <select
                  value={player.heroId}
                  onChange={(e) => updatePlayer(idx, { heroId: e.target.value as HeroId })}
                  className="min-h-[42px] rounded-md border border-stone-700 bg-[#15191f] px-3 text-sm text-stone-200"
                >
                  {heroes.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name} {h.id === 'leonidas' ? '★' : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Alertas e Validação */}
      {(validation.errors.length > 0 || validation.warnings.length > 0) && (
        <div className="space-y-2">
          {validation.errors.map((err) => (
            <div
              key={err}
              className="flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-950/35 p-3 text-xs text-rose-200"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{err}</span>
            </div>
          ))}
          {validation.warnings.map((warn) => (
            <div
              key={warn}
              className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-950/35 p-3 text-xs text-amber-200"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <span>{warn}</span>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        disabled={!validation.valid}
        onClick={() => onStartMatch(config)}
        className="hellas-btn-gold inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-xl px-6 font-display text-xl font-bold uppercase tracking-wider transition disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Play className="h-5 w-5" />
        Iniciar Partida na Mesa
      </button>
    </div>
  );
}
