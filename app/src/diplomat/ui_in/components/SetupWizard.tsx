import { useMemo, useState } from 'react';
import type {
  CompetitivePlayerConfig,
  CompetitiveSetupConfig,
  PlayerColor,
} from '../../../models/competitive';
import type { HeroId, HeroSpec, MonumentId } from '../../../models/entities';
import type { ExpansionId } from '../../../models/ruleset';
import { validateSetup } from '../../../controllers/competitiveController';
import { HeroCrest } from './HellasArtwork';
import { AlertTriangle, CheckCircle2, Play, ArrowLeft } from 'lucide-react';

interface SetupWizardProps {
  readonly heroes: readonly HeroSpec[];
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

const EXPANSION_OPTIONS: readonly { id: ExpansionId; label: string; note: string }[] = [
  { id: 'leonidas', label: 'Leonidas (KSE)', note: 'Herói com +1 Força/Casualty' },
  { id: 'dark-ages', label: 'Dark Ages + Atlantis', note: '5p, Poseidon/Hades/Hephaestus' },
  { id: 'troy', label: 'City of Steel (Troy)', note: '6p, Hector, Army Upgrades' },
  { id: 'apollo', label: 'Lord of the Sun (Apollo)', note: '9 Muses + Apollo Monument' },
  { id: 'atlas', label: 'Atlas', note: 'Hesperides Garden / Overload' },
  { id: 'kronos', label: 'Kronos (Cassandra)', note: 'Hero Cassandra' },
];

const MESSENIA_OPTIONS: readonly { id: MonumentId | null; label: string }[] = [
  { id: null, label: 'Nenhum (Apenas Base: Zeus, Athena, Hermes)' },
  { id: 'poseidon', label: 'Poseidon (Active — Fleet & Ports)' },
  { id: 'hades', label: 'Hades (Active — Underworld & Gates)' },
  { id: 'hephaestus', label: 'Hephaestus (Active — Relics & Reforge)' },
  { id: 'apollo', label: 'Apollo (Active — 9 Muses)' },
  { id: 'atlas', label: 'Atlas (Hesperides Garden / Overload)' },
];

export function SetupWizard({ heroes, onStartMatch, onCancel }: SetupWizardProps) {
  const [playerCount, setPlayerCount] = useState<2 | 3 | 4 | 5 | 6>(3);
  const [expansions, setExpansions] = useState<ExpansionId[]>(['leonidas']);
  const [messeniaGod, setMesseniaGod] = useState<MonumentId | null>(null);
  const [players, setPlayers] = useState<CompetitivePlayerConfig[]>([
    { id: 'p1', name: 'Jogador 1', color: 'red', heroId: 'leonidas' },
    { id: 'p2', name: 'Jogador 2', color: 'blue', heroId: 'achilles' },
    { id: 'p3', name: 'Jogador 3', color: 'yellow', heroId: 'heracles' },
  ]);

  const handlePlayerCountChange = (count: 2 | 3 | 4 | 5 | 6) => {
    setPlayerCount(count);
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

  const updatePlayer = (index: number, patch: Partial<CompetitivePlayerConfig>) => {
    setPlayers((prev) => prev.map((p, i) => (i === index ? { ...p, ...patch } : p)));
  };

  const config: CompetitiveSetupConfig = useMemo(
    () => ({
      ruleset: 'official',
      playerCount,
      expansions,
      messeniaGod,
      players,
    }),
    [playerCount, expansions, messeniaGod, players],
  );

  const validation = useMemo(() => validateSetup(config), [config]);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-hud text-xs font-bold uppercase tracking-widest text-cyan-300">
            Modo Competitivo · Fase 1
          </p>
          <h2 className="font-display text-2xl font-bold text-[#E6C27A]">
            Configurar Nova Partida
          </h2>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 text-xs font-semibold text-slate-300 hover:border-[#C89B54]/50"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar
        </button>
      </div>

      {/* 1. Jogadores */}
      <section className="hellas-panel rounded-2xl p-4">
        <h3 className="mb-3 font-display text-sm font-bold uppercase tracking-wider text-[#F0CC7B]">
          1. Número de Jogadores
        </h3>
        <div className="grid grid-cols-5 gap-2">
          {([2, 3, 4, 5, 6] as const).map((count) => (
            <button
              key={count}
              type="button"
              onClick={() => handlePlayerCountChange(count)}
              className={`min-h-[48px] rounded-xl border font-hud text-lg font-bold transition ${
                playerCount === count
                  ? 'hellas-btn-gold border-[#F0CC7B]'
                  : 'border-stone-700 bg-[#120e0c] text-stone-300 hover:border-[#D4A14A]/60'
              }`}
            >
              {count}P
            </button>
          ))}
        </div>
      </section>

      {/* 2. Expansões & Deus em Messenia */}
      <section className="hellas-panel rounded-2xl p-4">
        <h3 className="mb-3 font-display text-sm font-bold uppercase tracking-wider text-[#F0CC7B]">
          2. Expansões &amp; Monumento Ativo em Messenia
        </h3>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {EXPANSION_OPTIONS.map((exp) => {
            const active = expansions.includes(exp.id);
            return (
              <button
                key={exp.id}
                type="button"
                onClick={() => toggleExpansion(exp.id)}
                className={`rounded-xl border p-3 text-left transition ${
                  active
                    ? 'border-cyan-400/70 bg-cyan-950/40 text-cyan-100'
                    : 'border-stone-800 bg-[#120e0c] text-stone-300 hover:border-[#D4A14A]/50'
                }`}
              >
                <p className="text-sm font-semibold">{exp.label}</p>
                <p className="mt-0.5 text-xs text-stone-400">{exp.note}</p>
              </button>
            );
          })}
        </div>

        <div className="mt-4">
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-400">
            Monumento Active Mode em Messenia (máx. 1 no Oficial)
          </label>
          <select
            value={messeniaGod ?? ''}
            onChange={(e) =>
              setMesseniaGod(e.target.value ? (e.target.value as MonumentId) : null)
            }
            className="min-h-[44px] w-full rounded-xl border border-stone-700 bg-[#120e0c] px-3 text-sm text-stone-100"
          >
            {MESSENIA_OPTIONS.map((opt) => (
              <option key={opt.id ?? 'none'} value={opt.id ?? ''}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* 3. Draft de Heróis */}
      <section className="hellas-panel rounded-2xl p-4">
        <h3 className="mb-3 font-display text-sm font-bold uppercase tracking-wider text-[#F0CC7B]">
          3. Jogadores, Cores &amp; Heróis
        </h3>
        <div className="space-y-3">
          {players.map((player, idx) => (
            <div
              key={player.id}
              className="flex flex-wrap items-center gap-2.5 rounded-xl border border-stone-800 bg-[#120e0c] p-3"
            >
              <HeroCrest heroId={player.heroId} />
              <div className="grid flex-1 gap-2 sm:grid-cols-3">
                <input
                  type="text"
                  value={player.name}
                  onChange={(e) => updatePlayer(idx, { name: e.target.value })}
                  className="min-h-[42px] rounded-lg border border-stone-700 bg-[#1a1410] px-3 text-sm text-white"
                  placeholder={`Jogador ${idx + 1}`}
                />

                <select
                  value={player.color}
                  onChange={(e) => updatePlayer(idx, { color: e.target.value as PlayerColor })}
                  className="min-h-[42px] rounded-lg border border-stone-700 bg-[#1a1410] px-3 text-sm text-stone-200"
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
                  className="min-h-[42px] rounded-lg border border-stone-700 bg-[#1a1410] px-3 text-sm text-stone-200"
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
              className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{err}</span>
            </div>
          ))}
          {validation.warnings.map((warn) => (
            <div
              key={warn}
              className="flex items-start gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200"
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
        className="hellas-btn-gold inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl px-6 font-display text-base font-bold transition disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Play className="h-5 w-5" />
        Iniciar Partida na Mesa
      </button>
    </div>
  );
}
