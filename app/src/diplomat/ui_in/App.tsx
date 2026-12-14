import { useEffect, useMemo, useState } from 'react';
import {
  Shield,
  Swords,
  Compass,
  Sun,
  SunDim,
  Layers,
  Map as MapIcon,
  Users,
  WifiOff,
  Wifi,
  Download,
  Smartphone,
} from 'lucide-react';
import {
  getInitialPwaStatus,
  getWakeLockCapability,
  loadHubViewModel,
  requestAppInstall,
  setWakeLockEnabled,
  watchPwaStatus,
  type PwaRuntimeStatus,
} from '../../controllers/appController';
import type { ModeCatalogEntry } from '../../adapters/hubViewModel';

type ActiveTab = 'modes' | 'heroes' | 'regions';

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
  const [activeTab, setActiveTab] = useState<ActiveTab>('modes');
  const [wakeLockOn, setWakeLockOn] = useState(false);
  const [pwaStatus, setPwaStatus] = useState<PwaRuntimeStatus>(() => getInitialPwaStatus());

  useEffect(() => watchPwaStatus(setPwaStatus), []);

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
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-4 pb-12 pt-6 sm:px-6">
      <header className="mb-6 rounded-2xl border border-[#C89B54]/30 bg-[#151922]/90 p-5 shadow-2xl backdrop-blur">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
              <Shield className="h-4 w-4 text-[#C89B54]" />
              <span>PWA Offline-First · Android · iOS · Desktop</span>
            </div>
            <h1 className="font-display text-2xl font-bold tracking-wide text-[#E6C27A] sm:text-3xl">
              Lords of Hellas — Companion
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-slate-300">
              Assistente de mesa para Linux, Android e iOS construído em Arquitetura Diplomática:
              Competitivo, Unofficial Patch 3.2, Campanha Solo Oficial, Kronos A.I. Extinction,
              Automa 1.1 e AGÔN.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {pwaStatus.canInstallPrompt && !pwaStatus.isStandalone && (
              <button
                type="button"
                onClick={handleInstallApp}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#E6C27A] bg-[#C89B54] px-3.5 py-2 text-xs font-bold text-[#0C0E13] shadow-lg transition hover:bg-[#E6C27A]"
              >
                <Download className="h-4 w-4" />
                Instalar App
              </button>
            )}

            {pwaStatus.isStandalone && (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-3 py-2 text-xs font-medium text-cyan-200">
                <Smartphone className="h-3.5 w-3.5" />
                Modo App
              </span>
            )}

            <span
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium ${
                pwaStatus.isOnline
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-amber-500/40 bg-amber-500/15 text-amber-200'
              }`}
            >
              {pwaStatus.isOnline ? (
                <>
                  <Wifi className="h-3.5 w-3.5" />
                  Cache Offline Pronto
                </>
              ) : (
                <>
                  <WifiOff className="h-3.5 w-3.5" />
                  Offline Ativo
                </>
              )}
            </span>

            {wakeLockAvailable && (
              <button
                type="button"
                onClick={handleToggleWakeLock}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                  wakeLockOn
                    ? 'border-[#E6C27A] bg-[#C89B54]/20 text-[#E6C27A]'
                    : 'border-slate-700 bg-slate-900/70 text-slate-300 hover:border-[#C89B54]/50'
                }`}
              >
                {wakeLockOn ? <Sun className="h-4 w-4" /> : <SunDim className="h-4 w-4" />}
                {wakeLockOn ? 'Tela Acesa' : 'Wake Lock'}
              </button>
            )}
          </div>
        </div>

        {pwaStatus.isIosSafari && !pwaStatus.isStandalone && (
          <div className="mt-4 rounded-xl border border-cyan-400/30 bg-cyan-950/30 px-3.5 py-2.5 text-xs text-cyan-200">
            <strong>Instalar no iOS (Safari):</strong> toque no botão <em>Compartilhar</em> e
            selecione <em>Adicionar à Tela de Início</em> para abrir em tela cheia e jogar offline.
          </div>
        )}

        <nav className="mt-5 flex flex-wrap gap-2 border-t border-slate-800 pt-4">
          <button
            type="button"
            onClick={() => setActiveTab('modes')}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === 'modes'
                ? 'bg-[#C89B54] text-[#0C0E13]'
                : 'bg-slate-900/80 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Layers className="h-4 w-4" />
            Modos ({vm.modes.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('heroes')}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === 'heroes'
                ? 'bg-[#C89B54] text-[#0C0E13]'
                : 'bg-slate-900/80 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Users className="h-4 w-4" />
            Heróis ({vm.heroes.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('regions')}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === 'regions'
                ? 'bg-[#C89B54] text-[#0C0E13]'
                : 'bg-slate-900/80 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <MapIcon className="h-4 w-4" />
            Grafo de Hellas ({vm.totalRegions} Regiões)
          </button>
        </nav>
      </header>

      <main className="flex-1">
        {activeTab === 'modes' && (
          <section className="grid gap-4 sm:grid-cols-2">
            {vm.modes.map((mode) => (
              <article
                key={mode.id}
                className={`rounded-2xl border bg-[#151922]/85 p-5 shadow-lg transition ${ACCENT_STYLES[mode.accent]}`}
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="font-hud text-xs font-bold uppercase tracking-widest opacity-90">
                    {mode.phase}
                  </span>
                  <span className="rounded-full border border-current/40 bg-black/30 px-2.5 py-0.5 text-xs font-semibold">
                    {mode.badge}
                  </span>
                </div>
                <h2 className="font-display text-lg font-bold text-[#F5EFE0]">{mode.name}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{mode.subtitle}</p>
              </article>
            ))}
          </section>
        )}

        {activeTab === 'heroes' && (
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {vm.heroes.map((hero) => (
              <article
                key={hero.id}
                className={`rounded-2xl border p-4 ${
                  hero.id === 'leonidas'
                    ? 'border-[#E6C27A]/70 bg-[#1B1F2A]'
                    : 'border-slate-800 bg-[#151922]/85'
                }`}
              >
                <div className="mb-2 flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold text-[#E6C27A]">{hero.name}</h2>
                  <span className="rounded bg-slate-800 px-2 py-0.5 font-hud text-xs uppercase text-cyan-300">
                    {hero.source}
                  </span>
                </div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#C89B54]">
                  Special Ability
                </p>
                <p className="mt-1 text-sm text-slate-200">{hero.specialAbility}</p>
                <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Starting Bonus
                </p>
                <p className="mt-0.5 text-xs text-slate-300">{hero.startingBonus}</p>
                {hero.errataNote && (
                  <p className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-2 text-xs text-amber-200">
                    <strong>Errata:</strong> {hero.errataNote}
                  </p>
                )}
              </article>
            ))}
          </section>
        )}

        {activeTab === 'regions' && (
          <section className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-800 bg-[#151922] p-4 text-center">
                <p className="font-hud text-2xl font-bold text-[#E6C27A]">{vm.baseRegions}</p>
                <p className="text-xs text-slate-400">Regiões Base (5 Lands)</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#151922] p-4 text-center">
                <p className="font-hud text-2xl font-bold text-cyan-300">
                  {vm.regionsByModule.atlantis.length}
                </p>
                <p className="text-xs text-slate-400">Atlantis (Dark Ages 5p)</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#151922] p-4 text-center">
                <p className="font-hud text-2xl font-bold text-rose-300">
                  {vm.regionsByModule.troad.length}
                </p>
                <p className="text-xs text-slate-400">Troad / City of Steel (6p)</p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                ...vm.regionsByModule.base,
                ...vm.regionsByModule.atlantis,
                ...vm.regionsByModule.troad,
              ].map((region) => (
                <div
                  key={region.id}
                  className="rounded-xl border border-slate-800 bg-[#151922]/85 p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-100">{region.name}</span>
                    <span className="rounded bg-slate-800 px-2 py-0.5 font-hud text-xs uppercase text-[#E6C27A]">
                      {region.land}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    Adjacentes ({region.adjacentTo.length}): {region.adjacentTo.join(', ')}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      <footer className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-4 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <Swords className="h-3.5 w-3.5 text-[#C89B54]" />
          Lords of Hellas Companion · Arquitetura Diplomática (6 camadas)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Compass className="h-3.5 w-3.5 text-cyan-400" />
          Instalável no Android, iOS e Desktop
        </span>
      </footer>
    </div>
  );
}
