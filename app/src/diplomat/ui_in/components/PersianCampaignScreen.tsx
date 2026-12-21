import { useMemo, useRef, useState } from 'react';
import type {
  PersianAction,
  PersianBattleInput,
  PersianCampaignState,
  PopulationAttitude,
  SoloSpecialActionId,
} from '../../../models/persianCampaign';
import {
  ACT1_AFTERMATH_STEPS,
  dispatchPersianAction,
  exportPersianCampaignJson,
  getPersianOutcome,
  importPersianCampaignJson,
  PERSIAN_LANDS,
  PROLOGUE_TABLE_B_QUESTS,
  resolvePersianBattle,
  SOLO_FAQ_ENTRIES,
  VANGUARD_PATH,
} from '../../../controllers/persianController';
import {
  HeroCrest,
  LohBattleIcon,
  LohHelmIcon,
  LohMonsterIcon,
  LohMonumentIcon,
  LohQuestIcon,
  LohTempleIcon,
} from './HellasArtwork';
import { ModeTeachingPanel } from './ModeTeachingPanel';
import { PhysicalSetupChecklist } from './PhysicalSetupChecklist';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Dices,
  Download,
  Eye,
  Flag,
  GraduationCap,
  Play,
  Redo2,
  RotateCcw,
  ShieldAlert,
  Trophy,
  Undo2,
  Upload,
} from 'lucide-react';

interface PersianCampaignScreenProps {
  readonly state: PersianCampaignState;
  readonly canUndo: boolean;
  readonly canRedo: boolean;
  readonly onCommitState: (next: PersianCampaignState) => void;
  readonly onResetCampaign: () => void;
  readonly onUndo: () => void;
  readonly onRedo: () => void;
  readonly onExitToHub: () => void;
}

type SoloTab = 'campaign' | 'battle' | 'teaching' | 'faq';

const SOLO_SPECIAL_ACTIONS: readonly { id: SoloSpecialActionId; label: string; note: string }[] = [
  { id: 'recruit', label: 'Recruit', note: '1H/Cidade, 2H Esparta (cor do token)' },
  { id: 'march', label: 'March', note: 'Mover exércitos (igual padrão)' },
  { id: 'build-temple', label: 'Build Temple', note: 'Templo em Azul/Amarelo → +1 Priest azul' },
  { id: 'prepare', label: 'Prepare', note: 'Hoplites recrutados aqui são Amarelos' },
  { id: 'usurp', label: 'Usurp', note: 'Exige Glory Token (Red Land proibida)' },
  { id: 'hunt', label: 'Hunt', note: 'Saque 1 Monster Attack do topo' },
  { id: 'pass', label: 'Pass (Recarga)', note: 'Limpa tokens, recarrega Artefatos, saca Script' },
];

const ATTITUDE_STYLES: Record<PopulationAttitude, { label: string; badge: string; mod: string }> = {
  hostile: {
    label: 'HOSTILE',
    badge: 'border-rose-500 bg-rose-950/75 text-rose-200',
    mod: '+2 Pop / +2 Persas',
  },
  wary: {
    label: 'WARY',
    badge: 'border-amber-500 bg-amber-950/75 text-amber-200',
    mod: '+1 Pop / +1 Persas',
  },
  neutral: {
    label: 'NEUTRAL',
    badge: 'border-stone-600 bg-stone-900 text-stone-200',
    mod: 'Sem modificador',
  },
  loyal: {
    label: 'LOYAL ★',
    badge: 'border-sky-400 bg-sky-950/75 text-sky-200',
    mod: 'Usurp + Tokens Azuis',
  },
};

export function PersianCampaignScreen({
  state,
  canUndo,
  canRedo,
  onCommitState,
  onResetCampaign,
  onUndo,
  onRedo,
  onExitToHub,
}: PersianCampaignScreenProps) {
  const [tab, setTab] = useState<SoloTab>('campaign');
  const [showSetupChecklist, setShowSetupChecklist] = useState(false);
  const [spyInput, setSpyInput] = useState<string>('attica');
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [battleInput, setBattleInput] = useState<PersianBattleInput>({
    playerHoplites: 3,
    playerCardStrength: 2,
    playerCardCasualties: 1,
    achillesPresent: true,
    achillesSpeed: state.heroSpeed,
    achillesStrength: state.heroStrength,
    playerFortifiedBonus: 0,
    playerExtraBonus: 0,
    persianHoplites: 2,
    attackingPersianControlToken: false,
    invasionTrack: state.invasionTrack,
    commandTrack: 1 + state.spyRegions.length,
    persianCardStrength: 3,
    landAttitude: 'neutral',
    playerIsDefender: false,
  });

  const outcome = useMemo(() => getPersianOutcome(state), [state]);
  const commandValue = 1 + state.spyRegions.length;

  const battleResult = useMemo(
    () =>
      resolvePersianBattle({
        ...battleInput,
        achillesSpeed: state.heroSpeed,
        achillesStrength: state.heroStrength,
        invasionTrack: state.invasionTrack,
        commandTrack: commandValue,
      }),
    [battleInput, state.heroSpeed, state.heroStrength, state.invasionTrack, commandValue],
  );

  const act = (action: PersianAction) => {
    onCommitState(dispatchPersianAction(state, action));
  };

  const handleExport = () => {
    const json = exportPersianCampaignJson(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lords-of-hellas-persia-${state.campaignId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (file: File) => {
    try {
      setImportError(null);
      const text = await file.text();
      onCommitState(importPersianCampaignJson(text));
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Falha ao importar JSON.');
    }
  };

  return (
    <div className="space-y-4">
      {/* Banner Cinematográfico Oficial — Campaign Book (Achilles) */}
      <div className="relative overflow-hidden rounded-2xl border border-emerald-400/50 shadow-2xl">
        <img
          src="./game-art/official/persian-banner.webp"
          alt="Arte oficial Lords of Hellas — Campanha Solo Persian Invasion"
          className="h-40 w-full object-cover object-center sm:h-48"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0f0e]/95 via-[#0a0f0e]/65 to-[#0a0f0e]/35" />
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

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowSetupChecklist((v) => !v)}
                className={`inline-flex min-h-[36px] items-center gap-1 rounded-lg border px-2.5 text-xs font-bold ${
                  showSetupChecklist
                    ? 'border-emerald-400 bg-emerald-600 text-white'
                    : 'border-emerald-400/50 bg-black/65 text-emerald-200'
                }`}
              >
                <ClipboardList className="h-3.5 w-3.5" />
                Setup Mesa
              </button>
              <button
                type="button"
                disabled={!canUndo}
                onClick={onUndo}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-stone-600 bg-black/65 px-2.5 text-xs text-stone-200 disabled:opacity-35"
              >
                <Undo2 className="h-3.5 w-3.5" />
                Undo
              </button>
              <button
                type="button"
                disabled={!canRedo}
                onClick={onRedo}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-stone-600 bg-black/65 px-2.5 text-xs text-stone-200 disabled:opacity-35"
              >
                <Redo2 className="h-3.5 w-3.5" />
                Redo
              </button>
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#D4A14A]/60 bg-black/65 px-2.5 text-xs text-[#F0CC7B]"
              >
                <Download className="h-3.5 w-3.5" />
                JSON
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-stone-600 bg-black/65 px-2.5 text-xs text-stone-200"
                title="Importar Campanha JSON"
              >
                <Upload className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onResetCampaign}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-rose-500/50 bg-rose-950/75 px-2.5 text-xs font-semibold text-rose-200 hover:bg-rose-900/75"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reiniciar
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

          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="font-hud text-[11px] font-bold uppercase tracking-[0.22em] text-emerald-300">
                Campanha Solo Oficial · Verso do Tabuleiro · Achilles
              </p>
              <h2 className="font-display text-3xl font-bold uppercase text-[#F0CC7B] sm:text-4xl">
                PERSIAN INVASION —{' '}
                {state.act === 'prologue'
                  ? 'PRÓLOGO'
                  : state.act === 'act1'
                    ? 'ATO I (VANGUARDA)'
                    : state.act === 'aftermath'
                      ? 'ACT I AFTERMATH'
                      : 'ATO II (XERXES)'}
              </h2>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-emerald-400/50 bg-black/70 px-3 py-2 font-hud backdrop-blur">
              <HeroCrest heroId="achilles" />
              <div>
                <p className="text-[10px] uppercase text-stone-400">Relógio de 24 Tokens</p>
                <p className="text-xl font-bold text-emerald-300">
                  {state.availableTokens.length} / 24 restantes
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showSetupChecklist && (
        <PhysicalSetupChecklist
          modeId="persian-invasion"
          onClose={() => setShowSetupChecklist(false)}
        />
      )}

      {importError && (
        <div className="rounded-xl border border-rose-500/50 bg-rose-950/50 p-3 text-xs text-rose-200">
          {importError}
        </div>
      )}

      {/* BANNER DE VITÓRIA OU DERROTA */}
      {outcome.status !== 'ongoing' && (
        <div
          className={`flex items-center gap-3 rounded-2xl border-2 p-4 shadow-2xl ${
            outcome.status === 'victory'
              ? 'border-emerald-400 bg-gradient-to-r from-emerald-950 via-[#102e20] to-emerald-950'
              : 'border-rose-500 bg-gradient-to-r from-rose-950 via-[#2e1014] to-rose-950'
          }`}
        >
          {outcome.status === 'victory' ? (
            <Trophy className="h-9 w-9 shrink-0 text-[#F0CC7B]" />
          ) : (
            <ShieldAlert className="h-9 w-9 shrink-0 text-rose-400" />
          )}
          <div>
            <p className="font-display text-2xl font-bold uppercase text-white">
              {outcome.status === 'victory'
                ? 'A GRÉCIA PREVALECEU — VITÓRIA!'
                : 'A INVASÃO PERSA VENCEU — DERROTA'}
            </p>
            <p className="text-xs text-stone-200">{outcome.reason}</p>
          </div>
        </div>
      )}

      {/* NAVEGAÇÃO INTERNA */}
      <nav className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {(
          [
            { id: 'campaign', label: 'Campanha & Xerxes', icon: LohMonumentIcon },
            { id: 'battle', label: 'Batalha Persa & Dado', icon: LohBattleIcon },
            { id: 'teaching', label: 'Teaching', icon: GraduationCap },
            { id: 'faq', label: 'Solo FAQ (6 Regras)', icon: BookOpen },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-2 font-display text-base font-bold uppercase transition ${
              tab === id ? 'hellas-btn-gold' : 'hellas-panel text-stone-300 hover:border-[#F0CC7B]/60'
            }`}
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      {/* ================================================================ */}
      {/* ABA 1: CAMPANHA (PRÓLOGO → ATO I → AFTERMATH → ATO II)          */}
      {/* ================================================================ */}
      {tab === 'campaign' && (
        <div className="space-y-4">
          {/* PRÓLOGO AUTOMÁTICO */}
          {state.act === 'prologue' && (
            <section className="hellas-panel space-y-4 rounded-2xl border border-emerald-400/50 p-5">
              <div>
                <h3 className="font-display text-2xl font-bold uppercase text-[#F0CC7B]">
                  Prólogo — Preparação do Tabuleiro Solo (Verso)
                </h3>
                <ul className="mt-2 space-y-1 text-xs text-stone-300">
                  <li>• Posicione os 3 Monumentos (Zeus, Athena, Hermes) já no <strong>Nível 5</strong> + seus 3 Artefatos de Deuses ao lado.</li>
                  <li>• Coloque o <strong>Oráculo de Delfos</strong> em Phocis e <strong>6 Templos</strong> no Temple Track.</li>
                  <li>• Use apenas cartas com símbolo Solo (Combat, Blessings, Artifacts) e exclua <em>Capture Cretan Bull</em>.</li>
                  <li>• Posicione <strong>2 Hoplites Persas (verdes)</strong> em Chalkidiki, 1 Token Azul + <strong>Achilles (Speed 2) + 2 Hoplites Azuis</strong> em Laconia, 1 Token Amarelo em Messenia, e compre <strong>1 Combat Card</strong> (FAQ).</li>
                </ul>
              </div>

              {state.prologueMonsterRolls.length === 0 ? (
                <button
                  type="button"
                  onClick={() => act({ type: 'RUN_PROLOGUE' })}
                  className="hellas-btn-gold inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl font-display text-xl font-bold uppercase"
                >
                  <Dices className="h-5 w-5" />
                  Sortear 5 Tokens do Prólogo (2 Monstros + 3 Quests)
                </button>
              ) : (
                <div className="space-y-3">
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="rounded-xl border border-orange-500/40 bg-orange-950/20 p-3.5">
                      <p className="font-display text-lg font-bold uppercase text-orange-300">
                        Tabela A — 2 Monstros Iniciais
                      </p>
                      <ul className="mt-2 space-y-1.5 text-xs text-stone-100">
                        {state.prologueMonsterRolls.map((r, i) => (
                          <li key={`${r.token}-${i}`}>
                            <span className="mr-1.5 rounded bg-orange-500/25 px-1.5 py-0.5 font-hud font-bold text-orange-200">
                              #{r.token}
                            </span>
                            {r.result}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-amber-500/40 bg-amber-950/20 p-3.5">
                      <p className="font-display text-lg font-bold uppercase text-[#F0CC7B]">
                        Tabela B — 3 Quests da Campanha
                      </p>
                      <ul className="mt-2 space-y-1.5 text-xs text-stone-100">
                        {state.prologueQuestRolls.map((r, i) => (
                          <li key={`${r.token}-${i}`}>
                            <span className="mr-1.5 rounded bg-amber-500/25 px-1.5 py-0.5 font-hud font-bold text-amber-200">
                              #{r.token}
                            </span>
                            {r.result}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => act({ type: 'BEGIN_ACT1' })}
                    className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 font-display text-xl font-bold uppercase text-[#0a140f] shadow-lg transition hover:bg-emerald-300"
                  >
                    <Play className="h-5 w-5" />
                    Iniciar Ato I (Vanguarda: {state.vanguardHoplites} Hoplites em Chalkidiki)
                  </button>
                </div>
              )}
            </section>
          )}

          {/* WIZARD ACT I AFTERMATH */}
          {state.act === 'aftermath' && (
            <section className="hellas-panel space-y-4 rounded-2xl border-2 border-amber-400/70 p-5">
              <div>
                <p className="font-hud text-xs font-bold uppercase tracking-widest text-amber-300">
                  Transição Obrigatória · Campaign Book p. 8
                </p>
                <h3 className="font-display text-3xl font-bold uppercase text-[#F0CC7B]">
                  Act I Aftermath &amp; Failed Quests
                </h3>
                <p className="text-xs text-stone-300">
                  Motivo do fim do Ato I:{' '}
                  <strong className="text-white">{state.act1EndReason ?? 'manual'}</strong> ·
                  Oráculo de Delfos:{' '}
                  <strong className={state.oracleSaved ? 'text-emerald-300' : 'text-rose-300'}>
                    {state.oracleSaved ? 'SALVO (+1 Priest Azul)' : 'DESTRUÍDO (1 Priest Amarelo bloqueando cada Monumento)'}
                  </strong>
                </p>
              </div>

              {/* Quests não concluídas (Failed Quests preview) */}
              <div className="rounded-xl border border-rose-500/45 bg-rose-950/25 p-3.5">
                <p className="font-display text-lg font-bold uppercase text-rose-300">
                  Failed Quests a Aplicar Automaticamente ao Iniciar Ato II:
                </p>
                {state.quests.filter((q) => q.status !== 'completed').length === 0 ? (
                  <p className="mt-1 text-xs text-emerald-200">
                    Nenhuma Failed Quest! Todas as Quests do Ato I foram concluídas!
                  </p>
                ) : (
                  <ul className="mt-2 space-y-1.5 text-xs text-rose-100">
                    {state.quests
                      .filter((q) => q.status !== 'completed')
                      .map((q) => {
                        const spec = PROLOGUE_TABLE_B_QUESTS.find((s) => s.id === q.questId);
                        return (
                          <li key={q.questId}>
                            <strong>{spec?.name ?? q.questId}:</strong> {spec?.failedPenaltyEffect}
                          </li>
                        );
                      })}
                  </ul>
                )}
              </div>

              <div className="space-y-1.5">
                {ACT1_AFTERMATH_STEPS.map((step) => {
                  const done = state.aftermathDone.includes(step.id);
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => act({ type: 'TOGGLE_AFTERMATH_STEP', stepId: step.id })}
                      className={`flex w-full items-start gap-2 rounded-xl border p-2.5 text-left text-xs ${
                        done
                          ? 'border-emerald-500/40 bg-emerald-950/25 text-stone-400 line-through'
                          : 'border-stone-800 bg-[#0d1014] text-stone-200'
                      }`}
                    >
                      <CheckCircle2
                        className={`mt-0.5 h-4 w-4 shrink-0 ${done ? 'text-emerald-400' : 'text-stone-600'}`}
                      />
                      <span>{step.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => act({ type: 'START_ACT2' })}
                className="hellas-btn-gold inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl font-display text-xl font-bold uppercase"
              >
                <Play className="h-5 w-5" />
                Aplicar Failed Quests &amp; Iniciar Ato II (Xerxes Chega à Grécia!)
              </button>
            </section>
          )}

          {/* XERXES' BOARD DIGITAL + RELÓGIO + SCRIPT ATUAL (ATO I & ATO II) */}
          {(state.act === 'act1' || state.act === 'act2' || state.act === 'finished') && (
            <>
              {/* SCRIPT REVELADO RECENTEMENTE */}
              {state.activeScript && (
                <section className="loh-ability-box rounded-2xl border-emerald-400/70 p-4 shadow-2xl">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-700 pb-2">
                    <h3 className="font-display text-2xl font-bold uppercase text-emerald-300">
                      SCRIPT #{state.activeScript.number} — ATO{' '}
                      {state.activeScript.act === 1 ? 'I' : 'II'}
                    </h3>
                    <div className="flex flex-wrap gap-1.5 font-hud text-xs font-bold uppercase">
                      <span className="rounded bg-amber-500/20 px-2 py-0.5 text-amber-200">
                        Mobilization +{state.activeScript.mobilizationDelta}
                      </span>
                      {state.activeScript.act === 1 && (
                        <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-emerald-200">
                          Invasion +{state.activeScript.invasionDelta}
                        </span>
                      )}
                      <span
                        className={`rounded px-2 py-0.5 ${
                          state.activeScript.monsterPhase
                            ? 'bg-red-600 text-white'
                            : 'bg-stone-800 text-stone-400'
                        }`}
                      >
                        Monster Phase: {state.activeScript.monsterPhase ? 'SIM!' : 'Não'}
                      </span>
                      {state.activeScript.spyingPhase && (
                        <span className="rounded bg-purple-600 px-2 py-0.5 text-white">
                          SPYING PHASE!
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="mt-2 italic text-xs text-stone-300">
                    “{state.activeScript.story}”
                  </p>
                  <p className="mt-2 rounded-lg border border-emerald-500/35 bg-emerald-950/30 p-3 text-xs font-semibold text-white">
                    ▸ {state.activeScript.effectText}
                  </p>
                  {state.activeScript.monsterPhase && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => act({ type: 'ROLL_SOLO_MONSTER_DIE' })}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-gradient-to-r from-red-700 to-orange-600 px-3 text-xs font-bold text-white"
                      >
                        <Dices className="h-4 w-4" />
                        Rolar Solo Monster Die agora
                      </button>
                      {state.lastSoloMonsterDie && (
                        <span className="rounded border border-orange-400/50 bg-black/60 px-2.5 py-1 text-xs text-orange-100">
                          <strong>{state.lastSoloMonsterDie.label}:</strong>{' '}
                          {state.lastSoloMonsterDie.instruction}
                        </span>
                      )}
                    </div>
                  )}
                </section>
              )}

              <div className="grid gap-4 lg:grid-cols-2">
                {/* XERXES' BOARD DIGITAL */}
                <section className="hellas-panel space-y-3 rounded-2xl border border-emerald-500/40 p-4">
                  <h3 className="flex items-center gap-2 font-display text-2xl font-bold uppercase text-emerald-300">
                    <Flag className="h-5 w-5" />
                    Xerxes&apos; Board Digital
                  </h3>

                  {/* Invasion Track (0-10) + Victory Counter (Ato II) */}
                  <div className="rounded-xl border border-stone-800 bg-[#0d1014] p-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold uppercase text-emerald-300">
                        Invasion Track (0–10)
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => act({ type: 'ADJUST_INVASION', delta: -1 })}
                          className="h-7 w-7 rounded bg-stone-800 font-bold text-white"
                        >
                          -
                        </button>
                        <span className="font-hud text-xl font-bold text-emerald-300">
                          {state.invasionTrack}
                        </span>
                        <button
                          type="button"
                          onClick={() => act({ type: 'ADJUST_INVASION', delta: 1 })}
                          className="h-7 w-7 rounded bg-stone-800 font-bold text-white"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {state.act === 'act2' && (
                      <div className="mt-2.5 flex items-center justify-between border-t border-stone-800 pt-2.5 text-xs">
                        <span className="font-bold uppercase text-sky-300">
                          Victory Counter Azul (0 = Vitória!)
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => act({ type: 'ADJUST_VICTORY_COUNTER', delta: -1 })}
                            className="h-7 w-7 rounded bg-sky-900 font-bold text-white"
                          >
                            -
                          </button>
                          <span className="font-hud text-xl font-bold text-sky-300">
                            {state.victoryCounter}
                          </span>
                          <button
                            type="button"
                            onClick={() => act({ type: 'ADJUST_VICTORY_COUNTER', delta: 1 })}
                            className="h-7 w-7 rounded bg-sky-900 font-bold text-white"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Mobilization Track (0-4) */}
                  <div className="rounded-xl border border-stone-800 bg-[#0d1014] p-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold uppercase text-amber-300">
                        Mobilization Track (4 = MARCH!)
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => act({ type: 'ADJUST_MOBILIZATION', delta: -1 })}
                          className="h-7 w-7 rounded bg-stone-800 font-bold text-white"
                        >
                          -
                        </button>
                        <span className="font-hud text-xl font-bold text-amber-300">
                          {state.mobilizationTrack}/4
                        </span>
                        <button
                          type="button"
                          onClick={() => act({ type: 'ADJUST_MOBILIZATION', delta: 1 })}
                          className="h-7 w-7 rounded bg-amber-700 font-bold text-white"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <p className="mt-1 text-[11px] text-stone-400">
                      Marchas disparadas: <strong>{state.mobilizationTriggeredCount}</strong>
                    </p>
                  </div>

                  {/* Vanguarda Persa (Ato I) OU Contadores Ato II */}
                  {state.act === 'act1' ? (
                    <div className="rounded-xl border border-red-500/40 bg-red-950/20 p-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold uppercase text-red-300">
                          Vanguarda Persa: {VANGUARD_PATH[state.vanguardStep]?.name}
                        </span>
                        <span className="font-hud text-base font-bold text-white">
                          {state.vanguardHoplites} Hoplites
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => act({ type: 'ADJUST_VANGUARD_HOPLITES', delta: -1 })}
                          className="min-h-[34px] rounded-lg border border-emerald-400/50 bg-emerald-950/60 px-2.5 font-bold text-emerald-200"
                        >
                          -1 Hoplite (Venci Batalha)
                        </button>
                        <button
                          type="button"
                          onClick={() => act({ type: 'ADJUST_VANGUARD_HOPLITES', delta: 1 })}
                          className="min-h-[34px] rounded-lg border border-red-500/50 bg-red-950/60 px-2.5 font-bold text-red-200"
                        >
                          +1 Reforço
                        </button>
                        <button
                          type="button"
                          onClick={() => act({ type: 'MOVE_VANGUARD', delta: -1 })}
                          className="min-h-[34px] rounded-lg border border-stone-700 bg-black/50 px-2 text-stone-200"
                        >
                          ← Recuar
                        </button>
                        <button
                          type="button"
                          onClick={() => act({ type: 'MOVE_VANGUARD', delta: 1 })}
                          className="min-h-[34px] rounded-lg border border-stone-700 bg-black/50 px-2 text-stone-200"
                        >
                          Avançar →
                        </button>
                      </div>
                      <div className="mt-2 border-t border-red-500/25 pt-2">
                        <button
                          type="button"
                          onClick={() => act({ type: 'TRIGGER_ACT1_END', reason: 'vanguard-defeated' })}
                          className="text-[11px] font-semibold text-amber-300 underline"
                        >
                          Encerrar Ato I manualmente (ir para Aftermath)
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-2 rounded-xl border border-emerald-500/35 bg-emerald-950/15 p-3 text-center text-xs">
                      {(
                        [
                          { stat: 'persianControlTokensOnMap', label: 'Tokens Persas (11=Derrota)', val: state.persianControlTokensOnMap },
                          { stat: 'persianFullLands', label: 'Lands Persas (2=Derrota)', val: state.persianFullLands },
                          { stat: 'playerRegionsControlled', label: 'Suas Regiões', val: state.playerRegionsControlled },
                        ] as const
                      ).map(({ stat, label, val }) => (
                        <div key={stat} className="rounded-lg border border-stone-800 bg-[#0d1014] p-2">
                          <p className="text-[10px] text-stone-400">{label}</p>
                          <div className="mt-1 flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => act({ type: 'ADJUST_HERO_STAT', stat, delta: -1 })}
                              className="h-6 w-6 rounded bg-stone-800 font-bold text-white"
                            >
                              -
                            </button>
                            <span className="font-hud text-lg font-bold text-white">{val}</span>
                            <button
                              type="button"
                              onClick={() => act({ type: 'ADJUST_HERO_STAT', stat, delta: 1 })}
                              className="h-6 w-6 rounded bg-stone-800 font-bold text-white"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Command Track & Espiões (1..5) */}
                  <div className="rounded-xl border border-purple-500/35 bg-purple-950/15 p-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 font-bold uppercase text-purple-200">
                        <Eye className="h-4 w-4" />
                        Command Track: {commandValue} ({state.spyRegions.length}/4 Espiões no mapa)
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {state.spyRegions.map((reg, idx) => (
                        <button
                          key={`${reg}-${idx}`}
                          type="button"
                          onClick={() => act({ type: 'REMOVE_SPY', index: idx })}
                          className="rounded-full border border-purple-400/60 bg-purple-900/50 px-2.5 py-0.5 text-[11px] font-bold text-purple-100 hover:bg-rose-900/60"
                          title="Clique para remover Espião (Ato II: gasta Hero Movement)"
                        >
                          👁 {reg.toUpperCase()} ✕
                        </button>
                      ))}
                      {state.spyRegions.length < 4 && (
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            value={spyInput}
                            onChange={(e) => setSpyInput(e.target.value)}
                            className="h-7 w-24 rounded border border-stone-700 bg-[#0d1014] px-2 text-[11px] text-white"
                            placeholder="Região"
                          />
                          <button
                            type="button"
                            onClick={() => act({ type: 'ADD_SPY', region: spyInput || 'attica' })}
                            className="h-7 rounded border border-purple-400/50 bg-purple-950/60 px-2 text-[11px] font-bold text-purple-200"
                          >
                            +Espião
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </section>

                {/* AÇÕES ESPECIAIS + RELÓGIO DE 24 TOKENS */}
                <section className="hellas-panel space-y-3 rounded-2xl p-4">
                  <h3 className="flex items-center gap-2 font-display text-2xl font-bold uppercase text-[#F0CC7B]">
                    <LohHelmIcon className="h-5 w-5" />
                    Ação Especial → Revelar Script (#1–#24)
                  </h3>
                  <p className="text-xs text-stone-400">
                    Cada Ação Especial (ou <strong>Pass</strong>) consome permanentemente 1 dos 24
                    tokens e abre o Script oficial do Ato atual.
                  </p>

                  <div className="grid grid-cols-2 gap-2">
                    {SOLO_SPECIAL_ACTIONS.map((sa) => {
                      const used = sa.id !== 'pass' && state.usedSpecialActions.includes(sa.id);
                      return (
                        <button
                          key={sa.id}
                          type="button"
                          disabled={used || outcome.status !== 'ongoing'}
                          onClick={() => act({ type: 'USE_SPECIAL_ACTION', action: sa.id })}
                          className={`rounded-xl border p-2.5 text-left transition ${
                            sa.id === 'pass'
                              ? 'col-span-2 border-cyan-400/60 bg-cyan-950/35 text-cyan-100 hover:bg-cyan-900/45'
                              : used
                                ? 'border-rose-500/40 bg-rose-950/35 text-rose-300/70 line-through'
                                : 'border-stone-700 bg-[#0d1014] text-stone-100 hover:border-[#F0CC7B]'
                          }`}
                        >
                          <p className="font-display text-lg font-bold uppercase">{sa.label}</p>
                          <p className="text-[10px] opacity-80">{sa.note}</p>
                        </button>
                      );
                    })}
                  </div>

                  {/* Monumentos (Nível 5 -> 0 = Derrota) + Templos (0..6) */}
                  <div className="grid grid-cols-4 gap-2 pt-2 text-center text-xs">
                    {(['zeus', 'athena', 'hermes'] as const).map((god) => (
                      <div key={god} className="rounded-xl border border-stone-800 bg-[#0d1014] p-2">
                        <p className="font-display text-sm font-bold uppercase text-[#F0CC7B]">
                          {god}
                        </p>
                        <div className="mt-1 flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => act({ type: 'ADJUST_MONUMENT', god, delta: -1 })}
                            className="h-6 w-6 rounded bg-rose-950 font-bold text-rose-200"
                          >
                            -
                          </button>
                          <span className="font-hud text-lg font-bold text-white">
                            {state.monuments[god]}
                          </span>
                          <button
                            type="button"
                            onClick={() => act({ type: 'ADJUST_MONUMENT', god, delta: 1 })}
                            className="h-6 w-6 rounded bg-stone-800 font-bold text-white"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    ))}
                    <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/20 p-2">
                      <p className="inline-flex items-center gap-0.5 font-display text-sm font-bold uppercase text-emerald-300">
                        <LohTempleIcon className="h-3.5 w-3.5" />
                        Templos
                      </p>
                      <div className="mt-1 flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            act({ type: 'ADJUST_HERO_STAT', stat: 'templesBuilt', delta: -1 })
                          }
                          className="h-6 w-6 rounded bg-stone-800 font-bold text-white"
                        >
                          -
                        </button>
                        <span className="font-hud text-lg font-bold text-emerald-300">
                          {state.templesBuilt}/6
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            act({ type: 'ADJUST_HERO_STAT', stat: 'templesBuilt', delta: 1 })
                          }
                          className="h-6 w-6 rounded bg-emerald-800 font-bold text-white"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                </section>
              </div>

              {/* POPULATION ATTITUDE (5 LANDS) + QUESTS DA CAMPANHA */}
              <div className="grid gap-4 lg:grid-cols-2">
                <section className="hellas-panel space-y-2.5 rounded-2xl p-4">
                  <h3 className="font-display text-2xl font-bold uppercase text-[#F0CC7B]">
                    Population Attitude (5 Lands)
                  </h3>
                  {PERSIAN_LANDS.map((land) => {
                    const att = state.attitudes[land.id];
                    const st = ATTITUDE_STYLES[att];
                    return (
                      <div
                        key={land.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-800 bg-[#0d1014] px-3 py-2 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="h-3.5 w-3.5 rounded-full"
                            style={{ backgroundColor: land.colorHex }}
                          />
                          <div>
                            <p className="font-bold text-stone-100">{land.name}</p>
                            <p className="text-[10px] text-stone-400">{st.mod}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => act({ type: 'CHANGE_ATTITUDE', land: land.id, delta: -1 })}
                            className="h-7 w-7 rounded border border-rose-500/40 bg-rose-950/50 font-bold text-rose-200"
                          >
                            -
                          </button>
                          <span className={`min-w-[76px] rounded border px-2 py-0.5 text-center font-hud text-[11px] font-bold ${st.badge}`}>
                            {st.label}
                          </span>
                          <button
                            type="button"
                            onClick={() => act({ type: 'CHANGE_ATTITUDE', land: land.id, delta: 1 })}
                            className="h-7 w-7 rounded border border-sky-400/40 bg-sky-950/50 font-bold text-sky-200"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </section>

                <section className="hellas-panel space-y-2.5 rounded-2xl p-4">
                  <h3 className="flex items-center gap-2 font-display text-2xl font-bold uppercase text-amber-300">
                    <LohQuestIcon className="h-5 w-5" />
                    Quests da Campanha (Só no Ato I)
                  </h3>
                  <div className="space-y-2">
                    {state.quests.map((q) => {
                      const spec = PROLOGUE_TABLE_B_QUESTS.find((s) => s.id === q.questId);
                      return (
                        <div
                          key={q.questId}
                          className={`rounded-xl border p-3 text-xs ${
                            q.status === 'completed'
                              ? 'border-emerald-500/45 bg-emerald-950/20'
                              : q.status === 'failed'
                                ? 'border-rose-500/45 bg-rose-950/25'
                                : 'border-amber-500/35 bg-[#0d1014]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-display text-lg font-bold uppercase text-white">
                                {spec?.name ?? q.questId} ({spec?.regionId.toUpperCase()})
                              </p>
                              <p className="text-[11px] text-rose-300/90">
                                Se falhar: {spec?.failedPenaltyTitle} — {spec?.failedPenaltyEffect}
                              </p>
                            </div>
                            {state.act === 'act1' && (
                              <button
                                type="button"
                                onClick={() =>
                                  act({ type: 'TOGGLE_QUEST_COMPLETE', questId: q.questId })
                                }
                                className={`min-h-[34px] shrink-0 rounded-lg px-2.5 text-[11px] font-bold ${
                                  q.status === 'completed'
                                    ? 'bg-emerald-400 text-[#0a140f]'
                                    : 'border border-amber-400/60 bg-amber-950/40 text-amber-200'
                                }`}
                              >
                                {q.status === 'completed' ? '✓ Concluída' : 'Marcar Feita'}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>

              {/* Crônica */}
              <div className="hellas-panel rounded-2xl p-4">
                <h3 className="mb-2 font-display text-sm font-bold uppercase tracking-wider text-stone-400">
                  Crônica da Campanha Persa
                </h3>
                <ul className="max-h-36 space-y-1 overflow-y-auto text-xs text-stone-300">
                  {state.eventLog.map((e, i) => (
                    <li key={`${i}-${e}`}>• {e}</li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </div>
      )}

      {/* ================================================================ */}
      {/* ABA 2: CALCULADORA DE BATALHA PERSA & SOLO MONSTER DIE           */}
      {/* ================================================================ */}
      {tab === 'battle' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <section className="hellas-panel space-y-3 rounded-2xl p-4">
            <h3 className="flex items-center gap-2 font-display text-2xl font-bold uppercase text-[#F0CC7B]">
              <LohBattleIcon className="h-5 w-5" />
              Calculadora de Batalha Persa
            </h3>

            <div className="grid grid-cols-2 gap-2 text-center font-hud">
              <div className="rounded-xl border border-sky-400/40 bg-sky-950/25 p-3">
                <p className="text-[11px] uppercase text-sky-300">Força Grega (Você)</p>
                <p className="text-4xl font-bold text-white">{battleResult.playerTotalStrength}</p>
                <p className="text-xs text-sky-200">Suas Baixas: {battleResult.playerLosses}H</p>
              </div>
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/25 p-3">
                <p className="text-[11px] uppercase text-emerald-300">Força Persa (Xerxes)</p>
                <p className="text-4xl font-bold text-white">{battleResult.persianTotalStrength}</p>
                <p className="text-xs text-emerald-200">
                  Cartas Persas: {battleResult.persianCardsToDraw} · Attitude +
                  {battleResult.attitudeBonusToPersians}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <label className="space-y-1">
                <span className="text-stone-400">Seus Hoplites</span>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={battleInput.playerHoplites}
                  onChange={(e) =>
                    setBattleInput({ ...battleInput, playerHoplites: Number(e.target.value) || 0 })
                  }
                  className="min-h-[38px] w-full rounded-lg border border-stone-700 bg-[#0d1014] px-2 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-stone-400">Hoplites Persas (x2 cada!)</span>
                <input
                  type="number"
                  min={0}
                  max={10}
                  value={battleInput.persianHoplites}
                  onChange={(e) =>
                    setBattleInput({ ...battleInput, persianHoplites: Number(e.target.value) || 0 })
                  }
                  className="min-h-[38px] w-full rounded-lg border border-stone-700 bg-[#0d1014] px-2 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-stone-400">Força das Suas Cartas</span>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={battleInput.playerCardStrength}
                  onChange={(e) =>
                    setBattleInput({
                      ...battleInput,
                      playerCardStrength: Number(e.target.value) || 0,
                    })
                  }
                  className="min-h-[38px] w-full rounded-lg border border-stone-700 bg-[#0d1014] px-2 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-stone-400">Força Cartas Persas</span>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={battleInput.persianCardStrength}
                  onChange={(e) =>
                    setBattleInput({
                      ...battleInput,
                      persianCardStrength: Number(e.target.value) || 0,
                    })
                  }
                  className="min-h-[38px] w-full rounded-lg border border-stone-700 bg-[#0d1014] px-2 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-stone-400">Attitude da Land</span>
                <select
                  value={battleInput.landAttitude}
                  onChange={(e) =>
                    setBattleInput({
                      ...battleInput,
                      landAttitude: e.target.value as PopulationAttitude,
                    })
                  }
                  className="min-h-[38px] w-full rounded-lg border border-stone-700 bg-[#0d1014] px-2 text-white"
                >
                  <option value="loyal">Loyal (+0)</option>
                  <option value="neutral">Neutral (+0)</option>
                  <option value="wary">Wary (+1 Persas)</option>
                  <option value="hostile">Hostile (+2 Persas)</option>
                </select>
              </label>
              <div className="flex flex-col justify-end gap-1.5 text-[11px]">
                <label className="inline-flex items-center gap-1.5 text-stone-200">
                  <input
                    type="checkbox"
                    checked={battleInput.attackingPersianControlToken}
                    onChange={(e) =>
                      setBattleInput({
                        ...battleInput,
                        attackingPersianControlToken: e.target.checked,
                      })
                    }
                  />
                  Atacando Control Token Persa (+Invasion {state.invasionTrack})
                </label>
                <label className="inline-flex items-center gap-1.5 text-stone-200">
                  <input
                    type="checkbox"
                    checked={battleInput.playerIsDefender}
                    onChange={(e) =>
                      setBattleInput({ ...battleInput, playerIsDefender: e.target.checked })
                    }
                  />
                  Você é o Defensor (vence empates)
                </label>
              </div>
            </div>

            <div className="rounded-xl border border-amber-500/35 bg-amber-950/20 p-3 text-xs text-amber-100">
              <p className="font-bold">{battleResult.summary}</p>
              <p className="mt-1 text-[11px] text-stone-300">
                Erratas Solo: <strong>Flank Attack</strong> conta Persas como{' '}
                <code>ceil(Invasion/2) = {battleResult.flankAttackPersianModels}</code> modelos ·{' '}
                <strong>Tactical Maneuver</strong> usa Xerxes Leadership ={' '}
                <strong>{battleResult.tacticalManeuverXerxesLeadership}</strong> (Command Track).
              </p>
            </div>
          </section>

          <section className="hellas-panel flex flex-col justify-between space-y-4 rounded-2xl p-4">
            <div className="space-y-3">
              <h3 className="flex items-center gap-2 font-display text-2xl font-bold uppercase text-orange-300">
                <LohMonsterIcon className="h-5 w-5" />
                Solo Monster Die &amp; Spying Phase
              </h3>
              <p className="text-xs text-stone-300">
                Role em ordem numérica das Regiões. Se qualquer Monumento chegar a 0 níveis, você
                perde a campanha imediatamente!
              </p>
              {state.lastSoloMonsterDie && (
                <div className="loh-monster-frame rounded-xl p-3.5 text-xs">
                  <p className="font-display text-xl font-bold uppercase text-orange-300">
                    {state.lastSoloMonsterDie.label}
                  </p>
                  <p className="mt-1 text-stone-100">{state.lastSoloMonsterDie.instruction}</p>
                </div>
              )}

              <div className="rounded-xl border border-purple-500/35 bg-purple-950/20 p-3 text-xs text-purple-100">
                <p className="font-display text-lg font-bold uppercase text-purple-200">
                  Resumo da Spying Phase (Ato II)
                </p>
                <ul className="mt-1 space-y-1 text-[11px] text-stone-300">
                  <li>• Token Azul → vira Amarelo.</li>
                  <li>• Token Amarelo → remove token e recua seu Exército.</li>
                  <li>• Sem Token → coloca Token Verde (Persa) e recua seu Exército.</li>
                  <li>• Token Verde → remove o Espião do jogo.</li>
                  <li>• Remover Espião: Herói na Região gasta 1 Hero Movement inteiro (devolve Espião ao Command Track).</li>
                </ul>
              </div>
            </div>

            <button
              type="button"
              onClick={() => act({ type: 'ROLL_SOLO_MONSTER_DIE' })}
              className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-700 to-orange-600 font-display text-xl font-bold uppercase text-white shadow-lg"
            >
              <Dices className="h-5 w-5" />
              Rolar Solo Monster Die
            </button>
          </section>
        </div>
      )}

      {/* ================================================================ */}
      {/* ABA 3: TEACHING MODE PERSIAN INVASION                            */}
      {/* ================================================================ */}
      {tab === 'teaching' && (
        <ModeTeachingPanel initialModeId="persian-invasion" allowSwitchMode={false} />
      )}

      {/* ================================================================ */}
      {/* ABA 4: SOLO FAQ OFICIAL (v1.0)                                   */}
      {/* ================================================================ */}
      {tab === 'faq' && (
        <div className="space-y-3">
          {SOLO_FAQ_ENTRIES.map((faq) => (
            <article key={faq.id} className="hellas-panel rounded-2xl p-4">
              <h3 className="font-display text-xl font-bold uppercase text-[#F0CC7B]">
                {faq.question}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-stone-200">{faq.answer}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
