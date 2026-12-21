import { useMemo, useState } from 'react';
import type {
  Automa11Action,
  Automa11State,
  AutomaSpecialActionId,
  AutomaVpInput,
} from '../../../models/automa11';
import {
  AUTOMA_HERO_TABLE,
  computeAutomaVp,
  dispatchAutoma11Action,
  previewAutoma11Scores,
} from '../../../controllers/automaController';
import { HeroCrest, LohBattleIcon, LohHelmIcon, LohMonumentIcon } from './HellasArtwork';
import { ModeTeachingPanel } from './ModeTeachingPanel';
import { PhysicalSetupChecklist } from './PhysicalSetupChecklist';
import {
  AlertTriangle,
  ArrowLeft,
  Calculator,
  ClipboardList,
  Dices,
  GraduationCap,
  RefreshCw,
  ShieldAlert,
  Trophy,
} from 'lucide-react';

interface Automa11ScreenProps {
  readonly state: Automa11State;
  readonly onCommitState: (next: Automa11State) => void;
  readonly onExitToHub: () => void;
}

export function Automa11Screen({ state, onCommitState, onExitToHub }: Automa11ScreenProps) {
  const [subTab, setSubTab] = useState<'planner' | 'vp' | 'teaching'>('planner');
  const [showSetupChecklist, setShowSetupChecklist] = useState(false);
  const [vpEntries, setVpEntries] = useState<AutomaVpInput[]>([
    {
      playerName: 'Você (Humano)',
      isAutoma: false,
      totalControlledPopulation: 8,
      regionsInFullLands: 3,
      templesControlled: 2,
      gloryTokens: 1,
      monstersSlain: 1,
    },
    {
      playerName: `Automa (${state.heroId.toUpperCase()})`,
      isAutoma: true,
      totalControlledPopulation: 7,
      regionsInFullLands: 4,
      templesControlled: 2,
      gloryTokens: 1,
      monstersSlain: 1,
    },
  ]);

  const act = (action: Automa11Action) => onCommitState(dispatchAutoma11Action(state, action));
  const liveScores = useMemo(() => previewAutoma11Scores(state), [state]);
  const heroRow = useMemo(
    () => AUTOMA_HERO_TABLE.find((h) => h.heroId === state.heroId) ?? AUTOMA_HERO_TABLE[0]!,
    [state.heroId],
  );
  const vpResults = useMemo(
    () =>
      vpEntries
        .map((e) => computeAutomaVp(e))
        .sort((a, b) => {
          if (b.totalVp !== a.totalVp) return b.totalVp - a.totalVp;
          return a.isAutoma === b.isAutoma ? 0 : a.isAutoma ? -1 : 1; // Desempate 1: Automa vence!
        }),
    [vpEntries],
  );

  return (
    <div className="space-y-4">
      {/* Cabeçalho Automa 1.1 */}
      <div className="hellas-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-400/45 p-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExitToHub}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-stone-700 bg-[#0d1014] px-3 text-xs font-semibold text-stone-200 hover:border-[#F0CC7B]"
          >
            <ArrowLeft className="h-4 w-4" />
            Hub
          </button>
          <HeroCrest heroId={state.heroId} />
          <div>
            <p className="font-hud text-[11px] font-bold uppercase tracking-widest text-cyan-300">
              Unofficial Automa 1.1 (@STEELHE4RT · Requer UP 3.2)
            </p>
            <h2 className="font-display text-2xl font-bold uppercase text-[#F0CC7B]">
              {heroRow.heroName} — Planning Scores (0–7) &amp; Hero Realignment
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSubTab('planner')}
            className={`min-h-[38px] rounded-lg px-3 text-xs font-bold ${
              subTab === 'planner' ? 'hellas-btn-gold' : 'border border-stone-700 bg-[#0d1014] text-stone-300'
            }`}
          >
            <Calculator className="mr-1 inline h-3.5 w-3.5" />
            Motor de Turno
          </button>
          <button
            type="button"
            onClick={() => setSubTab('vp')}
            className={`min-h-[38px] rounded-lg px-3 text-xs font-bold ${
              subTab === 'vp' ? 'hellas-btn-gold' : 'border border-stone-700 bg-[#0d1014] text-stone-300'
            }`}
          >
            <Trophy className="mr-1 inline h-3.5 w-3.5" />
            King of Kings VP
          </button>
          <button
            type="button"
            onClick={() => setShowSetupChecklist((v) => !v)}
            className={`min-h-[38px] rounded-lg border px-3 text-xs font-bold ${
              showSetupChecklist
                ? 'border-emerald-400 bg-emerald-600 text-white'
                : 'border-emerald-400/50 bg-[#0d1014] text-emerald-200'
            }`}
          >
            <ClipboardList className="mr-1 inline h-3.5 w-3.5" />
            Setup Mesa
          </button>
          <button
            type="button"
            onClick={() => setSubTab('teaching')}
            className={`min-h-[38px] rounded-lg px-3 text-xs font-bold ${
              subTab === 'teaching' ? 'hellas-btn-gold' : 'border border-stone-700 bg-[#0d1014] text-stone-300'
            }`}
          >
            <GraduationCap className="mr-1 inline h-3.5 w-3.5" />
            Teaching
          </button>
        </div>
      </div>

      {showSetupChecklist && (
        <PhysicalSetupChecklist
          modeId="steelheart-automa"
          context={{ automaHeroName: heroRow.heroName }}
          onClose={() => setShowSetupChecklist(false)}
        />
      )}

      <div className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-950/20 px-3.5 py-2 text-xs text-amber-100">
        <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300" />
        <span>
          <strong>Compatibilidade Automa 1.1:</strong> opera sobre <strong>UP 3.2</strong> (remova{' '}
          <em>Bluff</em> e <em>Attrition</em>). Incompatível com <strong>Hades Active</strong> e{' '}
          <strong>Atlas</strong>.
        </span>
      </div>

      {subTab === 'planner' && (
        <div className="space-y-4">
          {/* Seleção de Herói + Região Inicial + Prioridades */}
          <section className="hellas-panel grid gap-4 rounded-2xl p-4 lg:grid-cols-2">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label className="flex-1 text-xs">
                  <span className="font-bold uppercase text-[#F0CC7B]">Herói do Automa</span>
                  <select
                    value={state.heroId}
                    onChange={(e) =>
                      act({ type: 'SELECT_HERO', heroId: e.target.value as Automa11State['heroId'] })
                    }
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-stone-700 bg-[#0d1014] px-3 text-sm font-semibold text-white"
                  >
                    {AUTOMA_HERO_TABLE.map((h) => (
                      <option key={h.heroId} value={h.heroId}>
                        {h.heroName} (L:{h.initialPriority.leadership} · S:{h.initialPriority.strength}{' '}
                        · Sp:{h.initialPriority.speed})
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  onClick={() => act({ type: 'ROLL_STARTING_REGION' })}
                  className="mt-5 inline-flex min-h-[42px] items-center gap-1 rounded-xl border border-cyan-400/50 bg-cyan-950/40 px-3 text-xs font-bold text-cyan-200"
                >
                  <Dices className="h-4 w-4" />
                  Região Inicial
                </button>
              </div>
              <p className="text-[11px] text-stone-300">
                <strong>Starting Bonus:</strong> {heroRow.startingBonusNote}
                {state.startingRegionRolled && (
                  <span className="ml-2 font-bold text-cyan-300">
                    ★ Sorteada: {state.startingRegionRolled}
                  </span>
                )}
              </p>
            </div>

            <div>
              <p className="mb-1.5 text-xs font-bold uppercase text-[#F0CC7B]">
                Hero Priorities Atuais (Desempate = Inicial)
              </p>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                {(['leadership', 'strength', 'speed'] as const).map((k) => (
                  <div key={k} className="rounded-xl border border-stone-800 bg-[#0d1014] p-2">
                    <p className="font-bold uppercase text-stone-300">{k}</p>
                    <div className="mt-1 flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => act({ type: 'ADJUST_PRIORITY', key: k, delta: -1 })}
                        className="h-7 w-7 rounded bg-stone-800 font-bold text-white"
                      >
                        -
                      </button>
                      <span className="font-hud text-xl font-bold text-[#F0CC7B]">
                        {state.priorities[k]}
                      </span>
                      <button
                        type="button"
                        onClick={() => act({ type: 'ADJUST_PRIORITY', key: k, delta: 1 })}
                        className="h-7 w-7 rounded bg-stone-800 font-bold text-white"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Painel Rápido de Inputs do Tabuleiro */}
          <section className="hellas-panel space-y-3 rounded-2xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 font-display text-2xl font-bold uppercase text-[#F0CC7B]">
                <LohHelmIcon className="h-5 w-5" />
                Estado Atual do Automa na Mesa
              </h3>
              <button
                type="button"
                onClick={() => act({ type: 'RESET_ROUND_TOKENS' })}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-amber-400/50 bg-amber-950/35 px-3 text-xs font-bold text-amber-200"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Reset Build Monument
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4 lg:grid-cols-6">
              {(
                [
                  { k: 'hoplitesOnBoard', label: 'Hoplites Mapa' },
                  { k: 'hoplitesInSupply', label: 'Hoplites Reserva' },
                  { k: 'maxArmyInOneRegion', label: 'Maior Exército' },
                  { k: 'combatCardsInHand', label: 'Combat Cards' },
                  { k: 'injuries', label: 'Injuries' },
                  { k: 'controlTokensOnMap', label: 'Regiões Contr.' },
                  { k: 'citiesControlled', label: 'Cidades' },
                  { k: 'shrinesControlled', label: 'Shrines' },
                  { k: 'templesControlled', label: 'Templos Automa' },
                  { k: 'totalTemplesAllPlayers', label: 'Templos Total' },
                  { k: 'gloryTokens', label: 'Glory Tokens' },
                  { k: 'monstersOnBoard', label: 'Monstros Mapa' },
                ] as const
              ).map(({ k, label }) => (
                <label key={k} className="rounded-xl border border-stone-800 bg-[#0d1014] p-2">
                  <span className="block text-[10px] uppercase text-stone-400">{label}</span>
                  <input
                    type="number"
                    min={0}
                    max={20}
                    value={state.inputs[k]}
                    onChange={(e) =>
                      act({
                        type: 'UPDATE_INPUTS',
                        patch: { [k]: Math.max(0, Number(e.target.value) || 0) },
                      })
                    }
                    className="mt-1 h-8 w-full rounded border border-stone-700 bg-black/60 px-2 font-hud text-base font-bold text-white"
                  />
                </label>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 text-xs text-stone-200">
              <label className="inline-flex cursor-pointer items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={state.inputs.performedQuestStepThisTurn}
                  onChange={(e) =>
                    act({
                      type: 'UPDATE_INPUTS',
                      patch: { performedQuestStepThisTurn: e.target.checked },
                    })
                  }
                />
                Fez Quest Step neste turno
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={state.inputs.draftOnNextTempleSlot}
                  onChange={(e) =>
                    act({
                      type: 'UPDATE_INPUTS',
                      patch: { draftOnNextTempleSlot: e.target.checked },
                    })
                  }
                />
                Próximo Templo dispara Blessing Draft
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={state.inputs.allTemplesBuilt}
                  onChange={(e) =>
                    act({ type: 'UPDATE_INPUTS', patch: { allTemplesBuilt: e.target.checked } })
                  }
                />
                Todos os Templos já construídos
              </label>
            </div>
          </section>

          {/* PLANNING SCORES EM TEMPO REAL + ROLAR AUTOMA DIE */}
          <section className="hellas-panel space-y-3 rounded-2xl border border-cyan-400/45 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 font-display text-2xl font-bold uppercase text-cyan-300">
                <LohMonumentIcon className="h-5 w-5" />
                Planning Scores (0–7) &amp; Decisão do Automa Die
              </h3>
              <button
                type="button"
                onClick={() => act({ type: 'PLAN_TURN' })}
                className="hellas-btn-gold inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 font-display text-lg font-bold uppercase"
              >
                <Dices className="h-5 w-5" />
                Rolar Automa Die (Escolher Ação)
              </button>
            </div>

            {state.lastPlan && (
              <div className="loh-ability-box rounded-xl border-cyan-400/75 p-4 text-xs">
                <p className="font-display text-2xl font-bold uppercase text-cyan-300">
                  PLANNED ACTION: {state.lastPlan.plannedAction.toUpperCase()}
                  {state.lastPlan.supportingAction
                    ? ` · SUPPORTING: ${state.lastPlan.supportingAction.toUpperCase()}`
                    : ''}
                </p>
                <p className="mt-1 text-stone-200">
                  Dado: <strong>{state.lastPlan.dieLabel}</strong> · Top 3:{' '}
                  {state.lastPlan.topThree
                    .map((s) => `${s.label} (${s.score})`)
                    .join(' · ')}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      act({ type: 'TOGGLE_USED_ACTION', actionId: state.lastPlan!.plannedAction })
                    }
                    className="min-h-[34px] rounded-lg bg-emerald-400 px-3 font-bold text-[#0a140f]"
                  >
                    ✓ Marcar {state.lastPlan.plannedAction.toUpperCase()} como Usada
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      act({ type: 'MARK_ACTION_FAILED', actionId: state.lastPlan!.plannedAction })
                    }
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-rose-500/60 bg-rose-950/60 px-3 font-bold text-rose-200"
                  >
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Ação Falhou (Marker / Realignment)
                  </button>
                </div>
              </div>
            )}

            {state.lastRealignmentNote && (
              <div className="rounded-xl border border-amber-400/60 bg-amber-950/35 p-3 text-xs font-semibold text-amber-100">
                ★ {state.lastRealignmentNote}
              </div>
            )}

            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {liveScores.map((s) => {
                const used = state.inputs.usedActions.includes(s.actionId);
                return (
                  <div
                    key={s.actionId}
                    className={`rounded-xl border p-3 text-xs ${
                      s.unavailableReason
                        ? 'border-stone-800 bg-stone-950/60 opacity-55'
                        : state.lastPlan?.plannedAction === s.actionId
                          ? 'border-cyan-400 bg-cyan-950/35 ring-1 ring-cyan-400/50'
                          : 'border-stone-700 bg-[#0d1014]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-lg font-bold uppercase text-white">
                        {s.label}
                      </span>
                      <span className="font-hud text-2xl font-bold text-[#F0CC7B]">{s.score}</span>
                    </div>
                    {s.unavailableReason ? (
                      <p className="mt-1 text-[10px] text-rose-300">{s.unavailableReason}</p>
                    ) : (
                      <ul className="mt-1 space-y-0.5 text-[10px] text-stone-300">
                        {s.reasons.map((r) => (
                          <li key={r}>{r}</li>
                        ))}
                      </ul>
                    )}
                    {s.actionId !== 'build-monument' && (
                      <button
                        type="button"
                        onClick={() =>
                          act({
                            type: 'TOGGLE_USED_ACTION',
                            actionId: s.actionId as AutomaSpecialActionId,
                          })
                        }
                        className="mt-2 w-full rounded border border-stone-700 py-1 text-[10px] font-semibold text-stone-300 hover:border-[#F0CC7B]"
                      >
                        {used ? 'Desmarcar Usada' : 'Marcar Usada'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* CALCULADORA DE ENDGAME KING OF KINGS POR VP */}
      {subTab === 'vp' && (
        <section className="hellas-panel space-y-4 rounded-2xl p-4">
          <h3 className="flex items-center gap-2 font-display text-2xl font-bold uppercase text-[#F0CC7B]">
            <LohBattleIcon className="h-5 w-5" />
            Endgame King of Kings — Pontos de Vitória (VP)
          </h3>
          <p className="text-xs text-stone-300">
            Fórmula Automa 1.1: <strong>1 VP</strong> por População controlada +{' '}
            <strong>2 VP</strong> por Região em Land completa + <strong>3 VP</strong> por Templo +{' '}
            <strong>5 VP</strong> por Glory Token + <strong>8 VP</strong> por Monstro abatido.
            (Desempate: Automa → Controle do Monumento → Ordem de turno.)
          </p>

          <div className="grid gap-3 md:grid-cols-2">
            {vpEntries.map((entry, idx) => (
              <div key={entry.playerName} className="rounded-xl border border-stone-700 bg-[#0d1014] p-3 text-xs">
                <p className="mb-2 font-display text-xl font-bold uppercase text-cyan-300">
                  {entry.playerName}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { k: 'totalControlledPopulation', l: 'População (x1)' },
                      { k: 'regionsInFullLands', l: 'Regiões em Land (x2)' },
                      { k: 'templesControlled', l: 'Templos (x3)' },
                      { k: 'gloryTokens', l: 'Glory Tokens (x5)' },
                      { k: 'monstersSlain', l: 'Monstros (x8)' },
                    ] as const
                  ).map(({ k, l }) => (
                    <label key={k} className="space-y-0.5">
                      <span className="text-[10px] text-stone-400">{l}</span>
                      <input
                        type="number"
                        min={0}
                        max={40}
                        value={entry[k]}
                        onChange={(e) =>
                          setVpEntries((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, [k]: Math.max(0, Number(e.target.value) || 0) } : row,
                            ),
                          )
                        }
                        className="h-8 w-full rounded border border-stone-700 bg-black/50 px-2 font-hud text-sm font-bold text-white"
                      />
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            {vpResults.map((res, idx) => (
              <div
                key={res.playerName}
                className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 ${
                  idx === 0
                    ? 'border-[#F0CC7B] bg-amber-950/35'
                    : 'border-stone-800 bg-[#0d1014]'
                }`}
              >
                <div>
                  <p className="font-display text-xl font-bold uppercase text-white">
                    #{idx + 1} {res.playerName} {idx === 0 ? '★ VENCEDOR' : ''}
                  </p>
                  <p className="text-[11px] text-stone-300">{res.breakdown}</p>
                </div>
                <span className="font-hud text-3xl font-bold text-[#F0CC7B]">
                  {res.totalVp} VP
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {subTab === 'teaching' && (
        <ModeTeachingPanel initialModeId="steelheart-automa" allowSwitchMode={false} />
      )}
    </div>
  );
}
