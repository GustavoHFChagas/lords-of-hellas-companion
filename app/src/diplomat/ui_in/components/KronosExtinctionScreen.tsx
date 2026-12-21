import { useMemo, useState } from 'react';
import type {
  KronosAction,
  KronosDifficulty,
  KronosExtinctionState,
} from '../../../models/kronosExtinction';
import {
  dispatchKronosAction,
  evaluateKronosHunt,
  getKronosOutcome,
  getKronosStats,
} from '../../../controllers/kronosController';
import { LohMonsterIcon, LohMonumentIcon, LohTempleIcon } from './HellasArtwork';
import { ModeTeachingPanel } from './ModeTeachingPanel';
import { PhysicalSetupChecklist } from './PhysicalSetupChecklist';
import {
  ArrowLeft,
  ClipboardList,
  Flame,
  GraduationCap,
  Layers,
  Link2,
  Link2Off,
  Redo2,
  RotateCcw,
  ShieldAlert,
  Skull,
  Trophy,
  Undo2,
} from 'lucide-react';

interface KronosExtinctionScreenProps {
  readonly state: KronosExtinctionState;
  readonly canUndo: boolean;
  readonly canRedo: boolean;
  readonly onCommitState: (next: KronosExtinctionState) => void;
  readonly onStartFresh: (
    difficulty: KronosDifficulty,
    harderAnger: boolean,
    playerCount: 1 | 2 | 3,
  ) => void;
  readonly onUndo: () => void;
  readonly onRedo: () => void;
  readonly onExitToHub: () => void;
}

export function KronosExtinctionScreen({
  state,
  canUndo,
  canRedo,
  onCommitState,
  onStartFresh,
  onUndo,
  onRedo,
  onExitToHub,
}: KronosExtinctionScreenProps) {
  const [showNewConfig, setShowNewConfig] = useState(false);
  const [showTeaching, setShowTeaching] = useState(false);
  const [showSetupChecklist, setShowSetupChecklist] = useState(false);
  const [cfgDiff, setCfgDiff] = useState<KronosDifficulty>(state.difficulty);
  const [cfgHarder, setCfgHarder] = useState<boolean>(state.harderAnger);
  const [cfgPlayers, setCfgPlayers] = useState<1 | 2 | 3>(state.playerCount);

  const [huntTarget, setHuntTarget] = useState<'kronos' | 'monster'>('kronos');
  const [c1, setC1] = useState(3);
  const [c2, setC2] = useState(5);
  const [c3, setC3] = useState(2);

  const stats = useMemo(() => getKronosStats(state), [state]);
  const outcome = useMemo(() => getKronosOutcome(state), [state]);
  const huntCalc = useMemo(
    () =>
      evaluateKronosHunt({
        target: huntTarget,
        drawnCardValues: huntTarget === 'kronos' ? [c1, c2, c3] : [c1, c2],
      }),
    [huntTarget, c1, c2, c3],
  );

  const act = (action: KronosAction) => onCommitState(dispatchKronosAction(state, action));

  return (
    <div className="space-y-4">
      {/* Banner Oficial Kronos Expansion */}
      <div className="relative overflow-hidden rounded-2xl border border-red-500/55 shadow-2xl">
        <img
          src="./game-art/official/kronos-banner.webp"
          alt="Arte oficial Lords of Hellas — Kronos Expansion"
          className="h-40 w-full object-cover object-center sm:h-48"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#120707]/95 via-[#120707]/65 to-[#120707]/35" />
        <div className="absolute inset-0 flex flex-col justify-between p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={onExitToHub}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-stone-600/80 bg-black/65 px-3 text-xs font-semibold text-stone-100 hover:border-[#F0CC7B]"
            >
              <ArrowLeft className="h-4 w-4" />
              Hub
            </button>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                disabled={!canUndo}
                onClick={onUndo}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-stone-600 bg-black/70 px-2.5 text-xs font-semibold text-stone-200 hover:border-[#F0CC7B] disabled:opacity-35"
                title="Desfazer última ação"
              >
                <Undo2 className="h-3.5 w-3.5" />
                Undo
              </button>
              <button
                type="button"
                disabled={!canRedo}
                onClick={onRedo}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-stone-600 bg-black/70 px-2.5 text-xs font-semibold text-stone-200 hover:border-[#F0CC7B] disabled:opacity-35"
                title="Refazer ação"
              >
                <Redo2 className="h-3.5 w-3.5" />
                Redo
              </button>
              <button
                type="button"
                onClick={() => setShowSetupChecklist((v) => !v)}
                className={`inline-flex min-h-[38px] items-center gap-1 rounded-lg border px-2.5 text-xs font-bold ${
                  showSetupChecklist
                    ? 'border-emerald-400 bg-emerald-600 text-white'
                    : 'border-emerald-400/50 bg-black/70 text-emerald-200'
                }`}
              >
                <ClipboardList className="h-3.5 w-3.5" />
                Setup Mesa
              </button>
              <button
                type="button"
                onClick={() => setShowTeaching((v) => !v)}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 text-xs font-bold ${
                  showTeaching
                    ? 'hellas-btn-gold'
                    : 'border-cyan-400/60 bg-black/70 text-cyan-100 hover:border-cyan-300'
                }`}
              >
                <GraduationCap className="h-3.5 w-3.5" />
                {showTeaching ? 'Fechar Teaching' : 'Teaching (Como Jogar)'}
              </button>
              <button
                type="button"
                onClick={() => setShowNewConfig((v) => !v)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-red-400/60 bg-red-950/75 px-3 text-xs font-bold text-red-100 hover:bg-red-900/75"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Nova Sessão / Dificuldade
              </button>
            </div>
          </div>

          <div>
            <p className="font-hud text-[11px] font-bold uppercase tracking-[0.22em] text-red-300">
              Solo (2 Heróis) / Co-op (2–3p) · Christopher Park-Thomas v3.0
            </p>
            <h2 className="font-display text-3xl font-bold uppercase text-[#F0CC7B] sm:text-4xl">
              KrONOS A.I. EXTINCTION — ATO {state.act} (
              {state.act === 1 ? 'AWAKENING' : 'UNCHAINED'})
            </h2>
            <p className="text-xs text-stone-200">
              Início: <strong>{state.startingRegion}</strong> · Turno #{state.turnNumber} ·{' '}
              {state.harderAnger ? 'Harder Anger (+1/Build)' : 'Anger = Monumento Mais Alto'}
            </p>
          </div>
        </div>
      </div>

      {/* Checklist de Setup Físico — Kronos */}
      {showSetupChecklist && (
        <PhysicalSetupChecklist
          modeId="kronos-extinction"
          context={{
            kronosDifficulty: state.difficulty,
            kronosPlayerCount: state.playerCount,
          }}
          onClose={() => setShowSetupChecklist(false)}
        />
      )}

      {/* Teaching Mode Embutido — Kronos A.I. Extinction */}
      {showTeaching && (
        <ModeTeachingPanel initialModeId="kronos-extinction" allowSwitchMode={false} />
      )}

      {/* Painel de Nova Sessão */}
      {showNewConfig && (
        <section className="hellas-panel space-y-3 rounded-2xl border border-red-500/45 p-4 text-xs">
          <h3 className="font-display text-xl font-bold uppercase text-red-300">
            Configurar Nova Sessão de Kronos A.I. Extinction
          </h3>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <p className="mb-1 font-bold uppercase text-stone-300">Dificuldade (Início Kronos)</p>
              <div className="grid grid-cols-3 gap-1">
                {(['easy', 'moderate', 'hard'] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setCfgDiff(d)}
                    className={`min-h-[38px] rounded-lg border font-bold uppercase ${
                      cfgDiff === d
                        ? 'border-red-400 bg-red-600 text-white'
                        : 'border-stone-700 bg-[#0d1014] text-stone-300'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-1 font-bold uppercase text-stone-300">Jogadores</p>
              <div className="grid grid-cols-3 gap-1">
                {([1, 2, 3] as const).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setCfgPlayers(n)}
                    className={`min-h-[38px] rounded-lg border font-bold ${
                      cfgPlayers === n
                        ? 'hellas-btn-gold'
                        : 'border-stone-700 bg-[#0d1014] text-stone-300'
                    }`}
                  >
                    {n === 1 ? 'Solo 2H' : `${n}P Co-op`}
                  </button>
                ))}
              </div>
            </div>
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-stone-700 bg-[#0d1014] px-3">
              <input
                type="checkbox"
                checked={cfgHarder}
                onChange={(e) => setCfgHarder(e.target.checked)}
                className="h-4 w-4 accent-red-500"
              />
              <span>
                <strong>Harder Anger:</strong> +1 Anger por cada Build Monument
              </span>
            </label>
          </div>
          <button
            type="button"
            onClick={() => {
              onStartFresh(cfgDiff, cfgHarder, cfgPlayers);
              setShowNewConfig(false);
            }}
            className="hellas-btn-gold min-h-[44px] w-full rounded-xl font-display text-lg font-bold uppercase"
          >
            Reiniciar Sessão com estas Configurações
          </button>
        </section>
      )}

      {outcome.status !== 'ongoing' && (
        <div
          className={`flex items-center gap-3 rounded-2xl border-2 p-4 shadow-2xl ${
            outcome.status === 'victory'
              ? 'border-emerald-400 bg-emerald-950/90'
              : 'border-rose-500 bg-rose-950/90'
          }`}
        >
          {outcome.status === 'victory' ? (
            <Trophy className="h-8 w-8 shrink-0 text-[#F0CC7B]" />
          ) : (
            <ShieldAlert className="h-8 w-8 shrink-0 text-rose-300" />
          )}
          <div>
            <p className="font-display text-2xl font-bold uppercase text-white">
              {outcome.status === 'victory' ? 'VITÓRIA DOS HERÓIS!' : 'EXTINÇÃO — KrONOS VENCEU!'}
            </p>
            <p className="text-xs text-stone-100">{outcome.reason}</p>
          </div>
        </div>
      )}

      {/* STATS AUTOMÁTICOS DE KRONOS (MIGHT / ANGER / AUTHORITY) */}
      <div className="grid grid-cols-3 gap-2.5 text-center font-hud">
        <div className="loh-monster-frame rounded-xl p-3">
          <p className="text-[11px] font-bold uppercase text-orange-300">MIGHT (Monstros)</p>
          <p className="text-4xl font-bold text-white">{stats.might}</p>
          <p className="text-[10px] text-stone-300">
            {stats.might === 1 ? 'Ato 2: puxa Orders!' : 'Cap 5 (= nº Monstros)'}
          </p>
        </div>
        <div className="loh-monster-frame rounded-xl p-3">
          <p className="text-[11px] font-bold uppercase text-red-300">ANGER (Quebra 3/5)</p>
          <p className="text-4xl font-bold text-white">{stats.anger}</p>
          <p className="text-[10px] text-stone-300">
            {state.harderAnger ? `${state.buildMonumentCount} Builds` : 'Monumento mais alto'}
          </p>
        </div>
        <div className="loh-monster-frame rounded-xl p-3">
          <p className="text-[11px] font-bold uppercase text-rose-300">AUTHORITY (5=Derrota)</p>
          <p className="text-4xl font-bold text-white">{stats.authority}</p>
          <p className="text-[10px] text-stone-300">Lands Hostis no mapa</p>
        </div>
      </div>

      {/* TURNO DA IA DE KRONOS */}
      <section className="hellas-panel space-y-3 rounded-2xl border border-red-500/45 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 font-display text-2xl font-bold uppercase text-[#F0CC7B]">
            <Flame className="h-5 w-5 text-red-400" />
            Turno da I.A. de Kronos (Após cada turno de Herói)
          </h3>
          <button
            type="button"
            onClick={() => act({ type: 'BUILD_MONUMENT_TRIGGER' })}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-amber-400/60 bg-amber-950/40 px-3 text-xs font-bold text-amber-200 hover:bg-amber-900/50"
          >
            <LohMonumentIcon className="h-4 w-4" />
            Herói fez Build Monument
          </button>
        </div>

        {!state.firstTurnDone ? (
          <div className="rounded-xl border border-orange-500/45 bg-orange-950/25 p-3.5 text-xs">
            <p className="font-display text-xl font-bold uppercase text-orange-300">
              Turno 1 Especial (Kronos Joga Primeiro!)
            </p>
            <p className="mt-1 text-stone-200">
              Saque cartas de <strong>Kronos Orders</strong> até revelar 2 Monstros distintos
              (reembaralhe extras). Posicione por prioridade: 1. Regiões diferentes sem Kronos → 2.
              Templo sem Hoplites → 3. Templo → 4. Com Hoplites. Resolva o{' '}
              <strong>Monster Terror bônus</strong> de cada um!
            </p>
            <button
              type="button"
              onClick={() => act({ type: 'COMPLETE_FIRST_TURN' })}
              className="hellas-btn-gold mt-3 min-h-[44px] w-full rounded-xl font-display text-lg font-bold uppercase"
            >
              Confirmar Turno 1 Concluído
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <button
              type="button"
              disabled={outcome.status !== 'ongoing'}
              onClick={() => act({ type: 'DRAW_KRONOS_TURN' })}
              className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-700 via-rose-600 to-orange-600 font-display text-xl font-bold uppercase text-white shadow-xl transition hover:from-red-600 hover:to-orange-500 disabled:opacity-40"
            >
              <Layers className="h-5 w-5" />
              {state.act === 1
                ? `Executar Turno de Kronos — Sacar Carta Act 1 (${state.act1Deck.length}/19)`
                : `Executar Turno de Kronos — Consultar Matriz Ato 2 (M${stats.might}/A${stats.anger}/Au${stats.authority})`}
            </button>

            {state.act === 1 && state.lastAct1Card && (
              <div className="loh-ability-box rounded-xl border-red-400/70 p-4 text-xs">
                <p className="font-display text-2xl font-bold uppercase text-red-300">
                  {state.lastAct1Card.title}
                </p>
                <p className="mt-1 text-stone-100">{state.lastAct1Card.instruction}</p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {state.lastAct1Card.priorityList.map((item, idx) => (
                    <span
                      key={item}
                      className="rounded border border-amber-400/40 bg-amber-950/35 px-2 py-0.5 font-semibold text-amber-100"
                    >
                      {idx + 1}. {item}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {state.act === 2 && state.lastAct2Directive && (
              <div className="loh-monster-frame rounded-xl p-4 text-xs">
                <p className="font-display text-2xl font-bold uppercase text-orange-300">
                  {state.lastAct2Directive.title}
                </p>
                <ul className="mt-2 space-y-1.5 text-stone-100">
                  <li>• {state.lastAct2Directive.primaryStep}</li>
                  <li>• {state.lastAct2Directive.fallbackStep}</li>
                  <li className="text-amber-200">• {state.lastAct2Directive.moveStep}</li>
                </ul>
              </div>
            )}
          </div>
        )}
      </section>

      {/* CORRENTES + CONTADORES DA MESA */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="hellas-panel space-y-2.5 rounded-2xl p-4">
          <h3 className="flex items-center gap-2 font-display text-2xl font-bold uppercase text-amber-300">
            <Link2Off className="h-5 w-5" />
            Correntes de Kronos (Quebra: Templos 2/4/6 &amp; Anger 3/5)
          </h3>
          <p className="text-[11px] text-stone-400">
            Kronos Wrath inicia em jogo (ignore poder ativo; Wounds valem). Correntes quebradas
            disparam todo início de turno de Kronos (Human Chooses — exceto Gift of Gaia!).
          </p>
          <div className="space-y-2">
            {state.chains.map((chain, idx) => (
              <div
                key={chain.id}
                className={`rounded-xl border p-3 text-xs ${
                  chain.broken
                    ? 'border-red-500/60 bg-red-950/30'
                    : 'border-stone-800 bg-[#0d1014] text-stone-400'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-display text-lg font-bold uppercase text-white">
                    {chain.broken ? (
                      <Link2Off className="h-4 w-4 text-red-400" />
                    ) : (
                      <Link2 className="h-4 w-4 text-stone-500" />
                    )}
                    {chain.broken ? chain.name : `Corrente #${idx + 1} (Intacta)`}
                  </span>
                  {chain.broken && (
                    <button
                      type="button"
                      onClick={() => act({ type: 'TOGGLE_CHAIN_USED', chainId: chain.id })}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                        chain.usedThisCycle
                          ? 'bg-stone-800 text-stone-400 line-through'
                          : 'bg-red-600 text-white'
                      }`}
                    >
                      {chain.usedThisCycle ? 'Usada' : 'Marcar Usada'}
                    </button>
                  )}
                </div>
                {chain.broken && (
                  <p className="mt-1 text-stone-200">{chain.activePower}</p>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="hellas-panel space-y-3 rounded-2xl p-4">
          <h3 className="flex items-center gap-2 font-display text-2xl font-bold uppercase text-[#F0CC7B]">
            <LohTempleIcon className="h-5 w-5" />
            Contadores da Mesa &amp; Variantes
          </h3>
          <div className="grid grid-cols-2 gap-2 text-center text-xs">
            {(
              [
                { label: 'Monstros no Mapa (Might)', val: state.monstersOnMap, type: 'ADJUST_MONSTERS' as const },
                { label: 'Monumento +Alto (Anger)', val: state.tallestMonumentLevel, type: 'ADJUST_TALLEST_MONUMENT' as const },
                { label: 'Lands Hostis (5=Derrota)', val: state.hostileLands, type: 'ADJUST_HOSTILE_LANDS' as const },
                { label: 'Templos Destruídos (2/4/6)', val: state.destroyedTemples, type: 'ADJUST_DESTROYED_TEMPLES' as const },
                { label: 'Monumentos Destruídos (3=Derrota)', val: state.destroyedMonuments, type: 'ADJUST_DESTROYED_MONUMENTS' as const },
                { label: 'Lands dos Heróis (4=Vitória)', val: state.heroesLandsControlled, type: 'ADJUST_HERO_LANDS' as const },
              ]
            ).map(({ label, val, type }) => (
              <div key={type} className="rounded-xl border border-stone-800 bg-[#0d1014] p-2">
                <p className="text-[10px] text-stone-400">{label}</p>
                <div className="mt-1 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => act({ type, delta: -1 })}
                    className="h-7 w-7 rounded bg-stone-800 font-bold text-white"
                  >
                    -
                  </button>
                  <span className="font-hud text-xl font-bold text-white">{val}</span>
                  <button
                    type="button"
                    onClick={() => act({ type, delta: 1 })}
                    className="h-7 w-7 rounded bg-stone-800 font-bold text-white"
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <button
              type="button"
              onClick={() => act({ type: 'TOGGLE_TARTAR_DOOR' })}
              className={`min-h-[38px] flex-1 rounded-lg border px-2.5 font-semibold ${
                state.closureOfTartarDone
                  ? 'border-emerald-400 bg-emerald-950/50 text-emerald-200'
                  : 'border-stone-700 bg-[#0d1014] text-stone-300'
              }`}
            >
              {state.closureOfTartarDone ? '✓ ' : ''}Closure of Tartar Door
            </button>
            <button
              type="button"
              onClick={() => act({ type: 'TOGGLE_OMPHALOS' })}
              className={`min-h-[38px] flex-1 rounded-lg border px-2.5 font-semibold ${
                state.findingOmphalosActive
                  ? 'border-amber-400 bg-amber-950/50 text-amber-200'
                  : 'border-stone-700 bg-[#0d1014] text-stone-300'
              }`}
            >
              {state.findingOmphalosActive ? '✓ ' : ''}Finding Omphalos (Remove Tokens c/ Monstro)
            </button>
            <button
              type="button"
              onClick={() => act({ type: 'MARK_KRONOS_SLAIN' })}
              className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-400 px-3 font-bold text-[#0b140f]"
            >
              <Skull className="h-4 w-4" />
              Registrar Abate de Kronos (Vitória!)
            </button>
          </div>
        </section>
      </div>

      {/* ASSISTENTE DE CAÇADA ESPECIAL (VS KRONOS 3 CARTAS / VS MONSTRO 2 CARTAS) */}
      <section className="hellas-panel space-y-3 rounded-2xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 font-display text-2xl font-bold uppercase text-orange-300">
            <LohMonsterIcon className="h-5 w-5" />
            Assistente de Contra-Ataque na Caçada (Regras Extinction)
          </h3>
          <div className="flex gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => setHuntTarget('kronos')}
              className={`min-h-[34px] rounded-lg px-3 font-bold ${
                huntTarget === 'kronos' ? 'bg-red-600 text-white' : 'bg-stone-900 text-stone-400'
              }`}
            >
              Vs. Kronos (3 Cartas)
            </button>
            <button
              type="button"
              onClick={() => setHuntTarget('monster')}
              className={`min-h-[34px] rounded-lg px-3 font-bold ${
                huntTarget === 'monster' ? 'bg-orange-600 text-white' : 'bg-stone-900 text-stone-400'
              }`}
            >
              Vs. Monstro (2 Cartas)
            </button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-4">
          {[
            { label: 'Carta 1', val: c1, set: setC1 },
            { label: 'Carta 2', val: c2, set: setC2 },
            ...(huntTarget === 'kronos' ? [{ label: 'Carta 3', val: c3, set: setC3 }] : []),
          ].map(({ label, val, set }) => (
            <label key={label} className="space-y-1 text-xs">
              <span className="text-stone-400">{label}</span>
              <input
                type="number"
                min={0}
                max={10}
                value={val}
                onChange={(e) => set(Math.max(0, Number(e.target.value) || 0))}
                className="min-h-[42px] w-full rounded-xl border border-stone-700 bg-[#0d1014] px-3 font-hud text-lg font-bold text-white"
              />
            </label>
          ))}
          <div className="flex flex-col justify-center rounded-xl border border-red-500/45 bg-red-950/35 p-2.5 text-center">
            <span className="text-[10px] font-bold uppercase text-red-200">Ataque Final</span>
            <span className="font-hud text-3xl font-bold text-white">{huntCalc.attackValue}</span>
          </div>
        </div>
        <p className="text-xs text-stone-200">
          <strong>{huntCalc.summary}</strong> {huntCalc.effectRule}
        </p>
      </section>
    </div>
  );
}
