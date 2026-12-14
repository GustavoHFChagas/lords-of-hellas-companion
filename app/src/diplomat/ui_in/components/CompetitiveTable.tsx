import { useMemo, useRef, useState } from 'react';
import type {
  CompetitiveMatchState,
  RegularActionId,
  SpecialActionId,
} from '../../../models/competitive';
import {
  applyAdjustMonumentPriests,
  applyBuildMonument,
  applyDismissBlessingDraft,
  applyEndTurn,
  applySpecialAction,
  applyToggleRegularAction,
  applyToggleSetupItem,
  applyUpdatePlayerStats,
  applyUpdateRegion,
  exportMatchJson,
  importMatchJson,
  projectCompetitiveViewModel,
  queryCompendium,
} from '../../../controllers/competitiveController';
import { HellasSvgMap } from './HellasSvgMap';
import { BattleHuntPanel } from './BattleHuntPanel';
import { CompendiumPanel } from './CompendiumPanel';
import { HeroCrest, MONUMENT_THEME } from './HellasArtwork';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Crown,
  Download,
  Landmark,
  Map as MapIcon,
  Redo2,
  Swords,
  Trophy,
  Undo2,
  Upload,
} from 'lucide-react';

interface CompetitiveTableProps {
  readonly state: CompetitiveMatchState;
  readonly canUndo: boolean;
  readonly canRedo: boolean;
  readonly onCommitState: (next: CompetitiveMatchState) => void;
  readonly onUndo: () => void;
  readonly onRedo: () => void;
  readonly onExitToHub: () => void;
}

type TableTab = 'table' | 'map' | 'combat' | 'compendium';

const REGULAR_ACTIONS: readonly { id: RegularActionId; label: string }[] = [
  { id: 'use-artifacts', label: 'Use Artifacts' },
  { id: 'prayer', label: 'Prayer (Monumento)' },
  { id: 'hero-move', label: 'Hero Movement' },
  { id: 'hoplite-move', label: 'Hoplite Movement' },
];

const SPECIAL_ACTIONS: readonly { id: Exclude<SpecialActionId, 'build-monument'>; label: string }[] =
  [
    { id: 'recruit', label: 'Recruit' },
    { id: 'march', label: 'March' },
    { id: 'build-temple', label: 'Build Temple' },
    { id: 'prepare', label: 'Prepare' },
    { id: 'usurp', label: 'Usurp' },
    { id: 'hunt', label: 'Hunt' },
  ];

export function CompetitiveTable({
  state,
  canUndo,
  canRedo,
  onCommitState,
  onUndo,
  onRedo,
  onExitToHub,
}: CompetitiveTableProps) {
  const [tab, setTab] = useState<TableTab>('table');
  const [showSetupChecklist, setShowSetupChecklist] = useState(state.roundNumber === 1);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const vm = useMemo(() => projectCompetitiveViewModel(state), [state]);
  const catalogs = useMemo(() => queryCompendium(''), []);
  const activePlayer = state.players[state.activePlayerIndex];

  const handleExport = () => {
    const json = exportMatchJson(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lords-of-hellas-${state.matchId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (file: File) => {
    try {
      setImportError(null);
      const text = await file.text();
      const loaded = importMatchJson(text);
      onCommitState(loaded);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Falha ao importar JSON.');
    }
  };

  return (
    <div className="space-y-4">
      {/* Barra superior da partida */}
      <div className="hellas-panel flex flex-wrap items-center justify-between gap-2 rounded-2xl p-3.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExitToHub}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-stone-700 bg-[#120e0c] px-3 text-xs font-semibold text-stone-200 hover:border-[#F0CC7B]"
          >
            <ArrowLeft className="h-4 w-4" />
            Hub
          </button>
          {activePlayer && <HeroCrest heroId={activePlayer.heroId} />}
          <div>
            <p className="font-hud text-xs font-bold uppercase tracking-wider text-cyan-300">
              Rodada {state.roundNumber} · {state.playerCount}P · {state.ruleset.toUpperCase()}
            </p>
            <h2 className="font-display text-base font-bold text-[#F0CC7B]">
              Turno de: {activePlayer?.name ?? '—'} ({activePlayer?.heroId.toUpperCase()})
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={!canUndo}
            onClick={onUndo}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-stone-700 bg-[#120e0c] px-2.5 text-xs text-stone-200 disabled:opacity-35"
          >
            <Undo2 className="h-4 w-4" />
            Undo
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={onRedo}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-stone-700 bg-[#120e0c] px-2.5 text-xs text-stone-200 disabled:opacity-35"
          >
            <Redo2 className="h-4 w-4" />
            Redo
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-[#D4A14A]/45 bg-[#1a130e] px-2.5 text-xs text-[#F0CC7B] hover:border-[#F0CC7B]"
          >
            <Download className="h-4 w-4" />
            JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-stone-700 bg-[#120e0c] px-2.5 text-xs text-stone-200 hover:border-cyan-400"
            title="Importar save JSON"
          >
            <Upload className="h-4 w-4" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleImportFile(f);
            }}
          />
        </div>
      </div>

      {importError && (
        <div className="rounded-xl border border-rose-500/40 bg-rose-950/40 p-3 text-xs text-rose-200">
          {importError}
        </div>
      )}

      {vm.winner && (
        <div className="flex items-center gap-3 rounded-2xl border-2 border-[#F0CC7B] bg-gradient-to-r from-amber-950/90 via-[#3b260c] to-amber-950/90 p-4 shadow-2xl">
          <Trophy className="h-8 w-8 shrink-0 text-[#F0CC7B]" />
          <div>
            <p className="font-display text-lg font-bold text-[#F0CC7B]">
              VITÓRIA DE {vm.winner.playerName.toUpperCase()}!
            </p>
            <p className="text-xs text-amber-100">
              Condição atingida: <strong>{vm.winner.winCondition?.toUpperCase()}</strong>. A partida
              termina imediatamente!
            </p>
          </div>
        </div>
      )}

      {state.blessingDraftPending && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-400/70 bg-gradient-to-r from-emerald-950/90 to-teal-950/80 p-3.5">
          <p className="text-xs font-semibold text-emerald-100">
            ▲ Templo #{state.templesTrackBuilt} atingiu um slot vermelho! Execute o{' '}
            <strong>Blessing Draft</strong> agora na mesa.
          </p>
          <button
            type="button"
            onClick={() => onCommitState(applyDismissBlessingDraft(state))}
            className="min-h-[36px] rounded-lg bg-emerald-400 px-3 text-xs font-bold text-[#0c1410]"
          >
            Draft Concluído
          </button>
        </div>
      )}

      {/* Monitor das 4 Condições de Vitória */}
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {vm.victoryProgress.map((p) => (
          <div
            key={p.playerId}
            className={`hellas-panel rounded-xl p-3 text-xs ${
              p.isThreateningWin ? 'border-amber-400 ring-1 ring-amber-400/40' : ''
            }`}
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="font-display text-sm font-bold text-[#FAF2E1]">{p.playerName}</span>
              {p.isThreateningWin && (
                <span className="rounded-full bg-amber-500/25 px-2 py-0.5 text-[10px] font-bold text-amber-200">
                  AMEAÇA VITÓRIA
                </span>
              )}
            </div>
            <div className="grid grid-cols-3 gap-1.5 text-center font-hud">
              <div className="rounded-lg border border-amber-500/25 bg-amber-950/25 p-1.5">
                <p className="text-[10px] uppercase text-amber-200/80">Lands</p>
                <p className="text-base font-bold text-[#F0CC7B]">
                  {p.landsControlled}/{p.landsTarget}
                </p>
              </div>
              <div className="rounded-lg border border-emerald-500/25 bg-emerald-950/25 p-1.5">
                <p className="text-[10px] uppercase text-emerald-200/80">Templos</p>
                <p className="text-base font-bold text-emerald-300">
                  {p.templesControlled}/{p.templesTarget}
                </p>
              </div>
              <div className="rounded-lg border border-red-500/25 bg-red-950/25 p-1.5">
                <p className="text-[10px] uppercase text-red-200/80">Monstros</p>
                <p className="text-base font-bold text-red-300">
                  {p.monstersSlain}/{p.monstersTarget}
                </p>
              </div>
            </div>
            {p.kingOfKingsActive && (
              <p className="mt-2 rounded-lg bg-amber-500/15 py-1 text-center font-bold text-amber-200">
                ★ King of Kings: {p.kingOfKingsTurnsLeft} turno(s) restante(s)
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Navegação interna */}
      <nav className="grid grid-cols-4 gap-2">
        {(
          [
            { id: 'table', label: 'Mesa & Turno', icon: Landmark },
            { id: 'map', label: 'Mapa SVG', icon: MapIcon },
            { id: 'combat', label: 'Caçada/Batalha', icon: Swords },
            { id: 'compendium', label: 'FAQ/Regras', icon: BookOpen },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-xs font-bold transition sm:flex-row sm:gap-2 ${
              tab === id ? 'hellas-btn-gold' : 'hellas-panel text-stone-300 hover:border-[#F0CC7B]/60'
            }`}
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      {/* ABA 1: MESA & TURNO */}
      {tab === 'table' && activePlayer && (
        <div className="space-y-4">
          {/* Setup Checklist */}
          <div className="hellas-panel rounded-2xl p-4">
            <button
              type="button"
              onClick={() => setShowSetupChecklist((v) => !v)}
              className="flex w-full items-center justify-between text-left"
            >
              <span className="font-display text-sm font-bold text-[#F0CC7B]">
                Checklist de Setup ({state.setupChecklistDone.length}/{vm.setupChecklist.length})
              </span>
              <span className="text-xs text-stone-400">
                {showSetupChecklist ? 'Recolher' : 'Expandir'}
              </span>
            </button>
            {showSetupChecklist && (
              <div className="mt-3 space-y-2">
                {vm.setupChecklist.map((item) => {
                  const done = state.setupChecklistDone.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onCommitState(applyToggleSetupItem(state, item.id))}
                      className={`flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left text-xs ${
                        done
                          ? 'border-emerald-500/35 bg-emerald-950/25 text-stone-400 line-through'
                          : 'border-stone-800 bg-[#120e0c] text-stone-200'
                      }`}
                    >
                      <CheckCircle2
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          done ? 'text-emerald-400' : 'text-stone-600'
                        }`}
                      />
                      <div>
                        <p className="font-semibold">{item.label}</p>
                        <p className="text-stone-400">{item.detail}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {/* Ações Regulares & Especiais */}
            <div className="hellas-panel space-y-3 rounded-2xl p-4">
              <h3 className="font-display text-sm font-bold text-[#F0CC7B]">
                1. Regular Actions (Opcionais)
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {REGULAR_ACTIONS.map((a) => {
                  const done = state.regularActionsDone.includes(a.id);
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => onCommitState(applyToggleRegularAction(state, a.id))}
                      className={`min-h-[44px] rounded-xl border px-3 text-xs font-semibold transition ${
                        done
                          ? 'border-cyan-400/70 bg-cyan-500/20 text-cyan-100'
                          : 'border-stone-700 bg-[#120e0c] text-stone-200 hover:border-[#D4A14A]/60'
                      }`}
                    >
                      {done ? '✓ ' : ''}
                      {a.label}
                    </button>
                  );
                })}
              </div>

              <h3 className="pt-2 font-display text-sm font-bold text-[#F0CC7B]">
                2. Special Action (Used Action Tokens)
              </h3>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {SPECIAL_ACTIONS.map((a) => {
                  const used = activePlayer.usedSpecialActions.includes(a.id);
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => onCommitState(applySpecialAction(state, a.id))}
                      className={`min-h-[44px] rounded-xl border px-2 text-xs font-semibold transition ${
                        used
                          ? 'border-rose-500/45 bg-rose-950/45 text-rose-300 line-through'
                          : 'border-stone-700 bg-[#120e0c] text-stone-100 hover:border-[#F0CC7B]'
                      }`}
                    >
                      {a.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => onCommitState(applyEndTurn(state))}
                className="hellas-btn-gold mt-2 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl font-display text-sm font-bold"
              >
                Encerrar Turno de {activePlayer.name}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* Monumentos temáticos por Deus */}
            <div className="hellas-panel space-y-3 rounded-2xl p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-[#F0CC7B]">
                  Monumentos &amp; Build Monument
                </h3>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300">
                  <Crown className="h-3.5 w-3.5" />
                  Templos: {state.templesTrackBuilt}/{state.templesTrackMax}
                </span>
              </div>

              <div className="space-y-2.5">
                {Object.values(state.monuments).map((mon) => {
                  const theme = MONUMENT_THEME[mon.id];
                  return (
                    <div
                      key={mon.id}
                      className={`rounded-xl border bg-gradient-to-r p-3 ${theme.gradient} ${
                        mon.activated ? 'border-[#F0CC7B] ring-1 ring-[#F0CC7B]/50' : theme.border
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-display text-sm font-bold uppercase text-[#FAF2E1]">
                            <span className="mr-1.5">{theme.glyph}</span>
                            {mon.id} · Nível {mon.level}/5
                          </p>
                          <p className="text-[11px] text-stone-300">
                            Região: {mon.regionId} · Priests: {mon.priestsPlaced}/2
                            {mon.activated
                              ? ` · ★ ATIVADO (${mon.activationTokensLeft}t restantes)`
                              : ''}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              onCommitState(applyAdjustMonumentPriests(state, mon.id, -1))
                            }
                            className="h-8 w-8 rounded-lg border border-white/15 bg-black/40 text-xs font-bold text-stone-200"
                          >
                            -P
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onCommitState(applyAdjustMonumentPriests(state, mon.id, 1))
                            }
                            className="h-8 w-8 rounded-lg border border-cyan-400/40 bg-cyan-950/60 text-xs font-bold text-cyan-200"
                          >
                            +P
                          </button>
                          <button
                            type="button"
                            disabled={mon.level >= 5}
                            onClick={() => onCommitState(applyBuildMonument(state, mon.id))}
                            className="hellas-btn-gold min-h-[34px] rounded-lg px-2.5 text-xs font-bold disabled:opacity-35"
                          >
                            Build +1
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Ficha Colorida do Herói Ativo */}
          <div className="hellas-panel rounded-2xl p-4">
            <h3 className="mb-3 font-display text-sm font-bold text-[#F0CC7B]">
              Atributos &amp; Contadores — {activePlayer.name} ({activePlayer.heroId.toUpperCase()})
            </h3>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
              {(
                [
                  {
                    key: 'leadership',
                    label: 'Leadership',
                    val: activePlayer.leadership,
                    box: 'border-blue-500/40 bg-blue-950/35 text-blue-200',
                  },
                  {
                    key: 'strength',
                    label: 'Strength',
                    val: activePlayer.strength,
                    box: 'border-red-500/40 bg-red-950/35 text-red-200',
                  },
                  {
                    key: 'speed',
                    label: 'Speed',
                    val: activePlayer.speed,
                    box: 'border-amber-500/40 bg-amber-950/35 text-amber-200',
                  },
                  {
                    key: 'injuries',
                    label: 'Injuries',
                    val: activePlayer.injuries,
                    box: 'border-rose-500/40 bg-rose-950/35 text-rose-200',
                  },
                  {
                    key: 'priestsPool',
                    label: 'Priests',
                    val: activePlayer.priestsPool,
                    box: 'border-sky-500/40 bg-sky-950/35 text-sky-200',
                  },
                  {
                    key: 'monstersSlain',
                    label: 'Monstros',
                    val: activePlayer.monstersSlain,
                    box: 'border-orange-500/40 bg-orange-950/35 text-orange-200',
                  },
                  {
                    key: 'gloryTokens',
                    label: 'Glory',
                    val: activePlayer.gloryTokens,
                    box: 'border-[#D4A14A]/50 bg-[#2b1f0d] text-[#F0CC7B]',
                  },
                ] as const
              ).map(({ key, label, val, box }) => (
                <div key={key} className={`flex flex-col items-center rounded-xl border p-2 ${box}`}>
                  <span className="text-[11px] font-semibold uppercase">{label}</span>
                  <div className="mt-1 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onCommitState(
                          applyUpdatePlayerStats(state, activePlayer.id, { [key]: val - 1 }),
                        )
                      }
                      className="h-7 w-7 rounded bg-black/45 font-bold text-white"
                    >
                      -
                    </button>
                    <span className="font-hud text-xl font-bold text-white">{val}</span>
                    <button
                      type="button"
                      onClick={() =>
                        onCommitState(
                          applyUpdatePlayerStats(state, activePlayer.id, { [key]: val + 1 }),
                        )
                      }
                      className="h-7 w-7 rounded bg-black/45 font-bold text-white"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="hellas-panel rounded-2xl p-4">
            <h3 className="mb-2 font-display text-xs font-bold uppercase tracking-wider text-stone-400">
              Crônica da Partida
            </h3>
            <ul className="max-h-36 space-y-1 overflow-y-auto text-xs text-stone-300">
              {state.eventLog.map((entry, idx) => (
                <li key={`${idx}-${entry}`}>• {entry}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* ABA 2: MAPA SVG */}
      {tab === 'map' && (
        <HellasSvgMap
          state={state}
          activeRegions={vm.activeRegions}
          monsters={catalogs.monsters}
          landMeta={vm.landMeta}
          onUpdateRegion={(regionId, patch) =>
            onCommitState(applyUpdateRegion(state, regionId, patch))
          }
        />
      )}

      {/* ABA 3: CAÇADA & BATALHA */}
      {tab === 'combat' && (
        <BattleHuntPanel
          heroes={catalogs.heroes}
          monsters={catalogs.monsters}
          combatCards={catalogs.combatCards}
          onRecordMonsterSlain={
            activePlayer
              ? () =>
                  onCommitState(
                    applyUpdatePlayerStats(state, activePlayer.id, {
                      monstersSlain: activePlayer.monstersSlain + 1,
                      gloryTokens: activePlayer.gloryTokens + 1,
                    }),
                  )
              : undefined
          }
        />
      )}

      {/* ABA 4: COMPÊNDIO & FAQ */}
      {tab === 'compendium' && <CompendiumPanel />}
    </div>
  );
}
