import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import {
  Sun,
  SunDim,
  WifiOff,
  Wifi,
  Download,
  Smartphone,
  BookOpen,
  RotateCcw,
  ArrowLeft,
  Trophy,
} from 'lucide-react';
import {
  LohBattleIcon,
  LohHelmIcon,
  LohMonsterIcon,
  LohMonumentIcon,
  LohQuestIcon,
} from './components/HellasArtwork';
import type { CompetitiveMatchState, CompetitiveSetupConfig } from '../../models/competitive';
import type { PersianCampaignState } from '../../models/persianCampaign';
import type { KronosDifficulty, KronosExtinctionState } from '../../models/kronosExtinction';
import type { Automa11State } from '../../models/automa11';
import type { AgonDifficulty, AgonState } from '../../models/agon';
import type { AgonCampaignState } from '../../models/agonCampaign';
import type { MatchHistoryEntry } from '../../models/matchHistory';
import type { RulesetId } from '../../models/ruleset';
import {
  getInitialPwaStatus,
  getWakeLockCapability,
  loadHubViewModel,
  requestAppInstall,
  setWakeLockEnabled,
  watchPwaStatus,
  type PwaRuntimeStatus,
} from '../../controllers/appController';
import {
  loadSavedCompetitiveMatch,
  persistCompetitiveMatch,
  queryCompendium,
  startCompetitiveMatch,
} from '../../controllers/competitiveController';
import {
  loadSavedPersianCampaign,
  persistPersianCampaign,
  startNewPersianCampaign,
} from '../../controllers/persianController';
import {
  loadSavedKronosSession,
  persistKronosSession,
  startNewKronosSession,
} from '../../controllers/kronosController';
import { startAutoma11Session } from '../../controllers/automaController';
import {
  loadSavedAgonSession,
  persistAgonSession,
  startNewAgonSession,
  type AgonArchonSetupChoice,
} from '../../controllers/agonController';
import {
  launchAgonMatchForCurrentAct,
  loadSavedAgonCampaign,
  persistAgonCampaign,
} from '../../controllers/agonCampaignController';
import {
  loadSavedMatchHistory,
  persistMatchHistory,
} from '../../controllers/historyController';
import type { ModeCatalogEntry } from '../../adapters/hubViewModel';

const SetupWizard = lazy(() =>
  import('./components/SetupWizard').then((m) => ({ default: m.SetupWizard })),
);
const CompetitiveTable = lazy(() =>
  import('./components/CompetitiveTable').then((m) => ({ default: m.CompetitiveTable })),
);
const CompendiumPanel = lazy(() =>
  import('./components/CompendiumPanel').then((m) => ({ default: m.CompendiumPanel })),
);
const BattleHuntPanel = lazy(() =>
  import('./components/BattleHuntPanel').then((m) => ({ default: m.BattleHuntPanel })),
);
const Up32DiffPanel = lazy(() =>
  import('./components/Up32DiffPanel').then((m) => ({ default: m.Up32DiffPanel })),
);
const PersianCampaignScreen = lazy(() =>
  import('./components/PersianCampaignScreen').then((m) => ({ default: m.PersianCampaignScreen })),
);
const KronosExtinctionScreen = lazy(() =>
  import('./components/KronosExtinctionScreen').then((m) => ({
    default: m.KronosExtinctionScreen,
  })),
);
const Automa11Screen = lazy(() =>
  import('./components/Automa11Screen').then((m) => ({ default: m.Automa11Screen })),
);
const AgonArchonsScreen = lazy(() =>
  import('./components/AgonArchonsScreen').then((m) => ({ default: m.AgonArchonsScreen })),
);
const HallOfFamePanel = lazy(() =>
  import('./components/HallOfFamePanel').then((m) => ({ default: m.HallOfFamePanel })),
);

type Screen =
  | 'hub'
  | 'setup'
  | 'match'
  | 'compendium'
  | 'arena'
  | 'up32'
  | 'persian'
  | 'kronos'
  | 'automa'
  | 'agon'
  | 'hall-of-fame';

const MODE_CARD_THEMES: Record<
  ModeCatalogEntry['accent'],
  { readonly bar: string; readonly border: string; readonly badge: string }
> = {
  bronze: {
    bar: 'from-amber-500 via-[#F0CC7B] to-amber-700',
    border: 'border-[#D4A14A]/55 hover:border-[#F0CC7B]',
    badge: 'border-[#F0CC7B]/60 bg-[#D4A14A]/20 text-[#F0CC7B]',
  },
  cyan: {
    bar: 'from-cyan-400 via-sky-500 to-blue-600',
    border: 'border-cyan-400/45 hover:border-cyan-300',
    badge: 'border-cyan-400/50 bg-cyan-500/20 text-cyan-200',
  },
  emerald: {
    bar: 'from-emerald-400 via-teal-500 to-emerald-700',
    border: 'border-emerald-400/45 hover:border-emerald-300',
    badge: 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200',
  },
  crimson: {
    bar: 'from-red-500 via-rose-600 to-amber-600',
    border: 'border-red-500/45 hover:border-red-400',
    badge: 'border-red-400/50 bg-red-500/20 text-red-200',
  },
  amber: {
    bar: 'from-yellow-400 via-orange-500 to-red-600',
    border: 'border-amber-400/50 hover:border-amber-300',
    badge: 'border-amber-400/50 bg-amber-500/20 text-amber-200',
  },
};

export function App() {
  const vm = useMemo(() => loadHubViewModel(), []);
  const catalogs = useMemo(() => queryCompendium(''), []);
  const wakeLockAvailable = useMemo(() => getWakeLockCapability(), []);

  const [screen, setScreen] = useState<Screen>('hub');
  const [setupInitialRuleset, setSetupInitialRuleset] = useState<RulesetId>('official');
  const [wakeLockOn, setWakeLockOn] = useState(false);
  const [pwaStatus, setPwaStatus] = useState<PwaRuntimeStatus>(() => getInitialPwaStatus());

  const [matchState, setMatchState] = useState<CompetitiveMatchState | null>(null);
  const [undoStack, setUndoStack] = useState<CompetitiveMatchState[]>([]);
  const [redoStack, setRedoStack] = useState<CompetitiveMatchState[]>([]);

  const [persianState, setPersianState] = useState<PersianCampaignState | null>(null);
  const [persianUndo, setPersianUndo] = useState<PersianCampaignState[]>([]);
  const [persianRedo, setPersianRedo] = useState<PersianCampaignState[]>([]);

  const [kronosState, setKronosState] = useState<KronosExtinctionState | null>(null);
  const [kronosUndo, setKronosUndo] = useState<KronosExtinctionState[]>([]);
  const [kronosRedo, setKronosRedo] = useState<KronosExtinctionState[]>([]);

  const [automaState, setAutomaState] = useState<Automa11State>(() =>
    startAutoma11Session('leonidas'),
  );

  const [agonState, setAgonState] = useState<AgonState | null>(null);
  const [agonUndo, setAgonUndo] = useState<AgonState[]>([]);
  const [agonRedo, setAgonRedo] = useState<AgonState[]>([]);
  const [agonCampaign, setAgonCampaign] = useState<AgonCampaignState | null>(null);
  const [historyEntries, setHistoryEntries] = useState<readonly MatchHistoryEntry[]>([]);

  useEffect(() => watchPwaStatus(setPwaStatus), []);

  const reloadAllPersistedSessions = useCallback(async () => {
    const [comp, persian, kronos, agon, campaign, history] = await Promise.all([
      loadSavedCompetitiveMatch(),
      loadSavedPersianCampaign(),
      loadSavedKronosSession(),
      loadSavedAgonSession(),
      loadSavedAgonCampaign(),
      loadSavedMatchHistory(),
    ]);
    if (comp) setMatchState(comp);
    if (persian) setPersianState(persian);
    if (kronos) setKronosState(kronos);
    if (agon) setAgonState(agon);
    if (campaign) setAgonCampaign(campaign);
    setHistoryEntries(history);
  }, []);

  useEffect(() => {
    void reloadAllPersistedSessions();
  }, [reloadAllPersistedSessions]);

  const commitHistoryEntries = useCallback((next: readonly MatchHistoryEntry[]) => {
    setHistoryEntries(next);
    void persistMatchHistory(next);
  }, []);

  const commitKronosState = useCallback((next: KronosExtinctionState) => {
    setKronosState((prev) => {
      if (prev) {
        setKronosUndo((u) => [...u.slice(-29), prev]);
      }
      return next;
    });
    setKronosRedo([]);
    void persistKronosSession(next);
  }, []);

  const openKronosSession = () => {
    if (!kronosState) {
      const fresh = startNewKronosSession('easy', false, 1);
      setKronosState(fresh);
      setKronosUndo([]);
      setKronosRedo([]);
      void persistKronosSession(fresh);
    }
    setScreen('kronos');
  };

  const handleFreshKronos = (
    difficulty: KronosDifficulty,
    harderAnger: boolean,
    playerCount: 1 | 2 | 3,
  ) => {
    const fresh = startNewKronosSession(difficulty, harderAnger, playerCount);
    setKronosState(fresh);
    setKronosUndo([]);
    setKronosRedo([]);
    void persistKronosSession(fresh);
  };

  const handleKronosUndo = () => {
    if (kronosUndo.length === 0 || !kronosState) return;
    const prev = kronosUndo[kronosUndo.length - 1];
    if (!prev) return;
    setKronosUndo((u) => u.slice(0, -1));
    setKronosRedo((r) => [...r, kronosState]);
    setKronosState(prev);
    void persistKronosSession(prev);
  };

  const handleKronosRedo = () => {
    if (kronosRedo.length === 0 || !kronosState) return;
    const next = kronosRedo[kronosRedo.length - 1];
    if (!next) return;
    setKronosRedo((r) => r.slice(0, -1));
    setKronosUndo((u) => [...u, kronosState]);
    setKronosState(next);
    void persistKronosSession(next);
  };

  const commitAgonState = useCallback((next: AgonState) => {
    setAgonState((prev) => {
      if (prev) {
        setAgonUndo((u) => [...u.slice(-29), prev]);
      }
      return next;
    });
    setAgonRedo([]);
    void persistAgonSession(next);
  }, []);

  const openAgonSession = () => {
    if (!agonState) {
      const fresh = startNewAgonSession({ difficulty: 'estrategos', ruleset: 'official' });
      setAgonState(fresh);
      setAgonUndo([]);
      setAgonRedo([]);
      void persistAgonSession(fresh);
    }
    setScreen('agon');
  };

  const handleFreshAgon = (
    difficulty: AgonDifficulty,
    ruleset: RulesetId,
    archons: readonly AgonArchonSetupChoice[],
    useAtlantisMap: boolean,
    useTroyMap: boolean,
  ) => {
    const fresh = startNewAgonSession({
      difficulty,
      ruleset,
      useAtlantisMap,
      useTroyMap,
      archons,
    });
    setAgonState(fresh);
    setAgonUndo([]);
    setAgonRedo([]);
    void persistAgonSession(fresh);
  };

  const handleAgonUndo = () => {
    if (agonUndo.length === 0 || !agonState) return;
    const prev = agonUndo[agonUndo.length - 1];
    if (!prev) return;
    setAgonUndo((u) => u.slice(0, -1));
    setAgonRedo((r) => [...r, agonState]);
    setAgonState(prev);
    void persistAgonSession(prev);
  };

  const handleAgonRedo = () => {
    if (agonRedo.length === 0 || !agonState) return;
    const next = agonRedo[agonRedo.length - 1];
    if (!next) return;
    setAgonRedo((r) => r.slice(0, -1));
    setAgonUndo((u) => [...u, agonState]);
    setAgonState(next);
    void persistAgonSession(next);
  };

  const commitAgonCampaign = useCallback((next: AgonCampaignState) => {
    setAgonCampaign(next);
    void persistAgonCampaign(next);
  }, []);

  const handleLaunchCampaignAct = (campaign: AgonCampaignState) => {
    const { nextCampaign, matchState: actMatch } = launchAgonMatchForCurrentAct(campaign);
    setAgonCampaign(nextCampaign);
    setAgonState(actMatch);
    setAgonUndo([]);
    setAgonRedo([]);
    void persistAgonCampaign(nextCampaign);
    void persistAgonSession(actMatch);
  };

  const commitPersianState = useCallback((next: PersianCampaignState) => {
    setPersianState((prev) => {
      if (prev) {
        setPersianUndo((u) => [...u.slice(-29), prev]);
      }
      return next;
    });
    setPersianRedo([]);
    void persistPersianCampaign(next);
  }, []);

  const openPersianCampaign = () => {
    if (!persianState) {
      const fresh = startNewPersianCampaign();
      setPersianState(fresh);
      setPersianUndo([]);
      setPersianRedo([]);
      void persistPersianCampaign(fresh);
    }
    setScreen('persian');
  };

  const resetPersianCampaign = () => {
    const fresh = startNewPersianCampaign();
    setPersianState(fresh);
    setPersianUndo([]);
    setPersianRedo([]);
    void persistPersianCampaign(fresh);
  };

  const handlePersianUndo = () => {
    if (persianUndo.length === 0 || !persianState) return;
    const prev = persianUndo[persianUndo.length - 1];
    if (!prev) return;
    setPersianUndo((u) => u.slice(0, -1));
    setPersianRedo((r) => [...r, persianState]);
    setPersianState(prev);
    void persistPersianCampaign(prev);
  };

  const handlePersianRedo = () => {
    if (persianRedo.length === 0 || !persianState) return;
    const next = persianRedo[persianRedo.length - 1];
    if (!next) return;
    setPersianRedo((r) => r.slice(0, -1));
    setPersianUndo((u) => [...u, persianState]);
    setPersianState(next);
    void persistPersianCampaign(next);
  };

  const commitMatchState = useCallback((next: CompetitiveMatchState) => {
    setMatchState((prev) => {
      if (prev) {
        setUndoStack((u) => [...u.slice(-29), prev]);
      }
      return next;
    });
    setRedoStack([]);
    void persistCompetitiveMatch(next);
  }, []);

  const handleStartMatch = (config: CompetitiveSetupConfig) => {
    const fresh = startCompetitiveMatch(config);
    setUndoStack([]);
    setRedoStack([]);
    setMatchState(fresh);
    void persistCompetitiveMatch(fresh);
    setScreen('match');
  };

  const handleUndo = () => {
    if (undoStack.length === 0 || !matchState) return;
    const previous = undoStack[undoStack.length - 1];
    if (!previous) return;
    setUndoStack((u) => u.slice(0, -1));
    setRedoStack((r) => [...r, matchState]);
    setMatchState(previous);
    void persistCompetitiveMatch(previous);
  };

  const handleRedo = () => {
    if (redoStack.length === 0 || !matchState) return;
    const next = redoStack[redoStack.length - 1];
    if (!next) return;
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((u) => [...u, matchState]);
    setMatchState(next);
    void persistCompetitiveMatch(next);
  };

  const handleToggleWakeLock = async () => {
    const next = !wakeLockOn;
    const result = await setWakeLockEnabled(next);
    setWakeLockOn(result);
  };

  const handleInstallApp = async () => {
    await requestAppInstall();
    setPwaStatus(getInitialPwaStatus());
  };

  return (
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-3 pb-12 pt-4 sm:px-6">
      {/* Cabeçalho Cinematográfico com Arte Temática de Lords of Hellas */}
      <header className="relative mb-5 overflow-hidden rounded-2xl border border-[#D4A14A]/55 shadow-2xl">
        <img
          src="./art/hellas-hero-banner.webp"
          alt="Monumentos de bronze sobre o Mar Egeu — Lords of Hellas"
          className={`w-full object-cover object-center transition-all duration-300 ${
            screen === 'hub' ? 'h-48 sm:h-60' : 'h-28 sm:h-32'
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0f0b09] via-[#120d0a]/65 to-[#0f0b09]/35" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0f0b09]/90 via-transparent to-[#0f0b09]/70" />

        {/* Barra superior de status PWA + Wake Lock */}
        <div className="absolute right-3 top-3 flex flex-wrap items-center justify-end gap-1.5">
          {pwaStatus.canInstallPrompt && !pwaStatus.isStandalone && (
            <button
              type="button"
              onClick={handleInstallApp}
              className="hellas-btn-gold inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold"
            >
              <Download className="h-3.5 w-3.5" />
              Instalar App
            </button>
          )}

          {pwaStatus.isStandalone && (
            <span className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/40 bg-black/60 px-2.5 py-1.5 text-[11px] font-semibold text-cyan-200 backdrop-blur">
              <Smartphone className="h-3.5 w-3.5" />
              App
            </span>
          )}

          <span
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold backdrop-blur ${
              pwaStatus.isOnline
                ? 'border-emerald-400/45 bg-black/60 text-emerald-300'
                : 'border-amber-400/60 bg-amber-950/80 text-amber-200'
            }`}
          >
            {pwaStatus.isOnline ? (
              <>
                <Wifi className="h-3.5 w-3.5" />
                Offline Pronto
              </>
            ) : (
              <>
                <WifiOff className="h-3.5 w-3.5" />
                Offline
              </>
            )}
          </span>

          {wakeLockAvailable && (
            <button
              type="button"
              onClick={handleToggleWakeLock}
              className={`inline-flex min-h-[36px] items-center gap-1 rounded-lg border px-2.5 text-[11px] font-semibold backdrop-blur transition ${
                wakeLockOn
                  ? 'border-[#F0CC7B] bg-[#D4A14A]/35 text-[#F0CC7B]'
                  : 'border-stone-600/70 bg-black/60 text-stone-200'
              }`}
            >
              {wakeLockOn ? <Sun className="h-3.5 w-3.5" /> : <SunDim className="h-3.5 w-3.5" />}
              {wakeLockOn ? 'Acesa' : 'Wake'}
            </button>
          )}
        </div>

        {/* Título principal sobre a arte */}
        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
          <p className="font-hud text-[11px] font-bold uppercase tracking-[0.26em] text-cyan-300">
            Companion Oficial de Mesa · Cyber-Mitologia Helênica
          </p>
          <h1 className="font-display text-4xl font-bold uppercase tracking-wider text-[#F0CC7B] drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] sm:text-5xl">
            LORDS OF HELLAS
          </h1>
          {screen === 'hub' && (
            <p className="mt-1 max-w-2xl text-xs text-stone-200 sm:text-sm">
              Mapa interativo de 26 Regiões, Assistente de Caçada com fichas reais de ferimentos e
              recompensas, Batalha com Leonidas, Monumentos, Multi FAQ e Teaching Mode — 100%
              offline.
            </p>
          )}
        </div>

        <div className="hellas-meander absolute inset-x-0 bottom-0" />
      </header>

      {pwaStatus.isIosSafari && !pwaStatus.isStandalone && (
        <div className="mb-4 rounded-xl border border-cyan-400/40 bg-cyan-950/40 px-3.5 py-2.5 text-xs text-cyan-100">
          <strong>Instalar no iOS (Safari):</strong> toque em <em>Compartilhar</em> →{' '}
          <em>Adicionar à Tela de Início</em> para abrir em tela cheia e jogar offline.
        </div>
      )}

      <main className="flex-1">
        <Suspense
          fallback={
            <div className="hellas-panel flex min-h-[220px] items-center justify-center rounded-2xl border border-[#D4A14A]/40 p-6 text-center">
              <div>
                <p className="font-display text-2xl font-bold uppercase text-[#F0CC7B]">
                  Carregando Módulo de Hellas...
                </p>
                <p className="mt-1 text-xs text-stone-400">
                  Cache offline ativo · Code-Splitting PWA
                </p>
              </div>
            </div>
          }
        >
        {screen === 'hub' && (
          <div className="space-y-6">
            {/* Ações Rápidas em Destaque */}
            <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <button
                type="button"
                onClick={() => setScreen('setup')}
                className="group relative overflow-hidden rounded-2xl border border-[#F0CC7B]/70 bg-gradient-to-br from-[#3a2510] via-[#24170c] to-[#140d09] p-4 text-left shadow-xl transition hover:-translate-y-0.5 hover:border-[#F0CC7B]"
              >
                <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#F0CC7B] to-[#B67E26] text-[#140e09] shadow-md">
                  <LohHelmIcon className="h-6 w-6" />
                </div>
                <p className="font-display text-xl font-bold uppercase text-[#F0CC7B]">
                  Nova Partida
                </p>
                <p className="mt-0.5 text-xs text-stone-300">
                  Setup 2–6p, Atlantis/Troy, Mapa Real &amp; Módulos
                </p>
              </button>

              {matchState ? (
                <button
                  type="button"
                  onClick={() => setScreen('match')}
                  className="group relative overflow-hidden rounded-2xl border border-cyan-400/65 bg-gradient-to-br from-cyan-950/90 via-[#102430] to-[#0d141a] p-4 text-left shadow-xl transition hover:-translate-y-0.5 hover:border-cyan-300"
                >
                  <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/20 text-cyan-300 ring-1 ring-cyan-400/50">
                    <RotateCcw className="h-5 w-5" />
                  </div>
                  <p className="font-display text-xl font-bold uppercase text-cyan-200">
                    Continuar Mesa
                  </p>
                  <p className="mt-0.5 text-xs text-stone-300">
                    Rodada {matchState.roundNumber} · {matchState.playerCount}P (Salvo Offline)
                  </p>
                </button>
              ) : (
                <div className="rounded-2xl border border-stone-800 bg-[#17120f]/75 p-4 text-left text-stone-500">
                  <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-stone-900 text-stone-600">
                    <LohMonumentIcon className="h-5 w-5" />
                  </div>
                  <p className="font-display text-xl font-bold uppercase text-stone-400">
                    Sem Save Ativo
                  </p>
                  <p className="mt-0.5 text-xs">Autosave automático em IndexedDB</p>
                </div>
              )}

              <button
                type="button"
                onClick={() => setScreen('arena')}
                className="group relative overflow-hidden rounded-2xl border border-red-500/60 bg-gradient-to-br from-red-950/90 via-[#2a1010] to-[#160b0b] p-4 text-left shadow-xl transition hover:-translate-y-0.5 hover:border-red-400"
              >
                <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/25 text-red-300 ring-1 ring-red-400/50">
                  <LohMonsterIcon className="h-6 w-6" />
                </div>
                <p className="font-display text-xl font-bold uppercase text-red-200">
                  Caçada &amp; Batalha
                </p>
                <p className="mt-0.5 text-xs text-stone-300">
                  Ferimentos, recompensas, Leonidas &amp; Monster Die
                </p>
              </button>

              <button
                type="button"
                onClick={() => setScreen('compendium')}
                className="group relative overflow-hidden rounded-2xl border border-emerald-500/55 bg-gradient-to-br from-emerald-950/85 via-[#0f261e] to-[#0c1411] p-4 text-left shadow-xl transition hover:-translate-y-0.5 hover:border-emerald-400"
              >
                <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/50">
                  <BookOpen className="h-5 w-5" />
                </div>
                <p className="font-display text-xl font-bold uppercase text-emerald-200">
                  Compêndio &amp; FAQ
                </p>
                <p className="mt-0.5 text-xs text-stone-300">
                  Heróis, Monstros, Blessings, Artifacts, Quests &amp; Teaching
                </p>
              </button>
            </section>

            {/* Barra Rápida: Hall of Fame & Backup Unificado */}
            <button
              type="button"
              onClick={() => setScreen('hall-of-fame')}
              className="hellas-panel flex w-full flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F0CC7B]/45 bg-gradient-to-r from-amber-950/35 via-[#16120e] to-cyan-950/30 px-4 py-3 text-left transition hover:border-[#F0CC7B]"
            >
              <div className="flex items-center gap-3">
                <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-[#F0CC7B] ring-1 ring-[#F0CC7B]/50">
                  <Trophy className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-display text-xl font-bold uppercase text-[#F0CC7B]">
                    Hall of Fame &amp; Backup Geral Offline
                  </p>
                  <p className="text-xs text-stone-300">
                    {historyEntries.length} partida(s) registrada(s) · Estatísticas por Herói e Modo
                    · Exportar/Restaurar todos os saves em 1 JSON
                  </p>
                </div>
              </div>
              <span className="rounded-lg border border-cyan-400/50 bg-cyan-950/40 px-3 py-1.5 font-hud text-xs font-bold uppercase text-cyan-200">
                Abrir →
              </span>
            </button>

            {/* Catálogo dos 6 Modos do Ecossistema (Todos Ativos!) */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold uppercase tracking-wider text-[#F0CC7B]">
                  Modos de Jogo &amp; Expansões
                </h2>
                <span className="font-hud text-xs uppercase tracking-widest text-emerald-300">
                  {vm.modes.length} Módulos 100% Ativos
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {vm.modes.map((mode) => {
                  const theme = MODE_CARD_THEMES[mode.accent];
                  const cardArt =
                    mode.id === 'competitive'
                      ? './game-art/official/troy-banner.webp'
                      : mode.id === 'competitive-up32'
                        ? './game-art/official/up32-banner.webp'
                        : mode.id === 'persian-invasion'
                          ? './game-art/official/persian-banner.webp'
                          : mode.id === 'kronos-extinction'
                            ? './game-art/official/kronos-banner.webp'
                            : mode.id === 'agon-archons'
                              ? './game-art/official/core-hunt-banner.webp'
                              : './art/hellas-hero-banner.webp';

                  const handleModeClick = () => {
                    if (mode.id === 'competitive') {
                      setSetupInitialRuleset('official');
                      setScreen('setup');
                    } else if (mode.id === 'competitive-up32') {
                      setScreen('up32');
                    } else if (mode.id === 'persian-invasion') {
                      openPersianCampaign();
                    } else if (mode.id === 'kronos-extinction') {
                      openKronosSession();
                    } else if (mode.id === 'steelheart-automa') {
                      setScreen('automa');
                    } else if (mode.id === 'agon-archons') {
                      openAgonSession();
                    }
                  };

                  return (
                    <article
                      key={mode.id}
                      onClick={handleModeClick}
                      className={`hellas-panel relative cursor-pointer overflow-hidden rounded-2xl border transition hover:-translate-y-0.5 ${theme.border}`}
                    >
                      <div className="relative h-24 w-full overflow-hidden">
                        <img
                          src={cardArt}
                          alt={mode.name}
                          className="h-full w-full object-cover object-center"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#12151a] via-[#12151a]/45 to-transparent" />
                      </div>
                      <div className="p-4">
                        <div className="mb-1.5 flex items-center justify-between gap-2">
                          <span className="font-hud text-xs font-bold uppercase tracking-widest text-stone-300">
                            {mode.phase}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${theme.badge}`}
                          >
                            Disponível Agora
                          </span>
                        </div>
                        <h3 className="font-display text-2xl font-bold uppercase text-[#FAF2E1]">
                          {mode.name}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-stone-300">
                          {mode.subtitle}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {screen === 'setup' && (
          <SetupWizard
            heroes={vm.heroes}
            monsters={catalogs.monsters}
            initialRuleset={setupInitialRuleset}
            onOpenUp32Diff={() => setScreen('up32')}
            onStartMatch={handleStartMatch}
            onCancel={() => setScreen('hub')}
          />
        )}

        {screen === 'up32' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setScreen('hub')}
                className="hellas-panel inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold text-stone-200 hover:border-[#F0CC7B]"
              >
                <ArrowLeft className="h-4 w-4" />
                Voltar ao Hub
              </button>
              <span className="font-hud text-xs font-bold uppercase tracking-widest text-cyan-300">
                Fase 2 — Unofficial Patch 3.2
              </span>
            </div>
            <Up32DiffPanel
              onStartUp32Match={() => {
                setSetupInitialRuleset('up-3.2');
                setScreen('setup');
              }}
            />
          </div>
        )}

        {screen === 'persian' && persianState && (
          <PersianCampaignScreen
            state={persianState}
            canUndo={persianUndo.length > 0}
            canRedo={persianRedo.length > 0}
            onCommitState={commitPersianState}
            onResetCampaign={resetPersianCampaign}
            onUndo={handlePersianUndo}
            onRedo={handlePersianRedo}
            onExitToHub={() => setScreen('hub')}
          />
        )}

        {screen === 'kronos' && kronosState && (
          <KronosExtinctionScreen
            state={kronosState}
            canUndo={kronosUndo.length > 0}
            canRedo={kronosRedo.length > 0}
            onCommitState={commitKronosState}
            onStartFresh={handleFreshKronos}
            onUndo={handleKronosUndo}
            onRedo={handleKronosRedo}
            onExitToHub={() => setScreen('hub')}
          />
        )}

        {screen === 'automa' && (
          <Automa11Screen
            state={automaState}
            onCommitState={setAutomaState}
            onExitToHub={() => setScreen('hub')}
          />
        )}

        {screen === 'agon' && agonState && (
          <AgonArchonsScreen
            state={agonState}
            campaign={agonCampaign}
            canUndo={agonUndo.length > 0}
            canRedo={agonRedo.length > 0}
            onCommitState={commitAgonState}
            onCommitCampaign={commitAgonCampaign}
            onLaunchCampaignAct={handleLaunchCampaignAct}
            onStartFresh={handleFreshAgon}
            onUndo={handleAgonUndo}
            onRedo={handleAgonRedo}
            onExitToHub={() => setScreen('hub')}
          />
        )}

        {screen === 'match' && matchState && (
          <CompetitiveTable
            state={matchState}
            canUndo={undoStack.length > 0}
            canRedo={redoStack.length > 0}
            onCommitState={commitMatchState}
            onUndo={handleUndo}
            onRedo={handleRedo}
            onExitToHub={() => setScreen('hub')}
          />
        )}

        {screen === 'arena' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setScreen('hub')}
                className="hellas-panel inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold text-stone-200 hover:border-[#F0CC7B]"
              >
                <ArrowLeft className="h-4 w-4" />
                Voltar ao Hub
              </button>
              <span className="font-hud text-xs font-bold uppercase tracking-widest text-amber-300">
                Acesso Rápido — Mesa Física
              </span>
            </div>
            <BattleHuntPanel
              heroes={catalogs.heroes}
              monsters={catalogs.monsters}
              combatCards={catalogs.combatCards}
            />
          </div>
        )}

        {screen === 'compendium' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[#F0CC7B] sm:text-xl">
                Compêndio Offline, Multi FAQ &amp; Teaching Mode
              </h2>
              <button
                type="button"
                onClick={() => setScreen('hub')}
                className="hellas-panel inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold text-stone-200 hover:border-[#F0CC7B]"
              >
                <ArrowLeft className="h-4 w-4" />
                Voltar
              </button>
            </div>
            <CompendiumPanel />
          </div>
        )}

        {screen === 'hall-of-fame' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold uppercase text-[#F0CC7B] sm:text-2xl">
                Hall of Fame &amp; Backup Geral Offline
              </h2>
              <button
                type="button"
                onClick={() => setScreen('hub')}
                className="hellas-panel inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold text-stone-200 hover:border-[#F0CC7B]"
              >
                <ArrowLeft className="h-4 w-4" />
                Voltar
              </button>
            </div>
            <HallOfFamePanel
              entries={historyEntries}
              heroes={vm.heroes}
              onCommitEntries={commitHistoryEntries}
              onBackupRestored={reloadAllPersistedSessions}
            />
          </div>
        )}
        </Suspense>
      </main>

      <footer className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-[#D4A14A]/20 pt-4 text-xs text-stone-400">
        <span className="inline-flex items-center gap-1.5">
          <LohBattleIcon className="h-4 w-4 text-[#D4A14A]" />
          Lords of Hellas Companion · Arquitetura Diplomática
        </span>
        <span className="inline-flex items-center gap-1.5">
          <LohQuestIcon className="h-4 w-4 text-cyan-400" />
          PWA Offline-First · Android · iOS · Desktop
        </span>
      </footer>
    </div>
  );
}
