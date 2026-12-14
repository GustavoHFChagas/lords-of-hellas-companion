import { useMemo, useRef, useState } from 'react';
import type {
  CompetitiveMatchState,
  RegularActionId,
  SpecialActionId,
} from '../../../models/competitive';
import {
  applyActivateMonument,
  applyAdjustMonumentPriests,
  applyAdvanceTempleTrack,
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
  rollOfficialMonsterDie,
  type MonsterDieResult,
} from '../../../controllers/competitiveController';
import { HellasSvgMap, type MapActionHint } from './HellasSvgMap';
import { BattleHuntPanel } from './BattleHuntPanel';
import { CompendiumPanel } from './CompendiumPanel';
import { Up32MarketPanel } from './Up32MarketPanel';
import { Up32DiffPanel } from './Up32DiffPanel';
import {
  HeroCrest,
  LohBattleIcon,
  LohHelmIcon,
  LohMonsterIcon,
  LohMonumentIcon,
  LohQuestIcon,
  LohTempleIcon,
  MONUMENT_THEME,
} from './HellasArtwork';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Dices,
  Download,
  GitCompare,
  Layers,
  Map as MapIcon,
  Redo2,
  Trophy,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import type { OptionalModuleId } from '../../../models/competitive';
import type { MonumentId } from '../../../models/entities';

interface CompetitiveTableProps {
  readonly state: CompetitiveMatchState;
  readonly canUndo: boolean;
  readonly canRedo: boolean;
  readonly onCommitState: (next: CompetitiveMatchState) => void;
  readonly onUndo: () => void;
  readonly onRedo: () => void;
  readonly onExitToHub: () => void;
}

type TableTab = 'table' | 'map' | 'combat' | 'compendium' | 'up32-decks' | 'up32-diff';

const REGULAR_ACTIONS: readonly { id: RegularActionId; label: string }[] = [
  { id: 'use-artifacts', label: 'Use Artifacts' },
  { id: 'prayer', label: 'Prayer (Monumento)' },
  { id: 'hero-move', label: 'Hero Movement' },
  { id: 'hoplite-move', label: 'Hoplite Movement' },
];

const SPECIAL_ACTIONS: readonly {
  id: Exclude<SpecialActionId, 'build-monument'>;
  label: string;
  hintTitle: string;
  hintInstruction: string;
  target: 'map' | 'hunt';
}[] = [
  {
    id: 'recruit',
    label: 'Recruit',
    hintTitle: 'Recruit (Recrutar Hoplites)',
    hintInstruction:
      'Toque nas suas Cidades controladas no mapa para somar Hoplites (respeitando o limite de População de cada Região).',
    target: 'map',
  },
  {
    id: 'march',
    label: 'March',
    hintTitle: 'March (Mover Exércitos & Combate)',
    hintInstruction:
      'Mova seus Hoplites pelo mapa (ou embarque via mar com Poseidon/Portos). Se entrar em Região inimiga, abra a Calculadora de Batalha abaixo.',
    target: 'map',
  },
  {
    id: 'build-temple',
    label: 'Build Temple',
    hintTitle: 'Build Temple (Templo Construído)',
    hintInstruction:
      'O marcador de Templos já avançou no Track! Agora toque na Região controlada com Shrine para ativar o Temple e role o Monster Die se aplicável.',
    target: 'map',
  },
  {
    id: 'prepare',
    label: 'Prepare',
    hintTitle: 'Prepare (Reorganizar & Comprar Cartas)',
    hintInstruction:
      'Compre Combat Cards conforme o número de Lands/Cities ou reorganize forças no mapa. Toque em qualquer Região para atualizar Hoplites ou Heróis.',
    target: 'map',
  },
  {
    id: 'usurp',
    label: 'Usurp',
    hintTitle: 'Usurp (Usurpar Controle / Priest)',
    hintInstruction:
      'Selecione no mapa a Região alvo para tomar controle, mover Priests ou trocar o dono conforme o efeito da ação Usurp.',
    target: 'map',
  },
  {
    id: 'hunt',
    label: 'Hunt',
    hintTitle: 'Hunt (Caçada ao Monstro)',
    hintInstruction: 'Abra o Assistente de Caçada para marcar ferimentos e recompensas.',
    target: 'hunt',
  },
];

const OPTIONAL_MODULE_LABELS: Record<OptionalModuleId, string> = {
  'army-upgrades': 'Army Upgrades',
  'orichalkum-constructs': 'Orichalkum & Constructs',
  'chiron-training': "Chiron's Training",
  'additional-combat-cards': '+6 Combat Cards',
  'apollo-muses': 'Apollo Muses',
  'terrain-3d': 'Terrain 3D',
};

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
  const [mapActionHint, setMapActionHint] = useState<MapActionHint | null>(null);
  const [combatInitialMode, setCombatInitialMode] = useState<'hunt' | 'battle'>('hunt');
  const [monsterPhasePrompt, setMonsterPhasePrompt] = useState<string | null>(null);
  const [postBuildMonsterDie, setPostBuildMonsterDie] = useState<MonsterDieResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const vm = useMemo(() => projectCompetitiveViewModel(state), [state]);
  const catalogs = useMemo(() => queryCompendium(''), []);
  const activePlayer = state.players[state.activePlayerIndex];

  const optionalModules = state.optionalModules ?? [];
  const selectedMonsterIds = state.selectedMonsterIds ?? [];
  const selectedQuests = state.selectedQuests ?? [];
  const useAtlantisMap = state.useAtlantisMap ?? state.playerCount >= 5;
  const useTroyMap = state.useTroyMap ?? state.playerCount >= 6;

  const handleSpecialActionClick = (action: (typeof SPECIAL_ACTIONS)[number]) => {
    const alreadyUsed = activePlayer?.usedSpecialActions.includes(action.id) ?? false;
    let next = applySpecialAction(state, action.id);

    if (alreadyUsed) {
      onCommitState(next);
      return;
    }

    if (action.id === 'build-temple') {
      next = applyAdvanceTempleTrack(next);
      onCommitState(next);
      setMapActionHint({
        actionId: action.id,
        title: `${action.hintTitle} · Track ${next.templesTrackBuilt}/${next.templesTrackMax}`,
        instruction: next.blessingDraftPending
          ? `Templo #${next.templesTrackBuilt} atingiu SLOT VERMELHO (execute o Blessing Draft)! Toque na Região controlada com Shrine para marcar o Temple e role o Monster Die abaixo se desejar.`
          : action.hintInstruction,
        showMonsterDie: true,
      });
      setTab('map');
      return;
    }

    onCommitState(next);

    if (action.target === 'hunt') {
      setCombatInitialMode('hunt');
      setTab('combat');
      return;
    }

    setMapActionHint({
      actionId: action.id,
      title: action.hintTitle,
      instruction: action.hintInstruction,
      showBattleShortcut: action.id === 'march',
    });
    setTab('map');
  };

  const handleBuildMonumentClick = (monumentId: MonumentId) => {
    const next = applyBuildMonument(state, monumentId);
    onCommitState(next);
    setMonsterPhasePrompt(monumentId.toUpperCase());
    setPostBuildMonsterDie(null);
  };

  const handleActivateMonumentClick = (monumentId: MonumentId) => {
    const next = applyActivateMonument(state, monumentId);
    onCommitState(next);
    setMonsterPhasePrompt(monumentId.toUpperCase());
    setPostBuildMonsterDie(null);
  };

  const isUp32 = state.ruleset === 'up-3.2';
  const maxMonumentLevel = isUp32 ? 3 : 5;
  const anyMonumentActivated = Object.values(state.monuments).some((m) => m.activated);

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

      {/* Faixa compacta de Configuração da Mesa (Mapas, Módulos, Monstros & Quests) */}
      <div className="hellas-panel flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl px-3.5 py-2.5 text-[11px] text-stone-300">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#F0CC7B]">
          <MapIcon className="h-3.5 w-3.5" />
          Mapas: Grécia Base
          {useAtlantisMap ? ' + Atlântida' : ''}
          {useTroyMap ? ' + Tróia' : ''}
        </span>

        {optionalModules.length > 0 && (
          <span className="inline-flex flex-wrap items-center gap-1">
            <LohHelmIcon className="h-3.5 w-3.5 text-cyan-300" />
            <strong className="text-cyan-200">Módulos:</strong>
            {optionalModules.map((mod) => (
              <span
                key={mod}
                className="rounded border border-cyan-500/35 bg-cyan-950/40 px-1.5 py-0.5 text-[10px] text-cyan-100"
              >
                {OPTIONAL_MODULE_LABELS[mod] ?? mod}
              </span>
            ))}
          </span>
        )}

        {selectedMonsterIds.length > 0 && (
          <span className="inline-flex items-center gap-1 text-orange-200">
            <LohMonsterIcon className="h-3.5 w-3.5 text-orange-400" />
            <strong>{selectedMonsterIds.length} Monstros:</strong>{' '}
            <span className="text-stone-300">
              {selectedMonsterIds
                .slice(0, 4)
                .map((id) => catalogs.monsters.find((m) => m.id === id)?.name ?? id)
                .join(', ')}
              {selectedMonsterIds.length > 4 ? ` +${selectedMonsterIds.length - 4}` : ''}
            </span>
          </span>
        )}

        {selectedQuests.length > 0 && (
          <span className="inline-flex items-center gap-1 text-amber-200">
            <LohQuestIcon className="h-3.5 w-3.5 text-amber-400" />
            <strong>{selectedQuests.length} Quests:</strong>{' '}
            <span className="text-stone-300">
              {selectedQuests.slice(0, 3).join(', ')}
              {selectedQuests.length > 3 ? ` +${selectedQuests.length - 3}` : ''}
            </span>
          </span>
        )}
      </div>

      {/* Navegação interna */}
      <nav className={`grid gap-2 ${isUp32 ? 'grid-cols-3 sm:grid-cols-6' : 'grid-cols-4'}`}>
        {(
          [
            { id: 'table' as const, label: 'Mesa & Turno', icon: LohMonumentIcon },
            { id: 'map' as const, label: 'Mapa Real', icon: MapIcon },
            { id: 'combat' as const, label: 'Caçada/Batalha', icon: LohBattleIcon },
            ...(isUp32
              ? [
                  { id: 'up32-decks' as const, label: 'Decks UP 3.2', icon: Layers },
                  { id: 'up32-diff' as const, label: 'Δ Diff UP 3.2', icon: GitCompare },
                ]
              : []),
            { id: 'compendium' as const, label: 'FAQ/Regras', icon: BookOpen },
          ]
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
              <h3 className="font-display text-lg font-bold uppercase text-[#F0CC7B]">
                1. Regular Actions ({isUp32 ? 'Ordem Fixa Δ UP 3.2' : 'Opcionais'})
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {REGULAR_ACTIONS.map((a, idx) => {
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
                      {done ? '✓ ' : isUp32 ? `${idx + 1}. ` : ''}
                      {a.label}
                    </button>
                  );
                })}
              </div>

              <h3 className="pt-2 font-display text-lg font-bold uppercase text-[#F0CC7B]">
                2. Special Action (Ação Guiada + Token)
              </h3>
              <p className="text-[11px] text-stone-400">
                Toque para marcar o token e abrir automaticamente o Mapa guiado, Templo/Monster Die
                ou Caçada.
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {SPECIAL_ACTIONS.map((a) => {
                  const used = activePlayer.usedSpecialActions.includes(a.id);
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => handleSpecialActionClick(a)}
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
                <h3 className="flex items-center gap-1.5 font-display text-lg font-bold uppercase text-[#F0CC7B]">
                  <LohMonumentIcon className="h-4 w-4" />
                  Monumentos &amp; Build Monument
                </h3>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300">
                  <LohTempleIcon className="h-3.5 w-3.5" />
                  Templos: {state.templesTrackBuilt}/{state.templesTrackMax}
                </span>
              </div>

              {monsterPhasePrompt && (
                <div className="loh-monster-frame rounded-xl p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-display text-base font-bold uppercase text-orange-300">
                        {isUp32
                          ? `UP 3.2 — Fase de Eventos Pós ${monsterPhasePrompt}`
                          : `Fase dos Monstros — Pós Build ${monsterPhasePrompt}`}
                      </p>
                      <p className="text-[11px] text-stone-200">
                        {isUp32
                          ? 'No UP 3.2 não se rola Monster Die: abra a aba Decks UP 3.2 para sacar 1 carta de Evento (PLACE + ACTIVATE) e renovar cartas face-up.'
                          : 'Role o Monster Die para cada Monstro ativo no mapa agora!'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setMonsterPhasePrompt(null);
                        setPostBuildMonsterDie(null);
                      }}
                      className="rounded border border-stone-700 p-1 text-stone-400 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {isUp32 ? (
                      <button
                        type="button"
                        onClick={() => setTab('up32-decks')}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-cyan-500 px-3 text-xs font-bold text-[#0b0d10]"
                      >
                        <Layers className="h-4 w-4" />
                        Abrir Decks UP 3.2 (Sacar Evento)
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPostBuildMonsterDie(rollOfficialMonsterDie())}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-gradient-to-r from-red-700 to-orange-600 px-3 text-xs font-bold text-white"
                      >
                        <Dices className="h-4 w-4" />
                        Rolar Monster Die
                      </button>
                    )}
                    {postBuildMonsterDie && (
                      <span className="rounded border border-orange-400/50 bg-black/55 px-2.5 py-1 text-xs text-orange-100">
                        <strong>{postBuildMonsterDie.label}:</strong>{' '}
                        {postBuildMonsterDie.instruction}
                      </span>
                    )}
                  </div>
                </div>
              )}

              <div className="space-y-2.5">
                {Object.values(state.monuments).map((mon) => {
                  const theme = MONUMENT_THEME[mon.id];
                  const canActivateInUp32 =
                    isUp32 &&
                    !anyMonumentActivated &&
                    mon.level >= maxMonumentLevel &&
                    !mon.isMesseniaActive;
                  return (
                    <div
                      key={mon.id}
                      className={`rounded-xl border bg-gradient-to-r p-3 ${theme.gradient} ${
                        mon.activated ? 'border-[#F0CC7B] ring-1 ring-[#F0CC7B]/50' : theme.border
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-display text-base font-bold uppercase text-[#FAF2E1]">
                            <span className="mr-1.5">{theme.glyph}</span>
                            {mon.id} · Nível {mon.level}/{maxMonumentLevel}
                            {mon.isMesseniaActive ? ' (ATIVO EM MESSENIA)' : ''}
                          </p>
                          <p className="text-[11px] text-stone-300">
                            Região: {mon.regionId} · Priests: {mon.priestsPlaced}/2
                            {mon.activated
                              ? ` · ★ KING OF KINGS (${mon.activationTokensLeft}t restantes)`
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
                          {canActivateInUp32 ? (
                            <button
                              type="button"
                              onClick={() => handleActivateMonumentClick(mon.id)}
                              className="min-h-[34px] rounded-lg border border-cyan-300 bg-cyan-400 px-2.5 text-xs font-bold text-[#0b0d10]"
                            >
                              Activate!
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={mon.level >= maxMonumentLevel}
                              onClick={() => handleBuildMonumentClick(mon.id)}
                              className="hellas-btn-gold min-h-[34px] rounded-lg px-2.5 text-xs font-bold disabled:opacity-35"
                            >
                              Build +1
                            </button>
                          )}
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

      {/* ABA 2: MAPA REAL */}
      {tab === 'map' && (
        <HellasSvgMap
          state={state}
          activeRegions={vm.activeRegions}
          monsters={catalogs.monsters}
          landMeta={vm.landMeta}
          actionHint={mapActionHint}
          onDismissHint={() => setMapActionHint(null)}
          onOpenBattle={() => {
            setCombatInitialMode('battle');
            setTab('combat');
          }}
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
          ruleset={state.ruleset}
          initialSubMode={combatInitialMode}
          initialHeroStrength={activePlayer?.strength}
          initialHeroInjuries={activePlayer?.injuries}
          matchMonsterIds={selectedMonsterIds}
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

      {/* ABA UP 3.2: DECKS & MERCADO DIGITAL */}
      {tab === 'up32-decks' && <Up32MarketPanel state={state} onCommitState={onCommitState} />}

      {/* ABA UP 3.2: DIFF VISUAL */}
      {tab === 'up32-diff' && <Up32DiffPanel />}

      {/* ABA 4: COMPÊNDIO & FAQ */}
      {tab === 'compendium' && <CompendiumPanel />}
    </div>
  );
}
