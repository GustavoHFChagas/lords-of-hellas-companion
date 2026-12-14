import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Shield,
  Swords,
  Compass,
  Sun,
  SunDim,
  Layers,
  WifiOff,
  Wifi,
  Download,
  Smartphone,
  Play,
  BookOpen,
  RotateCcw,
} from 'lucide-react';
import type { CompetitiveMatchState, CompetitiveSetupConfig } from '../../models/competitive';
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
  startCompetitiveMatch,
} from '../../controllers/competitiveController';
import type { ModeCatalogEntry } from '../../adapters/hubViewModel';
import { SetupWizard } from './components/SetupWizard';
import { CompetitiveTable } from './components/CompetitiveTable';
import { CompendiumPanel } from './components/CompendiumPanel';

type Screen = 'hub' | 'setup' | 'match' | 'compendium';

const ACCENT_STYLES: Record<ModeCatalogEntry['accent'], string> = {
  bronze: 'border-[#C89B54]/40 hover:border-[#E6C27A]/80 text-[#E6C27A]',
  cyan: 'border-cyan-400/40 hover:border-cyan-300/80 text-cyan-300',
  emerald: 'border-emerald-400/40 hover:border-emerald-300/80 text-emerald-300',
  crimson: 'border-rose-400/40 hover:border-rose-300/80 text-rose-300',
  amber: 'border-amber-400/40 hover:border-amber-300/80 text-amber-300',
};

export function App() {
  const vm = useMemo(() => loadHubViewModel(), []);
  const wakeLockAvailable = useMemo(() => getWakeLockCapability(), []);

  const [screen, setScreen] = useState<Screen>('hub');
  const [wakeLockOn, setWakeLockOn] = useState(false);
  const [pwaStatus, setPwaStatus] = useState<PwaRuntimeStatus>(() => getInitialPwaStatus());

  const [matchState, setMatchState] = useState<CompetitiveMatchState | null>(null);
  const [undoStack, setUndoStack] = useState<CompetitiveMatchState[]>([]);
  const [redoStack, setRedoStack] = useState<CompetitiveMatchState[]>([]);

  useEffect(() => watchPwaStatus(setPwaStatus), []);

  useEffect(() => {
    void loadSavedCompetitiveMatch().then((saved) => {
      if (saved) {
        setMatchState(saved);
      }
    });
  }, []);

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
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-4 pb-12 pt-5 sm:px-6">
      <header className="mb-5 rounded-2xl border border-[#C89B54]/30 bg-[#151922]/90 p-4 shadow-2xl backdrop-blur">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="mb-1 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-cyan-300">
              <Shield className="h-3.5 w-3.5 text-[#C89B54]" />
              <span>PWA Offline-First · Fase 1 Competitivo</span>
            </div>
            <h1 className="font-display text-xl font-bold tracking-wide text-[#E6C27A] sm:text-2xl">
              Lords of Hellas — Companion
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {pwaStatus.canInstallPrompt && !pwaStatus.isStandalone && (
              <button
                type="button"
                onClick={handleInstallApp}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E6C27A] bg-[#C89B54] px-3 py-1.5 text-xs font-bold text-[#0C0E13]"
              >
                <Download className="h-3.5 w-3.5" />
                Instalar
              </button>
            )}

            {pwaStatus.isStandalone && (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-1.5 text-xs font-medium text-cyan-200">
                <Smartphone className="h-3.5 w-3.5" />
                App
              </span>
            )}

            <span
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                pwaStatus.isOnline
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-amber-500/40 bg-amber-500/15 text-amber-200'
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
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                  wakeLockOn
                    ? 'border-[#E6C27A] bg-[#C89B54]/20 text-[#E6C27A]'
                    : 'border-slate-700 bg-slate-900/70 text-slate-300'
                }`}
              >
                {wakeLockOn ? <Sun className="h-3.5 w-3.5" /> : <SunDim className="h-3.5 w-3.5" />}
                {wakeLockOn ? 'Acesa' : 'Wake'}
              </button>
            )}
          </div>
        </div>

        {pwaStatus.isIosSafari && !pwaStatus.isStandalone && (
          <div className="mt-3 rounded-xl border border-cyan-400/30 bg-cyan-950/30 px-3 py-2 text-xs text-cyan-200">
            <strong>iOS Safari:</strong> Compartilhar → <em>Adicionar à Tela de Início</em> para
            tela cheia e uso offline.
          </div>
        )}
      </header>

      <main className="flex-1">
        {screen === 'hub' && (
          <div className="space-y-5">
            {/* Ações rápidas da Fase 1 */}
            <section className="grid gap-3 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => setScreen('setup')}
                className="flex min-h-[76px] items-center gap-3 rounded-2xl border border-[#E6C27A]/70 bg-[#C89B54]/15 p-4 text-left transition hover:bg-[#C89B54]/25"
              >
                <Play className="h-7 w-7 shrink-0 text-[#E6C27A]" />
                <div>
                  <p className="font-display text-sm font-bold text-[#E6C27A]">
                    Nova Partida Competitiva
                  </p>
                  <p className="text-xs text-slate-300">Setup 2–6p, Mapa SVG, Combate &amp; Aid</p>
                </div>
              </button>

              {matchState ? (
                <button
                  type="button"
                  onClick={() => setScreen('match')}
                  className="flex min-h-[76px] items-center gap-3 rounded-2xl border border-cyan-400/60 bg-cyan-500/15 p-4 text-left transition hover:bg-cyan-500/25"
                >
                  <RotateCcw className="h-7 w-7 shrink-0 text-cyan-300" />
                  <div>
                    <p className="font-display text-sm font-bold text-cyan-200">
                      Continuar Partida Salva
                    </p>
                    <p className="text-xs text-slate-300">
                      Rodada {matchState.roundNumber} · {matchState.playerCount} jogadores (Offline)
                    </p>
                  </div>
                </button>
              ) : (
                <div className="flex min-h-[76px] items-center gap-3 rounded-2xl border border-slate-800 bg-[#151922]/60 p-4 text-left text-slate-500">
                  <Layers className="h-6 w-6 shrink-0" />
                  <div>
                    <p className="font-display text-sm font-bold">Nenhuma partida ativa</p>
                    <p className="text-xs">Autosave automático em IndexedDB</p>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => setScreen('compendium')}
                className="flex min-h-[76px] items-center gap-3 rounded-2xl border border-emerald-400/40 bg-emerald-500/10 p-4 text-left transition hover:bg-emerald-500/20"
              >
                <BookOpen className="h-7 w-7 shrink-0 text-emerald-300" />
                <div>
                  <p className="font-display text-sm font-bold text-emerald-200">
                    Compêndio, FAQ &amp; Teaching
                  </p>
                  <p className="text-xs text-slate-300">
                    9 Heróis, 15 Monstros, 8 Monumentos, 17 Cartas
                  </p>
                </div>
              </button>
            </section>

            {/* Catálogo dos 5 Modos */}
            <section className="grid gap-4 sm:grid-cols-2">
              {vm.modes.map((mode) => {
                const isCompetitive = mode.id === 'competitive';
                return (
                  <article
                    key={mode.id}
                    onClick={isCompetitive ? () => setScreen('setup') : undefined}
                    className={`rounded-2xl border bg-[#151922]/85 p-5 shadow-lg transition ${ACCENT_STYLES[mode.accent]} ${
                      isCompetitive ? 'cursor-pointer' : 'opacity-85'
                    }`}
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="font-hud text-xs font-bold uppercase tracking-widest opacity-90">
                        {mode.phase}
                      </span>
                      <span className="rounded-full border border-current/40 bg-black/30 px-2.5 py-0.5 text-xs font-semibold">
                        {isCompetitive ? 'Disponível' : mode.badge}
                      </span>
                    </div>
                    <h2 className="font-display text-lg font-bold text-[#F5EFE0]">{mode.name}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">{mode.subtitle}</p>
                  </article>
                );
              })}
            </section>
          </div>
        )}

        {screen === 'setup' && (
          <SetupWizard
            heroes={vm.heroes}
            onStartMatch={handleStartMatch}
            onCancel={() => setScreen('hub')}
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

        {screen === 'compendium' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#E6C27A]">
                Compêndio Offline, Multi FAQ &amp; Teaching Mode
              </h2>
              <button
                type="button"
                onClick={() => setScreen('hub')}
                className="min-h-[40px] rounded-xl border border-slate-700 bg-slate-900 px-3.5 text-xs font-semibold text-slate-300 hover:text-white"
              >
                Voltar ao Hub
              </button>
            </div>
            <CompendiumPanel />
          </div>
        )}
      </main>

      <footer className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-4 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <Swords className="h-3.5 w-3.5 text-[#C89B54]" />
          Lords of Hellas Companion · Arquitetura Diplomática (6 camadas)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Compass className="h-3.5 w-3.5 text-cyan-400" />
          Offline PWA · Android · iOS · Desktop
        </span>
      </footer>
    </div>
  );
}
