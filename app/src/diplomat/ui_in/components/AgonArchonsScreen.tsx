import { useMemo, useState } from 'react';
import type { HeroId, MonumentId } from '../../../models/entities';
import type { RulesetId } from '../../../models/ruleset';
import type {
  AgonAction,
  AgonDifficulty,
  AgonDuelDecisionResult,
  AgonHubrisType,
  AgonSeal,
  AgonState,
} from '../../../models/agon';
import {
  AGON_DOCTRINES,
  AGON_HERO_SIGNATURES,
  AGON_RULES_CHAPTERS,
  dispatchAgonAction,
  evaluateArchonDuel,
  getAgonOutcome,
  projectAgonMapViewModel,
} from '../../../controllers/agonController';
import { HellasSvgMap, type MapActionHint } from './HellasSvgMap';
import { HeroCrest, LohBattleIcon, LohHelmIcon, LohMonumentIcon } from './HellasArtwork';
import {
  AlertOctagon,
  ArrowLeft,
  BookOpen,
  Flame,
  Layers,
  Map as MapIcon,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Swords,
} from 'lucide-react';

interface AgonArchonsScreenProps {
  readonly state: AgonState;
  readonly onCommitState: (next: AgonState) => void;
  readonly onStartFresh: (
    difficulty: AgonDifficulty,
    ruleset: RulesetId,
    archonCount: 2 | 3,
    useAtlantisMap: boolean,
    useTroyMap: boolean,
  ) => void;
  readonly onExitToHub: () => void;
}

type AgonTab = 'archons' | 'map' | 'rules';

const HUBRIS_OPTIONS: readonly { id: AgonHubrisType; label: string }[] = [
  { id: 'none', label: 'Sem Crise' },
  { id: 'king-of-kings', label: 'King of Kings (3t)' },
  { id: 'temples', label: '4 Templos' },
  { id: 'lands', label: '2ª Land (1 Reg.)' },
  { id: 'monsters', label: '2 Monstros' },
];

const SEAL_LABELS: readonly { id: AgonSeal; label: string; qty: number }[] = [
  { id: 'ares', label: '⚔ ARES', qty: 4 },
  { id: 'dominion', label: '🏛 DOMINION', qty: 4 },
  { id: 'glory', label: '🏆 GLORY', qty: 3 },
  { id: 'faith', label: '🔥 FAITH', qty: 3 },
  { id: 'guile', label: '🎭 GUILE', qty: 2 },
  { id: 'olympus', label: '⚡ OLYMPUS', qty: 2 },
];

export function AgonArchonsScreen({
  state,
  onCommitState,
  onStartFresh,
  onExitToHub,
}: AgonArchonsScreenProps) {
  const [tab, setTab] = useState<AgonTab>('archons');
  const [mapHint, setMapHint] = useState<MapActionHint | null>(null);

  const [showNew, setShowNew] = useState(false);
  const [cfgDiff, setCfgDiff] = useState<AgonDifficulty>(state.difficulty);
  const [cfgRuleset, setCfgRuleset] = useState<RulesetId>(state.ruleset);
  const [cfgCount, setCfgCount] = useState<2 | 3>(state.archons.length >= 3 ? 3 : 2);
  const [cfgAtlantis, setCfgAtlantis] = useState<boolean>(state.useAtlantisMap ?? false);
  const [cfgTroy, setCfgTroy] = useState<boolean>(state.useTroyMap ?? false);

  // Estado do Duelo Tático Arconte vs Você
  const [duelArchonId, setDuelArchonId] = useState<string>(state.archons[0]?.id ?? 'archon-1');
  const [duelArchonHoplites, setDuelArchonHoplites] = useState(3);
  const [duelArchonStr, setDuelArchonStr] = useState(3);
  const [duelPlayerStr, setDuelPlayerStr] = useState(4);
  const [duelPlayerPassed, setDuelPlayerPassed] = useState(false);
  const [duelArchonDefender, setDuelArchonDefender] = useState(true);
  const [duelPlayedCount, setDuelPlayedCount] = useState(0);
  const [duelPlayedCas, setDuelPlayedCas] = useState(0);
  const [lastDuelDecision, setLastDuelDecision] = useState<AgonDuelDecisionResult | null>(null);

  // Choque de Arcontes (10s)
  const [clashAtkH, setClashAtkH] = useState(3);
  const [clashDefH, setClashDefH] = useState(3);

  const outcome = useMemo(() => getAgonOutcome(state), [state]);
  const mapVm = useMemo(() => projectAgonMapViewModel(state), [state]);
  const act = (action: AgonAction) => onCommitState(dispatchAgonAction(state, action));

  const duelArchon =
    state.archons.find((a) => a.id === duelArchonId) ?? state.archons[0] ?? null;

  const handleRunDuelStep = () => {
    if (!duelArchon) return;
    const posture = duelArchon.lastCard?.posture ?? 'Disciplinado';
    const decision = evaluateArchonDuel({
      archonHeroId: duelArchon.heroId,
      posture,
      difficulty: state.difficulty,
      archonHoplites: duelArchonHoplites,
      archonCurrentStrength: duelArchonStr,
      playerCurrentStrength: duelPlayerStr,
      playerHasPassed: duelPlayerPassed,
      archonIsDefender: duelArchonDefender,
      cardsPlayedSoFar: duelPlayedCount,
      casualtiesPlayedSoFar: duelPlayedCas,
      remainingHandCardIds: duelArchon.handCardIds,
      maxCardsAllowed: 4,
    });
    setLastDuelDecision(decision);
    if (decision.decision === 'play' && decision.cardId) {
      setDuelArchonStr((s) => s + decision.addedStrength);
      setDuelPlayedCount((c) => c + 1);
      setDuelPlayedCas((c) => c + decision.addedCasualties);
      act({ type: 'CONSUME_ARCHON_COMBAT_CARD', archonId: duelArchon.id, cardId: decision.cardId });
    }
  };

  const openMapForArchon = (archonId: string) => {
    const a = state.archons.find((x) => x.id === archonId);
    if (!a) return;
    const doctrine = AGON_DOCTRINES.find((d) => d.id === a.doctrineId);
    const hubrisPrefix =
      state.hubrisAlert !== 'none'
        ? `⚠ HÚBRIS ATIVO (${state.hubrisRegionNote}): redirecione para a Região Crítica! `
        : '';
    setMapHint({
      actionId: a.lastResolvedAction ?? 'archon-move',
      title: `${a.name} · ${a.lastResolvedAction?.toUpperCase() ?? 'MOVIMENTO'} (${a.lastCard?.movement ?? 'EXPANSÃO'})`,
      instruction: `${hubrisPrefix}Alvo da Doutrina (${doctrine?.name ?? a.doctrineId}): ${doctrine?.spatialTarget ?? ''} Toque nas Regiões para atualizar Controle, Hoplites, Templos ou Monstros.`,
      showMonsterDie: a.lastResolvedAction === 'Build Monument',
    });
    setTab('map');
  };

  return (
    <div className="space-y-4">
      {/* Banner Temático AGÔN */}
      <div className="relative overflow-hidden rounded-2xl border border-amber-400/60 shadow-2xl">
        <img
          src="./game-art/official/troy-banner.webp"
          alt="AGÔN: A Guerra dos Arcontes"
          className="h-40 w-full object-cover object-center sm:h-48"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#120e09]/95 via-[#120e09]/70 to-[#120e09]/35" />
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
                onClick={() => act({ type: 'RESET_ALL_TOKENS', triggeredBy: 'Jogador Humano' })}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-cyan-400/50 bg-black/70 px-3 text-xs font-bold text-cyan-200"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Eu fiz Build Monument
              </button>
              <button
                type="button"
                onClick={() => setShowNew((v) => !v)}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-amber-400/60 bg-amber-950/75 px-3 text-xs font-bold text-amber-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Nova Guerra
              </button>
            </div>
          </div>

          <div>
            <p className="font-hud text-[11px] font-bold uppercase tracking-[0.22em] text-amber-300">
              Frente 3 · Tabuleiro Competitivo Padrão ({mapVm.activeRegions.length} Regiões) ·{' '}
              {state.archons.length} Arcontes · {state.difficulty.toUpperCase()} ·{' '}
              {state.ruleset.toUpperCase()}
            </p>
            <h2 className="font-display text-3xl font-bold uppercase text-[#F0CC7B] sm:text-4xl">
              AGÔN: A GUERRA DOS ARCONTES — RODADA {state.roundNumber}
            </h2>
            <p className="text-xs text-stone-200">
              Baralho Oráculo de Guerra: <strong>{state.oracleDeck.length}/18 cartas</strong> ·
              Todas as 4 Condições de Vitória + King of Kings + Mão Oculta Real!
            </p>
          </div>
        </div>
      </div>

      {/* Navegação interna: Arcontes & Duelos | Mapa Real | Regras & Doutrinas */}
      <nav className="grid grid-cols-3 gap-2">
        {(
          [
            { id: 'archons', label: 'Arcontes & Duelos', icon: LohHelmIcon },
            { id: 'map', label: 'Mapa Real', icon: MapIcon },
            { id: 'rules', label: 'Regras & Doutrinas', icon: BookOpen },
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

      {/* Painel de Nova Guerra */}
      {showNew && (
        <section className="hellas-panel space-y-3 rounded-2xl border border-amber-400/50 p-4 text-xs">
          <h3 className="font-display text-xl font-bold uppercase text-[#F0CC7B]">
            Configurar Nova Partida de AGÔN
          </h3>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <p className="mb-1 font-bold uppercase text-stone-300">Dificuldade</p>
              <div className="grid grid-cols-2 gap-1">
                {(['iniciado', 'estrategos', 'arconte', 'olimpiano'] as const).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setCfgDiff(d)}
                    className={`min-h-[36px] rounded-lg border font-bold uppercase ${
                      cfgDiff === d
                        ? 'hellas-btn-gold'
                        : 'border-stone-700 bg-[#0d1014] text-stone-300'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-1 font-bold uppercase text-stone-300">Nº de Arcontes Rivais</p>
              <div className="grid grid-cols-2 gap-1">
                {([2, 3] as const).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setCfgCount(n)}
                    className={`min-h-[36px] rounded-lg border font-bold ${
                      cfgCount === n
                        ? 'hellas-btn-gold'
                        : 'border-stone-700 bg-[#0d1014] text-stone-300'
                    }`}
                  >
                    {n} Arcontes ({n + 1} Facções)
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-1 font-bold uppercase text-stone-300">Ruleset Base</p>
              <div className="grid grid-cols-2 gap-1">
                {(['official', 'up-3.2'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setCfgRuleset(r)}
                    className={`min-h-[36px] rounded-lg border font-bold uppercase ${
                      cfgRuleset === r
                        ? 'border-cyan-400 bg-cyan-500/25 text-cyan-100'
                        : 'border-stone-700 bg-[#0d1014] text-stone-300'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-stone-700 bg-[#0d1014] px-3 py-2 text-stone-200">
              <input
                type="checkbox"
                checked={cfgAtlantis}
                onChange={(e) => setCfgAtlantis(e.target.checked)}
              />
              Incluir Mapa de <strong>Atlantis</strong> (+3 Regiões)
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-stone-700 bg-[#0d1014] px-3 py-2 text-stone-200">
              <input
                type="checkbox"
                checked={cfgTroy}
                onChange={(e) => setCfgTroy(e.target.checked)}
              />
              Incluir Mapa de <strong>Troy / Troad</strong> (+4 Regiões)
            </label>
          </div>

          <button
            type="button"
            onClick={() => {
              onStartFresh(cfgDiff, cfgRuleset, cfgCount, cfgAtlantis, cfgTroy);
              setShowNew(false);
            }}
            className="hellas-btn-gold min-h-[44px] w-full rounded-xl font-display text-lg font-bold uppercase"
          >
            Iniciar Nova Guerra dos Arcontes
          </button>
        </section>
      )}

      {outcome.status !== 'ongoing' && (
        <div className="flex items-center gap-3 rounded-2xl border-2 border-rose-500 bg-rose-950/90 p-4">
          <ShieldAlert className="h-8 w-8 shrink-0 text-rose-300" />
          <div>
            <p className="font-display text-2xl font-bold uppercase text-white">
              UM ARCONTE CONQUISTOU HELLAS!
            </p>
            <p className="text-xs text-rose-100">{outcome.reason}</p>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* ABA 1: ARCONTES, ORÁCULO DE GUERRA & DUELOS                      */}
      {/* ================================================================ */}
      {tab === 'archons' && (
        <div className="space-y-4">
          {/* ALERTA DE HÚBRIS */}
          <section className="hellas-panel rounded-2xl border border-amber-500/40 p-3.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-display text-lg font-bold uppercase text-amber-300">
                <AlertOctagon className="h-4 w-4" />
                Alerta de Húbris (Reação Dinâmica às 4 Vitórias)
              </span>
              <div className="flex flex-wrap gap-1">
                {HUBRIS_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => act({ type: 'SET_HUBRIS', alert: opt.id, note: opt.label })}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold ${
                      state.hubrisAlert === opt.id
                        ? opt.id === 'none'
                          ? 'border-stone-500 bg-stone-800 text-white'
                          : 'border-red-400 bg-red-600 text-white'
                        : 'border-stone-800 bg-[#0d1014] text-stone-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            {state.hubrisAlert !== 'none' && (
              <p className="mt-2 rounded-lg border border-red-500/50 bg-red-950/40 px-3 py-1.5 font-semibold text-red-100">
                ⚠ ESTADO DE CRISE ({state.hubrisRegionNote}): Arcontes ignoram o alvo da Doutrina e
                redirecionam Herói + Hoplites para contestar a Região Crítica do líder!
              </p>
            )}
          </section>

          {/* CARDS DOS ARCONTES */}
          <div className="grid gap-4 lg:grid-cols-2">
            {state.archons.map((archon) => {
              const doctrine =
                AGON_DOCTRINES.find((d) => d.id === archon.doctrineId) ?? AGON_DOCTRINES[0]!;
              const sig = AGON_HERO_SIGNATURES.find((h) => h.heroId === archon.heroId);
              return (
                <article
                  key={archon.id}
                  className="hellas-panel space-y-3 rounded-2xl border border-[#D4A14A]/45 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <HeroCrest heroId={archon.heroId as HeroId} />
                      <div>
                        <p className="font-hud text-[10px] font-bold uppercase tracking-widest text-amber-300">
                          {doctrine.name} · {doctrine.epithet}
                        </p>
                        <h3 className="font-display text-2xl font-bold uppercase text-white">
                          {archon.name} ({archon.heroId.toUpperCase()})
                        </h3>
                      </div>
                    </div>
                    <span className="rounded-lg border border-cyan-400/40 bg-cyan-950/40 px-2.5 py-1 font-hud text-xs font-bold text-cyan-200">
                      Mão: {archon.handCardIds.length} cartas
                    </span>
                  </div>

                  <div className="rounded-xl border border-stone-800 bg-[#0d1014] p-2.5 text-[11px] text-stone-300">
                    <p>
                      <strong className="text-[#F0CC7B]">Alvo ({doctrine.primaryGoal}):</strong>{' '}
                      {doctrine.spatialTarget}
                    </p>
                    {sig && (
                      <p className="mt-1 text-cyan-200">
                        <strong>Assinatura {sig.heroName}:</strong> {sig.aiSignatureRule}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-[1fr_auto] gap-2">
                    <button
                      type="button"
                      onClick={() => act({ type: 'RUN_ARCHON_TURN', archonId: archon.id })}
                      className="hellas-btn-gold inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-3 font-display text-lg font-bold uppercase"
                    >
                      <Layers className="h-5 w-5" />
                      Virar Oráculo de Guerra
                    </button>
                    <button
                      type="button"
                      onClick={() => openMapForArchon(archon.id)}
                      className="inline-flex min-h-[46px] items-center gap-1.5 rounded-xl border border-cyan-400/55 bg-cyan-950/40 px-3 text-xs font-bold text-cyan-200 hover:bg-cyan-900/50"
                      title="Abrir Mapa Real com a diretriz deste Arconte"
                    >
                      <MapIcon className="h-4 w-4" />
                      Mapa
                    </button>
                  </div>

                  {archon.lastCard && (
                    <div className="loh-ability-box rounded-xl border-amber-400/65 p-3 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <span className="font-display text-xl font-bold uppercase text-[#F0CC7B]">
                          #{archon.lastCard.number} {archon.lastCard.name}
                        </span>
                        <span className="rounded bg-amber-500/20 px-2 py-0.5 font-hud text-[11px] font-bold uppercase text-amber-200">
                          {archon.lastCard.seal} · {archon.lastCard.posture}
                        </span>
                      </div>
                      <p className="mt-1 font-semibold text-white">
                        ▸ Ação Especial:{' '}
                        <span className="text-cyan-300">
                          {archon.lastResolvedAction?.toUpperCase()}
                        </span>
                        {archon.lastActionWasFallback ? ' (Reserva)' : ' (Principal)'} · Diretriz:{' '}
                        <span className="text-orange-300">{archon.lastCard.movement}</span>
                      </p>
                      {state.difficulty !== 'iniciado' && archon.lastCard.olympusPulse !== '—' && (
                        <p className="mt-1 text-[11px] text-emerald-200">
                          <Sparkles className="mr-1 inline h-3.5 w-3.5" />
                          <strong>Pulso do Olimpo:</strong> {archon.lastCard.olympusPulse}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-4 gap-1.5 text-center text-[11px]">
                    {(
                      [
                        { stat: 'landsControlled', label: 'Lands /2', val: archon.landsControlled },
                        { stat: 'templesControlled', label: 'Templos /5', val: archon.templesControlled },
                        { stat: 'monstersSlain', label: 'Monstros /3', val: archon.monstersSlain },
                        { stat: 'injuries', label: 'Injuries', val: archon.injuries },
                      ] as const
                    ).map(({ stat, label, val }) => (
                      <div key={stat} className="rounded-lg border border-stone-800 bg-[#0d1014] p-1.5">
                        <p className="text-[9px] uppercase text-stone-400">{label}</p>
                        <div className="mt-0.5 flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              act({ type: 'ADJUST_ARCHON_STAT', archonId: archon.id, stat, delta: -1 })
                            }
                            className="h-5 w-5 rounded bg-stone-800 font-bold text-white"
                          >
                            -
                          </button>
                          <span className="font-hud text-base font-bold text-white">{val}</span>
                          <button
                            type="button"
                            onClick={() =>
                              act({ type: 'ADJUST_ARCHON_STAT', archonId: archon.id, stat, delta: 1 })
                            }
                            className="h-5 w-5 rounded bg-stone-800 font-bold text-white"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-stone-400">
                    <span>Usadas: {archon.usedActions.join(', ') || 'nenhuma'}</span>
                    <button
                      type="button"
                      onClick={() => act({ type: 'DRAW_ARCHON_COMBAT_CARD', archonId: archon.id })}
                      className="text-cyan-300 hover:underline"
                    >
                      +1 Carta na Mão Oculta
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* DUELO CARTA-A-CARTA + CHOQUE DE ARCONTES */}
          <div className="grid gap-4 lg:grid-cols-2">
            <section className="hellas-panel space-y-3 rounded-2xl p-4 text-xs">
              <h3 className="flex items-center gap-2 font-display text-2xl font-bold uppercase text-[#F0CC7B]">
                <LohBattleIcon className="h-5 w-5" />
                Duelo Tático (Arconte vs Você — Mão Oculta Real)
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <label className="space-y-1">
                  <span className="text-stone-400">Arconte em Combate</span>
                  <select
                    value={duelArchon?.id ?? ''}
                    onChange={(e) => {
                      setDuelArchonId(e.target.value);
                      setDuelPlayedCount(0);
                      setDuelPlayedCas(0);
                      setLastDuelDecision(null);
                    }}
                    className="min-h-[38px] w-full rounded-lg border border-stone-700 bg-[#0d1014] px-2 text-white"
                  >
                    {state.archons.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.handCardIds.length} cartas · {a.lastCard?.posture ?? 'Disciplinado'})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-stone-400">Hoplites do Arconte</span>
                  <input
                    type="number"
                    min={1}
                    max={15}
                    value={duelArchonHoplites}
                    onChange={(e) => setDuelArchonHoplites(Math.max(1, Number(e.target.value) || 1))}
                    className="min-h-[38px] w-full rounded-lg border border-stone-700 bg-[#0d1014] px-2 text-white"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-stone-400">Força Atual Arconte</span>
                  <input
                    type="number"
                    min={0}
                    max={40}
                    value={duelArchonStr}
                    onChange={(e) => setDuelArchonStr(Number(e.target.value) || 0)}
                    className="min-h-[38px] w-full rounded-lg border border-stone-700 bg-[#0d1014] px-2 text-white"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-stone-400">Sua Força Atual</span>
                  <input
                    type="number"
                    min={0}
                    max={40}
                    value={duelPlayerStr}
                    onChange={(e) => setDuelPlayerStr(Number(e.target.value) || 0)}
                    className="min-h-[38px] w-full rounded-lg border border-stone-700 bg-[#0d1014] px-2 text-white"
                  />
                </label>
              </div>
              <div className="flex flex-wrap gap-3">
                <label className="inline-flex items-center gap-1.5 text-stone-200">
                  <input
                    type="checkbox"
                    checked={duelArchonDefender}
                    onChange={(e) => setDuelArchonDefender(e.target.checked)}
                  />
                  Arconte é Defensor
                </label>
                <label className="inline-flex items-center gap-1.5 text-stone-200">
                  <input
                    type="checkbox"
                    checked={duelPlayerPassed}
                    onChange={(e) => setDuelPlayerPassed(e.target.checked)}
                  />
                  Você já passou
                </label>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleRunDuelStep}
                  className="hellas-btn-gold inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl font-display text-base font-bold uppercase"
                >
                  <Swords className="h-4 w-4" />
                  Vez do Arconte (Jogar ou Passar?)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDuelPlayedCount(0);
                    setDuelPlayedCas(0);
                    setLastDuelDecision(null);
                  }}
                  className="min-h-[42px] rounded-xl border border-stone-700 bg-[#0d1014] px-3 text-stone-300"
                >
                  Reset
                </button>
              </div>

              {lastDuelDecision && (
                <div
                  className={`rounded-xl border p-3 ${
                    lastDuelDecision.decision === 'play'
                      ? 'border-red-400 bg-red-950/40 text-red-100'
                      : 'border-emerald-400 bg-emerald-950/35 text-emerald-100'
                  }`}
                >
                  <p className="font-display text-lg font-bold uppercase">
                    {lastDuelDecision.decision === 'play'
                      ? `⚔ ARCONTE JOGA: ${lastDuelDecision.cardName}`
                      : '✋ ARCONTE PASSA!'}
                  </p>
                  <p className="mt-0.5">{lastDuelDecision.reason}</p>
                </div>
              )}
            </section>

            <section className="hellas-panel flex flex-col justify-between space-y-3 rounded-2xl p-4 text-xs">
              <div className="space-y-3">
                <h3 className="flex items-center gap-2 font-display text-2xl font-bold uppercase text-orange-300">
                  <Flame className="h-5 w-5" />
                  Choque de Arcontes (10 Segundos)
                </h3>
                <p className="text-stone-300">
                  Quando dois Arcontes se enfrentam no mapa, resolva em 1 clique usando 1 carta real
                  de cada Mão Oculta (com bônus real de Leonidas e baixas reais!).
                </p>
                {state.archons.length >= 2 && (
                  <div className="grid grid-cols-2 gap-2">
                    <label className="space-y-1">
                      <span className="text-stone-400">Hoplites {state.archons[0]?.name}</span>
                      <input
                        type="number"
                        min={1}
                        max={15}
                        value={clashAtkH}
                        onChange={(e) => setClashAtkH(Math.max(1, Number(e.target.value) || 1))}
                        className="min-h-[38px] w-full rounded-lg border border-stone-700 bg-[#0d1014] px-2 text-white"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-stone-400">Hoplites {state.archons[1]?.name}</span>
                      <input
                        type="number"
                        min={1}
                        max={15}
                        value={clashDefH}
                        onChange={(e) => setClashDefH(Math.max(1, Number(e.target.value) || 1))}
                        className="min-h-[38px] w-full rounded-lg border border-stone-700 bg-[#0d1014] px-2 text-white"
                      />
                    </label>
                  </div>
                )}
                {state.lastClashSummary && (
                  <div className="loh-monster-frame rounded-xl p-3 text-orange-100">
                    {state.lastClashSummary}
                  </div>
                )}
              </div>

              {state.archons.length >= 2 && (
                <button
                  type="button"
                  onClick={() =>
                    act({
                      type: 'RESOLVE_ARCHON_CLASH',
                      attackerId: state.archons[0]!.id,
                      defenderId: state.archons[1]!.id,
                      attackerHoplites: clashAtkH,
                      defenderHoplites: clashDefH,
                      defenderFortBonus: 0,
                    })
                  }
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 font-display text-lg font-bold uppercase text-white"
                >
                  <LohHelmIcon className="h-5 w-5" />
                  Resolver Choque ({state.archons[0]?.name} vs {state.archons[1]?.name})
                </button>
              )}
            </section>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* ABA 2: MAPA REAL INTERATIVO DE HELLAS (TABULEIRO COMPETITIVO)    */}
      {/* ================================================================ */}
      {tab === 'map' && (
        <div className="space-y-4">
          {/* Barra rápida de Monumentos no Mapa */}
          <div className="hellas-panel flex flex-wrap items-center justify-between gap-2 rounded-xl p-3 text-xs">
            <span className="inline-flex items-center gap-1.5 font-display text-lg font-bold uppercase text-[#F0CC7B]">
              <LohMonumentIcon className="h-4 w-4" />
              Monumentos no Tabuleiro ({state.ruleset === 'up-3.2' ? 'Máx 3' : 'Máx 5'})
            </span>
            <div className="flex flex-wrap gap-2">
              {Object.values(mapVm.boardState.monuments).map((mon) => (
                <div
                  key={mon.id}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-stone-700 bg-[#0d1014] px-2.5 py-1"
                >
                  <span className="font-display text-sm font-bold uppercase text-amber-200">
                    {mon.id} ({mon.regionId})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      act({ type: 'ADJUST_MONUMENT', monumentId: mon.id as MonumentId, delta: -1 })
                    }
                    className="h-6 w-6 rounded bg-stone-800 font-bold text-white"
                  >
                    -
                  </button>
                  <span className="font-hud text-base font-bold text-white">★{mon.level}</span>
                  <button
                    type="button"
                    onClick={() =>
                      act({ type: 'ADJUST_MONUMENT', monumentId: mon.id as MonumentId, delta: 1 })
                    }
                    className="h-6 w-6 rounded bg-amber-600 font-bold text-[#0b0d10]"
                  >
                    +
                  </button>
                </div>
              ))}
            </div>
          </div>

          <HellasSvgMap
            state={mapVm.boardState}
            activeRegions={mapVm.activeRegions}
            monsters={mapVm.monsters}
            landMeta={mapVm.landMeta}
            actionHint={mapHint}
            onDismissHint={() => setMapHint(null)}
            onOpenBattle={() => setTab('archons')}
            onUpdateRegion={(regionId, patch) =>
              act({ type: 'UPDATE_REGION', regionId, patch })
            }
          />
        </div>
      )}

      {/* ================================================================ */}
      {/* ABA 3: MANUAL COMPLETO DE REGRAS, 6 DOUTRINAS & 9 HERÓIS         */}
      {/* ================================================================ */}
      {tab === 'rules' && (
        <div className="space-y-4">
          {/* 6 Capítulos Estruturados de Regras */}
          <div className="grid gap-3 md:grid-cols-2">
            {AGON_RULES_CHAPTERS.map((chap) => (
              <article
                key={chap.id}
                className="hellas-panel space-y-2 rounded-2xl border border-[#D4A14A]/35 p-4"
              >
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#D4A14A]/20 font-hud text-sm font-bold text-[#F0CC7B]">
                    {chap.number}
                  </span>
                  <h3 className="font-display text-xl font-bold uppercase text-[#F0CC7B]">
                    {chap.title}
                  </h3>
                </div>
                <p className="text-xs font-semibold text-cyan-200">{chap.summary}</p>
                <ul className="space-y-1.5 text-xs leading-relaxed text-stone-200">
                  {chap.bullets.map((b) => (
                    <li key={b}>• {b}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          {/* Tabela Completa: Mapa dos 6 Selos × 6 Doutrinas */}
          <section className="hellas-panel space-y-3 rounded-2xl p-4">
            <h3 className="font-display text-2xl font-bold uppercase text-[#F0CC7B]">
              Mapa de Tradução dos 6 Selos de Comando (6 Doutrinas)
            </h3>
            <p className="text-xs text-stone-300">
              Cada carta do <strong>Oráculo de Guerra (18 cartas)</strong> traz 1 Selo. A Doutrina
              do Arconte traduz o Selo em <strong>Ação Principal → Ação de Reserva</strong>:
            </p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-stone-700 text-[#F0CC7B]">
                    <th className="py-2 pr-2 font-display text-base uppercase">Selo (Qtde)</th>
                    {AGON_DOCTRINES.map((d) => (
                      <th key={d.id} className="px-2 py-2 font-display text-base uppercase">
                        {d.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {SEAL_LABELS.map((seal) => (
                    <tr key={seal.id} className="border-b border-stone-800/80">
                      <td className="py-2 pr-2 font-hud font-bold text-amber-200">
                        {seal.label} ({seal.qty})
                      </td>
                      {AGON_DOCTRINES.map((d) => {
                        const pair = d.sealMap[seal.id];
                        return (
                          <td key={`${seal.id}-${d.id}`} className="px-2 py-2 text-stone-200">
                            <strong className="text-white">{pair.primary}</strong>
                            <span className="text-stone-400"> → {pair.fallback}</span>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Assinaturas dos 9 Heróis */}
          <section className="hellas-panel space-y-3 rounded-2xl p-4">
            <h3 className="font-display text-2xl font-bold uppercase text-cyan-300">
              Assinaturas Reais dos 9 Heróis na I.A. de AGÔN
            </h3>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {AGON_HERO_SIGNATURES.map((sig) => (
                <div
                  key={sig.heroId}
                  className="rounded-xl border border-stone-800 bg-[#0d1014] p-3 text-xs"
                >
                  <div className="mb-1.5 flex items-center gap-2">
                    <HeroCrest heroId={sig.heroId} />
                    <div>
                      <p className="font-display text-lg font-bold uppercase text-[#F0CC7B]">
                        {sig.heroName}
                      </p>
                      <p className="text-[10px] uppercase text-cyan-300">
                        Doutrina: {sig.naturalDoctrine} · Início: {sig.startingBonus}
                      </p>
                    </div>
                  </div>
                  <p className="text-stone-200">{sig.aiSignatureRule}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
