import type { CompetitiveMatchState } from '../../../models/competitive';
import type { MonumentId } from '../../../models/entities';
import {
  applyUp32ClaimBlessing,
  applyUp32CompleteQuest,
  applyUp32DrawEvent,
  applyUp32ExhaustBlessings,
  applyUp32MarkMonsterSlain,
  applyUp32RefillMarket,
  applyUp32RefreshOnBuild,
  applyUp32RevealQuest,
  getUp32QuestRegionDisplay,
} from '../../../controllers/competitiveController';
import {
  getMonsterArtPath,
  LohMonsterIcon,
  LohMonumentIcon,
  LohQuestIcon,
  MONUMENT_THEME,
} from './HellasArtwork';
import { Layers, RefreshCw, Sparkles, CheckCircle2, Skull } from 'lucide-react';

interface Up32MarketPanelProps {
  readonly state: CompetitiveMatchState;
  readonly onCommitState: (next: CompetitiveMatchState) => void;
}

const ROMAN: Record<1 | 2 | 3, string> = { 1: 'I', 2: 'II', 3: 'III' };

export function Up32MarketPanel({ state, onCommitState }: Up32MarketPanelProps) {
  const market = state.up32Market;
  if (!market) {
    return (
      <div className="hellas-panel rounded-2xl p-5 text-sm text-stone-300">
        Esta partida está no ruleset <strong>Oficial</strong>. Inicie uma partida em{' '}
        <strong>Unofficial Patch 3.2</strong> para usar os decks digitais UP Events, UP Quests e
        Mercado Face-Up.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 1. UP EVENTS DECK + 2 CARTAS FACE-UP */}
      <section className="hellas-panel space-y-3 rounded-2xl border border-cyan-400/45 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-hud text-[11px] font-bold uppercase tracking-widest text-cyan-300">
              Substitui o Events Original &amp; Monster Die
            </p>
            <h3 className="font-display text-2xl font-bold uppercase text-[#F0CC7B]">
              UP 3.2 Events Deck &amp; Mercado Face-Up
            </h3>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onCommitState(applyUp32RefillMarket(state))}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-cyan-400/50 bg-cyan-950/40 px-3 text-xs font-semibold text-cyan-100 hover:bg-cyan-900/50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Repor p/ 2 (Fim Turno)
            </button>
            <button
              type="button"
              onClick={() => onCommitState(applyUp32RefreshOnBuild(state))}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-amber-400/50 bg-amber-950/40 px-3 text-xs font-semibold text-amber-100 hover:bg-amber-900/50"
            >
              <Layers className="h-3.5 w-3.5" />
              Renovar (Build Monument)
            </button>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {market.eventFaceUp.map((card, idx) => (
            <button
              key={card.id}
              type="button"
              onClick={() =>
                onCommitState(applyUp32DrawEvent(state, idx === 0 ? 'faceup-0' : 'faceup-1'))
              }
              className="loh-ability-box flex flex-col justify-between rounded-xl border-cyan-400/55 p-3.5 text-left transition hover:-translate-y-0.5 hover:border-cyan-300"
            >
              <div className="flex items-center justify-between">
                <span className="font-hud text-[10px] font-bold uppercase tracking-widest text-cyan-300">
                  Face-Up #{idx + 1}
                </span>
                <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 font-hud text-[10px] font-bold uppercase text-cyan-200">
                  Escolher
                </span>
              </div>
              <p className="mt-1 font-display text-2xl font-bold uppercase text-white">
                {card.regionName}
              </p>
              <div className="mt-2 grid grid-cols-2 gap-1.5 font-hud text-xs">
                <div className="rounded border border-orange-500/40 bg-orange-950/40 px-2 py-1 text-orange-200">
                  PLACE: <strong>Nível {ROMAN[card.placeLevel]}</strong>
                </div>
                <div className="rounded border border-red-500/40 bg-red-950/40 px-2 py-1 text-red-200">
                  ACTIVATE:{' '}
                  <strong>
                    {ROMAN[card.activateLevels[0]]}, {ROMAN[card.activateLevels[1]]}
                  </strong>
                </div>
              </div>
            </button>
          ))}

          <button
            type="button"
            onClick={() => onCommitState(applyUp32DrawEvent(state, 'deck'))}
            className="flex min-h-[120px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#D4A14A]/50 bg-[#120f0d] p-4 text-center transition hover:border-[#F0CC7B] hover:bg-[#1a140f]"
          >
            <Layers className="h-7 w-7 text-[#F0CC7B]" />
            <p className="mt-1.5 font-display text-xl font-bold uppercase text-[#F0CC7B]">
              Sacar do Topo do Deck
            </p>
            <p className="text-[11px] text-stone-400">
              Restam {market.eventDeck.length} cartas · Descarte: {market.eventDiscard.length}
            </p>
          </button>
        </div>

        {market.lastResolvedEvent && (
          <div className="loh-monster-frame rounded-xl p-3.5 text-xs">
            <p className="font-display text-lg font-bold uppercase text-orange-300">
              Último Evento Resolvido: {market.lastResolvedEvent.card.regionName}
            </p>
            <p className="mt-1 text-stone-100">{market.lastResolvedEvent.summary}</p>
          </div>
        )}
      </section>

      {/* 2. BANDEJAS DE MONSTROS NÍVEIS I, II, III */}
      <section className="hellas-panel space-y-3 rounded-2xl p-4">
        <h3 className="flex items-center gap-2 font-display text-2xl font-bold uppercase text-orange-300">
          <LohMonsterIcon className="h-5 w-5" />
          Colunas de Monstros (Níveis I / II / III)
        </h3>
        <div className="grid gap-3 md:grid-cols-3">
          {([1, 2, 3] as const).map((lvl) => {
            const trays = market.monsterTrays.filter((t) => t.level === lvl);
            return (
              <div key={lvl} className="space-y-2 rounded-xl border border-stone-800 bg-[#0d1014] p-3">
                <p className="font-display text-lg font-bold uppercase text-[#F0CC7B]">
                  Nível {ROMAN[lvl]}
                </p>
                {trays.map((t) => (
                  <div
                    key={t.monsterId}
                    className={`flex items-center justify-between gap-2 rounded-lg border p-2 ${
                      t.status === 'on-board'
                        ? 'border-orange-500/60 bg-orange-950/30'
                        : t.status === 'slain'
                          ? 'border-stone-800 bg-stone-950/60 opacity-50'
                          : 'border-stone-700 bg-[#12161c]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <img
                        src={getMonsterArtPath(t.monsterId)}
                        alt={t.monsterId}
                        className="h-10 w-10 rounded object-cover"
                      />
                      <div>
                        <p className="font-display text-base font-bold uppercase text-white">
                          {t.monsterId}
                        </p>
                        <p className="text-[10px] uppercase text-stone-300">
                          {t.status === 'on-board'
                            ? `No Mapa (${t.regionId ?? '—'})`
                            : t.status === 'slain'
                              ? 'Abatido'
                              : 'Na Bandeja (aguardando PLACE)'}
                        </p>
                      </div>
                    </div>
                    {t.status === 'on-board' && (
                      <button
                        type="button"
                        onClick={() => onCommitState(applyUp32MarkMonsterSlain(state, t.monsterId))}
                        className="inline-flex min-h-[32px] items-center gap-1 rounded border border-emerald-400/50 bg-emerald-950/50 px-2 text-[10px] font-bold uppercase text-emerald-200 hover:bg-emerald-900/60"
                      >
                        <Skull className="h-3 w-3" />
                        Abater
                      </button>
                    )}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. UP QUESTS DECK + BLESSING DECKS COM EXAUSTÃO */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="hellas-panel space-y-3 rounded-2xl p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 font-display text-2xl font-bold uppercase text-[#F0CC7B]">
              <LohQuestIcon className="h-5 w-5" />
              Quests Ativas ({market.activeQuests.length}/3)
            </h3>
            <button
              type="button"
              disabled={market.activeQuests.length >= 3 || market.questDeck.length === 0}
              onClick={() => onCommitState(applyUp32RevealQuest(state))}
              className="hellas-btn-gold min-h-[36px] rounded-lg px-3 text-xs font-bold disabled:opacity-35"
            >
              Revelar Próxima ({market.questDeck.length})
            </button>
          </div>

          <div className="space-y-2">
            {market.activeQuests.map((q) => (
              <div
                key={q.id}
                className="flex items-start justify-between gap-2 rounded-xl border border-amber-500/35 bg-amber-950/15 p-3 text-xs"
              >
                <div>
                  <p className="font-display text-lg font-bold uppercase text-[#FAF2E1]">
                    {q.name}
                  </p>
                  <p className="text-[11px] font-semibold uppercase text-cyan-300">
                    Região:{' '}
                    {getUp32QuestRegionDisplay(q, state.useAtlantisMap, state.useTroyMap)}
                  </p>
                  <p className="mt-1 text-stone-300">{q.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onCommitState(applyUp32CompleteQuest(state, q.id))}
                  className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg border border-emerald-400/50 bg-emerald-950/50 px-2.5 text-[11px] font-bold text-emerald-200 hover:bg-emerald-900/60"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Concluir
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="hellas-panel space-y-3 rounded-2xl p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 font-display text-2xl font-bold uppercase text-emerald-300">
              <LohMonumentIcon className="h-5 w-5" />
              Blessing Decks por Deus
            </h3>
            <button
              type="button"
              onClick={() => onCommitState(applyUp32ExhaustBlessings(state))}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-amber-400/50 bg-amber-950/40 px-2.5 text-[11px] font-bold text-amber-200 hover:bg-amber-900/50"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Exaurir Não Escolhidas
            </button>
          </div>
          <p className="text-[11px] text-stone-400">
            Limite de 2 Blessings/jogador (ou pegue 1 Priest). Escolher carta <strong>Exausta</strong>{' '}
            concede <strong>+1 Combat Card</strong> extra!
          </p>

          <div className="space-y-2">
            {market.blessingDecks.map((deck) => {
              const theme = MONUMENT_THEME[deck.godId as MonumentId];
              return (
                <div
                  key={deck.godId}
                  className={`rounded-xl border bg-gradient-to-r p-3 ${theme.gradient} ${theme.border}`}
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-display text-base font-bold uppercase text-white">
                      {theme.glyph} {deck.godId}
                    </span>
                    <span className="text-[11px] text-stone-300">
                      Deck: {deck.remainingDeckCount}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {deck.faceUp.map((slot, idx) => (
                      <button
                        key={`${deck.godId}-${idx}-${slot.cardName}`}
                        type="button"
                        onClick={() =>
                          onCommitState(applyUp32ClaimBlessing(state, deck.godId, idx))
                        }
                        className={`rounded-lg border px-2.5 py-2 text-left text-[11px] transition ${
                          slot.exhausted
                            ? 'border-amber-400 bg-amber-950/50 text-amber-100'
                            : 'border-white/20 bg-black/45 text-stone-200 hover:border-cyan-300'
                        }`}
                      >
                        <p className="font-bold">{slot.cardName}</p>
                        <p className="text-[10px] opacity-85">
                          {slot.exhausted ? '↻ EXAUSTA (+1 Combat Card!)' : 'Disponível · Pegar'}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
