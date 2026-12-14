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
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#C89B54]/40 bg-[#151922] p-3.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExitToHub}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-3 text-xs font-semibold text-slate-300 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Hub
          </button>
          <div>
            <p className="font-hud text-xs font-bold uppercase tracking-wider text-cyan-300">
              Rodada {state.roundNumber} · {state.playerCount}P · {state.ruleset.toUpperCase()}
            </p>
            <h2 className="font-display text-base font-bold text-[#E6C27A]">
              Turno de: {activePlayer?.name ?? '—'} ({activePlayer?.heroId.toUpperCase()})
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={!canUndo}
            onClick={onUndo}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 text-xs text-slate-200 disabled:opacity-35"
            title="Desfazer (Undo)"
          >
            <Undo2 className="h-4 w-4" />
            Undo
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={onRedo}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 text-xs text-slate-200 disabled:opacity-35"
            title="Refazer (Redo)"
          >
            <Redo2 className="h-4 w-4" />
            Redo
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 text-xs text-slate-200 hover:border-[#C89B54]"
            title="Exportar save JSON"
          >
            <Download className="h-4 w-4" />
            JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 text-xs text-slate-200 hover:border-cyan-400"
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
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
          {importError}
        </div>
      )}

      {/* Banner de Vitória */}
      {vm.winner && (
        <div className="flex items-center gap-3 rounded-2xl border border-[#E6C27A] bg-[#C89B54]/20 p-4 shadow-xl">
          <Trophy className="h-8 w-8 shrink-0 text-[#E6C27A]" />
          <div>
            <p className="font-display text-lg font-bold text-[#E6C27A]">
              VITÓRIA DE {vm.winner.playerName.toUpperCase()}!
            </p>
            <p className="text-xs text-amber-100">
              Condição atingida: <strong>{vm.winner.winCondition?.toUpperCase()}</strong>. O jogo
              termina imediatamente!
            </p>
          </div>
        </div>
      )}

      {/* Alerta de Blessing Draft */}
      {state.blessingDraftPending && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-400/60 bg-emerald-950/50 p-3.5">
          <p className="text-xs font-semibold text-emerald-200">
            ▲ Templo #{state.templesTrackBuilt} atingiu um slot vermelho! Execute o{' '}
            <strong>Blessing Draft</strong> agora na mesa.
          </p>
          <button
            type="button"
            onClick={() => onCommitState(applyDismissBlessingDraft(state))}
            className="min-h-[36px] rounded-lg bg-emerald-400 px-3 text-xs font-bold text-[#0C0E13]"
          >
            Draft Concluído
          </button>
        </div>
      )}

      {/* Monitor de Vitórias 4-Way */}
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {vm.victoryProgress.map((p) => (
          <div
            key={p.playerId}
            className={`rounded-xl border p-3 text-xs ${
              p.isThreateningWin
                ? 'border-amber-400/70 bg-amber-950/25'
                : 'border-slate-800 bg-[#151922]'
            }`}
          >
            <div className="mb-1.5 flex items-center justify-between">
              <span className="font-bold text-white">{p.playerName}</span>
              {p.isThreateningWin && (
                <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                  AMEAÇA VITÓRIA
                </span>
              )}
            </div>
            <div className="grid grid-cols-3 gap-1 text-center font-hud">
              <div className="rounded bg-slate-900/90 p-1">
                <p className="text-slate-400">Lands</p>
                <p className="text-sm font-bold text-[#E6C27A]">
                  {p.landsControlled}/{p.landsTarget}
                </p>
              </div>
              <div className="rounded bg-slate-900/90 p-1">
                <p className="text-slate-400">Templos</p>
                <p className="text-sm font-bold text-emerald-300">
                  {p.templesControlled}/{p.templesTarget}
                </p>
              </div>
              <div className="rounded bg-slate-900/90 p-1">
                <p className="text-slate-400">Monstros</p>
                <p className="text-sm font-bold text-rose-300">
                  {p.monstersSlain}/{p.monstersTarget}
                </p>
              </div>
            </div>
            {p.kingOfKingsActive && (
              <p className="mt-1.5 text-center font-bold text-amber-300">
                ★ King of Kings: {p.kingOfKingsTurnsLeft} turno(s) restante(s)
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Navegação interna da partida */}
      <nav className="grid grid-cols-4 gap-2">
        {(
          [
            { id: 'table', label: 'Mesa & Turno', icon: Landmark },
            { id: 'map', label: 'Mapa SVG', icon: MapIcon },
            { id: 'combat', label: 'Batalha/Hunt', icon: Swords },
            { id: 'compendium', label: 'FAQ/Regras', icon: BookOpen },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex min-h-[46px] flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-xs font-semibold transition sm:flex-row sm:gap-2 ${
              tab === id
                ? 'bg-[#C89B54] text-[#0C0E13]'
                : 'border border-slate-800 bg-[#151922] text-slate-300 hover:border-slate-600'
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
          {/* Setup Checklist retrátil */}
          <div className="rounded-2xl border border-slate-800 bg-[#151922] p-4">
            <button
              type="button"
              onClick={() => setShowSetupChecklist((v) => !v)}
              className="flex w-full items-center justify-between text-left"
            >
              <span className="font-display text-sm font-bold text-[#E6C27A]">
                Checklist de Setup ({state.setupChecklistDone.length}/{vm.setupChecklist.length})
              </span>
              <span className="text-xs text-slate-400">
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
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-slate-400 line-through'
                          : 'border-slate-800 bg-slate-900/70 text-slate-200'
                      }`}
                    >
                      <CheckCircle2
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          done ? 'text-emerald-400' : 'text-slate-600'
                        }`}
                      />
                      <div>
                        <p className="font-semibold">{item.label}</p>
                        <p className="text-slate-400">{item.detail}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Ações Regulares & Especiais do Jogador Ativo */}
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="space-y-3 rounded-2xl border border-slate-800 bg-[#151922] p-4">
              <h3 className="font-display text-sm font-bold text-[#E6C27A]">
                1. Regular Actions (Opcionais · qualquer ordem)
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
                          ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200'
                          : 'border-slate-700 bg-slate-900 text-slate-300'
                      }`}
                    >
                      {done ? '✓ ' : ''}
                      {a.label}
                    </button>
                  );
                })}
              </div>

              <h3 className="pt-2 font-display text-sm font-bold text-[#E6C27A]">
                2. Special Action (1 obrigatória · Used Action Tokens)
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
                          ? 'border-rose-500/40 bg-rose-950/40 text-rose-300 line-through'
                          : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-[#C89B54]'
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
                className="mt-2 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#C89B54] font-display text-sm font-bold text-[#0C0E13] hover:bg-[#E6C27A]"
              >
                Encerrar Turno de {activePlayer.name}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* Tracker de Monumentos & Build Monument (Reset Global) */}
            <div className="space-y-3 rounded-2xl border border-slate-800 bg-[#151922] p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold text-[#E6C27A]">
                  Monumentos &amp; Build Monument (Reset)
                </h3>
                <span className="inline-flex items-center gap-1 text-xs text-emerald-300">
                  <Crown className="h-3.5 w-3.5" />
                  Templos: {state.templesTrackBuilt}/{state.templesTrackMax}
                </span>
              </div>

              <div className="space-y-2.5">
                {Object.values(state.monuments).map((mon) => (
                  <div
                    key={mon.id}
                    className={`rounded-xl border p-3 ${
                      mon.activated
                        ? 'border-amber-400 bg-amber-950/30'
                        : 'border-slate-800 bg-slate-900/70'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-display text-sm font-bold uppercase text-[#E6C27A]">
                          {mon.id} · Nível {mon.level}/5
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Região: {mon.regionId} · Priests: {mon.priestsPlaced}/2
                          {mon.activated
                            ? ` · ★ ATIVADO (${mon.activationTokensLeft}t restantes)`
                            : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onCommitState(applyAdjustMonumentPriests(state, mon.id, -1))}
                          className="h-8 w-8 rounded-lg border border-slate-700 bg-slate-800 text-xs font-bold text-slate-200"
                          title="Remover Priest"
                        >
                          -P
                        </button>
                        <button
                          type="button"
                          onClick={() => onCommitState(applyAdjustMonumentPriests(state, mon.id, 1))}
                          className="h-8 w-8 rounded-lg border border-slate-700 bg-slate-800 text-xs font-bold text-cyan-300"
                          title="Enviar Priest (Prayer)"
                        >
                          +P
                        </button>
                        <button
                          type="button"
                          disabled={mon.level >= 5}
                          onClick={() => onCommitState(applyBuildMonument(state, mon.id))}
                          className="min-h-[34px] rounded-lg bg-[#C89B54] px-2.5 text-xs font-bold text-[#0C0E13] disabled:opacity-35"
                        >
                          Build +1
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Atributos & Contadores do Jogador Ativo */}
          <div className="rounded-2xl border border-slate-800 bg-[#151922] p-4">
            <h3 className="mb-3 font-display text-sm font-bold text-[#E6C27A]">
              Ficha do Herói Ativo — {activePlayer.name} ({activePlayer.heroId.toUpperCase()})
            </h3>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
              {(
                [
                  { key: 'leadership', label: 'Leadership', val: activePlayer.leadership },
                  { key: 'strength', label: 'Strength', val: activePlayer.strength },
                  { key: 'speed', label: 'Speed', val: activePlayer.speed },
                  { key: 'injuries', label: 'Injuries', val: activePlayer.injuries },
                  { key: 'priestsPool', label: 'Priests', val: activePlayer.priestsPool },
                  { key: 'monstersSlain', label: 'Monstros', val: activePlayer.monstersSlain },
                  { key: 'gloryTokens', label: 'Glory', val: activePlayer.gloryTokens },
                ] as const
              ).map(({ key, label, val }) => (
                <div
                  key={key}
                  className="flex flex-col items-center rounded-xl border border-slate-800 bg-slate-900/80 p-2"
                >
                  <span className="text-[11px] text-slate-400">{label}</span>
                  <div className="mt-1 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onCommitState(
                          applyUpdatePlayerStats(state, activePlayer.id, { [key]: val - 1 }),
                        )
                      }
                      className="h-7 w-7 rounded bg-slate-800 font-bold text-slate-200"
                    >
                      -
                    </button>
                    <span className="font-hud text-lg font-bold text-white">{val}</span>
                    <button
                      type="button"
                      onClick={() =>
                        onCommitState(
                          applyUpdatePlayerStats(state, activePlayer.id, { [key]: val + 1 }),
                        )
                      }
                      className="h-7 w-7 rounded bg-slate-800 font-bold text-slate-200"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Log recente */}
          <div className="rounded-2xl border border-slate-800 bg-[#151922] p-4">
            <h3 className="mb-2 font-display text-xs font-bold uppercase tracking-wider text-slate-400">
              Registro da Partida
            </h3>
            <ul className="max-h-36 space-y-1 overflow-y-auto text-xs text-slate-300">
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

      {/* ABA 3: BATALHA & CAÇADA */}
      {tab === 'combat' && (
        <BattleHuntPanel
          heroes={catalogs.heroes}
          monsters={catalogs.monsters}
          combatCards={catalogs.combatCards}
        />
      )}

      {/* ABA 4: COMPÊNDIO & FAQ */}
      {tab === 'compendium' && <CompendiumPanel />}
    </div>
  );
}
