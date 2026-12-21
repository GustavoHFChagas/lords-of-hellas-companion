import { useMemo, useState } from 'react';
import {
  queryUp32Diffs,
  UP32_ACTIVE_GODS,
  UP32_MONSTER_LEVELS,
  UP32_REMOVED_ARTIFACTS,
  UP32_REMOVED_BLESSINGS,
  type DiffCategoryFilter,
} from '../../../controllers/competitiveController';
import {
  LohBattleIcon,
  LohHelmIcon,
  LohMonsterIcon,
  LohMonumentIcon,
  MONUMENT_THEME,
} from './HellasArtwork';
import { ModeTeachingPanel } from './ModeTeachingPanel';
import { Search, GitCompare, GraduationCap, ShieldOff, Sparkles } from 'lucide-react';

interface Up32DiffPanelProps {
  readonly onStartUp32Match?: () => void;
}

const CATEGORY_TABS: readonly { id: DiffCategoryFilter; label: string }[] = [
  { id: 'all', label: 'Todas (Δ)' },
  { id: 'victory', label: 'Vitória' },
  { id: 'deck', label: 'Decks & Mercado' },
  { id: 'hero', label: 'Heróis & Stats' },
  { id: 'monument', label: 'Monumentos' },
  { id: 'hunt', label: 'Monstros & Hunt' },
  { id: 'combat', label: 'Batalha' },
  { id: 'setup', label: 'Setup & Ações' },
];

export function Up32DiffPanel({ onStartUp32Match }: Up32DiffPanelProps) {
  const [section, setSection] = useState<'diffs' | 'gods' | 'removals' | 'teaching'>('diffs');
  const [category, setCategory] = useState<DiffCategoryFilter>('all');
  const [query, setQuery] = useState('');

  const diffs = useMemo(() => queryUp32Diffs(category, query), [category, query]);

  return (
    <div className="space-y-4">
      {/* Banner Oficial Dark Ages / Unofficial Patch 3.2 */}
      <div className="relative overflow-hidden rounded-2xl border border-cyan-400/50 shadow-2xl">
        <img
          src="./game-art/official/up32-banner.webp"
          alt="Arte oficial Lords of Hellas — Unofficial Patch 3.2"
          className="h-36 w-full object-cover object-center sm:h-44"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#090d12]/95 via-[#090d12]/70 to-[#090d12]/35" />
        <div className="absolute inset-0 flex flex-col justify-between p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/60 bg-cyan-950/70 px-3 py-1 font-hud text-[11px] font-bold uppercase tracking-widest text-cyan-200">
              <GitCompare className="h-3.5 w-3.5" />
              Δ Unofficial Patch 3.2 (@STEELHE4RT)
            </span>
            {onStartUp32Match && (
              <button
                type="button"
                onClick={onStartUp32Match}
                className="hellas-btn-gold inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 font-display text-base font-bold uppercase"
              >
                <LohHelmIcon className="h-4 w-4" />
                Iniciar Partida em UP 3.2
              </button>
            )}
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold uppercase text-[#F0CC7B] sm:text-3xl">
              Comparador Oficial ↔ Unofficial Patch 3.2
            </h2>
            <p className="max-w-2xl text-xs text-stone-200">
              Diff visual completo das regras, rework dos 8 Deuses Ativos em Messenia, lista exata
              de cartas removidas e baralhos digitais integrados na mesa (sem precisar imprimir!).
            </p>
          </div>
        </div>
      </div>

      {/* Sub-abas */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <button
          type="button"
          onClick={() => setSection('diffs')}
          className={`inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl px-2 font-display text-sm font-bold uppercase transition sm:text-base ${
            section === 'diffs'
              ? 'border border-cyan-400 bg-cyan-500/20 text-cyan-100'
              : 'hellas-panel text-stone-300 hover:border-cyan-400/50'
          }`}
        >
          <GitCompare className="h-4 w-4 shrink-0" />
          Diff Oficial ↔ UP 3.2
        </button>
        <button
          type="button"
          onClick={() => setSection('gods')}
          className={`inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl px-2 font-display text-sm font-bold uppercase transition sm:text-base ${
            section === 'gods'
              ? 'border border-amber-400 bg-amber-500/20 text-[#F0CC7B]'
              : 'hellas-panel text-stone-300 hover:border-[#F0CC7B]/50'
          }`}
        >
          <LohMonumentIcon className="h-4 w-4 shrink-0" />
          8 Deuses Ativos
        </button>
        <button
          type="button"
          onClick={() => setSection('removals')}
          className={`inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl px-2 font-display text-sm font-bold uppercase transition sm:text-base ${
            section === 'removals'
              ? 'border border-rose-400 bg-rose-500/20 text-rose-200'
              : 'hellas-panel text-stone-300 hover:border-rose-400/50'
          }`}
        >
          <ShieldOff className="h-4 w-4 shrink-0" />
          Cartas Removidas
        </button>
        <button
          type="button"
          onClick={() => setSection('teaching')}
          className={`inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl px-2 font-display text-sm font-bold uppercase transition sm:text-base ${
            section === 'teaching'
              ? 'hellas-btn-gold'
              : 'hellas-panel text-stone-300 hover:border-[#F0CC7B]/50'
          }`}
        >
          <GraduationCap className="h-4 w-4 shrink-0" />
          Teaching UP 3.2
        </button>
      </div>

      {/* SEÇÃO 1: DIFF VISUAL LADO A LADO */}
      {section === 'diffs' && (
        <div className="space-y-3">
          <div className="hellas-panel space-y-2.5 rounded-2xl p-3.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filtrar mudanças (ex: King of Kings, Leadership, Hunt, Troy, Hades...)"
                className="min-h-[42px] w-full rounded-xl border border-stone-700 bg-[#0d1015] pl-9 pr-3 text-xs text-stone-100 placeholder:text-stone-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORY_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setCategory(t.id)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                    category === t.id
                      ? 'border-cyan-400 bg-cyan-500/20 text-cyan-100'
                      : 'border-stone-700 bg-[#101318] text-stone-400 hover:text-stone-200'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {diffs.map((entry) => (
              <article
                key={entry.id}
                className="hellas-panel overflow-hidden rounded-2xl border border-stone-700/70"
              >
                <div className="flex items-center justify-between border-b border-stone-800 bg-[#11151c] px-4 py-2">
                  <h3 className="font-display text-lg font-bold uppercase text-[#FAF2E1]">
                    {entry.title}
                  </h3>
                  <span className="rounded-full border border-cyan-400/50 bg-cyan-500/15 px-2 py-0.5 font-hud text-[10px] font-bold uppercase text-cyan-200">
                    Δ {entry.category}
                  </span>
                </div>
                <div className="grid gap-0 md:grid-cols-2">
                  <div className="border-b border-stone-800 bg-stone-950/60 p-3.5 md:border-b-0 md:border-r">
                    <p className="mb-1 font-hud text-[10px] font-bold uppercase tracking-widest text-stone-400">
                      Regra Oficial (2018)
                    </p>
                    <p className="text-xs leading-relaxed text-stone-300">{entry.officialText}</p>
                  </div>
                  <div className="bg-cyan-950/20 p-3.5">
                    <p className="mb-1 font-hud text-[10px] font-bold uppercase tracking-widest text-cyan-300">
                      Unofficial Patch 3.2
                    </p>
                    <p className="text-xs font-medium leading-relaxed text-cyan-50">
                      {entry.up32Text}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* SEÇÃO 2: 8 DEUSES ATIVOS EM MESSENIA */}
      {section === 'gods' && (
        <div className="grid gap-3 md:grid-cols-2">
          {UP32_ACTIVE_GODS.map((god) => {
            const theme = MONUMENT_THEME[god.godId];
            return (
              <article
                key={god.godId}
                className={`rounded-2xl border bg-gradient-to-br p-4 ${theme.gradient} ${theme.border}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-xl font-bold uppercase text-[#F0CC7B]">
                      <span className="mr-1.5">{theme.glyph}</span>
                      {god.name}
                    </h3>
                    <p className="text-[11px] text-stone-300">
                      Ideal: <strong>{god.recommendedPlayers}</strong> · Complexidade:{' '}
                      <strong>{god.complexity}</strong>
                    </p>
                  </div>
                  <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${theme.badge}`}>
                    {god.pairedModules}
                  </span>
                </div>

                <div className="mt-3 space-y-2 text-xs text-stone-200">
                  <p>
                    <strong className="text-[#F0CC7B]">Setup:</strong> {god.setupRule}
                  </p>
                  <p>
                    <strong className="text-cyan-300">Prayer:</strong> {god.prayerRule}
                  </p>
                  <ul className="space-y-1 border-t border-white/10 pt-2 text-[11px] text-stone-300">
                    {god.keyMechanics.map((m) => (
                      <li key={m}>• {m}</li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* SEÇÃO 3: CARTAS REMOVIDAS + NÍVEIS L1/L2/L3 DOS MONSTROS */}
      {section === 'removals' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="hellas-panel space-y-3 rounded-2xl p-4">
            <h3 className="flex items-center gap-2 font-display text-xl font-bold uppercase text-rose-300">
              <ShieldOff className="h-5 w-5" />
              Cartas Removidas da Caixa no UP 3.2
            </h3>
            <div>
              <p className="mb-1.5 font-hud text-xs font-bold uppercase text-[#F0CC7B]">
                4 Neutral Artifacts Removidos
              </p>
              <div className="flex flex-wrap gap-1.5">
                {UP32_REMOVED_ARTIFACTS.map((art) => (
                  <span
                    key={art}
                    className="rounded-lg border border-rose-500/40 bg-rose-950/40 px-2.5 py-1 text-xs font-semibold text-rose-100"
                  >
                    ✕ {art}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-1.5 font-hud text-xs font-bold uppercase text-[#F0CC7B]">
                21 Blessings Removidos (3 por Deus)
              </p>
              <div className="space-y-2 text-xs">
                {Object.entries(UP32_REMOVED_BLESSINGS).map(([godId, cards]) => (
                  <div
                    key={godId}
                    className="rounded-xl border border-stone-800 bg-[#0d1014] px-3 py-2"
                  >
                    <span className="font-display text-sm font-bold uppercase text-amber-300">
                      {godId}:
                    </span>{' '}
                    <span className="text-stone-300">{cards.join(' · ')}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="hellas-panel space-y-3 rounded-2xl p-4">
            <h3 className="flex items-center gap-2 font-display text-xl font-bold uppercase text-orange-300">
              <LohMonsterIcon className="h-5 w-5" />
              Classificação de Monstros (Níveis 1, 2 e 3)
            </h3>
            <p className="text-xs text-stone-300">
              Escolha 2 bandejas de cada Nível (ou 3 de Nível 3 em 6 jogadores) e organize em 3
              colunas. As cartas do <strong>UP Events Deck</strong> (integradas na mesa!) colocam
              (<code>PLACE</code>) e ativam (<code>ACTIVATE</code>) por Nível.
            </p>
            {([1, 2, 3] as const).map((lvl) => {
              const list = Object.entries(UP32_MONSTER_LEVELS)
                .filter(([, l]) => l === lvl)
                .map(([id]) => id);
              return (
                <div
                  key={lvl}
                  className="rounded-xl border border-orange-500/35 bg-orange-950/20 p-3"
                >
                  <p className="font-display text-lg font-bold uppercase text-[#F0CC7B]">
                    Nível {lvl} ({lvl === 1 ? 'I' : lvl === 2 ? 'II' : 'III'})
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {list.map((m) => (
                      <span
                        key={m}
                        className="inline-flex items-center gap-1 rounded-md border border-orange-400/40 bg-[#120d0c] px-2.5 py-1 text-xs font-semibold uppercase text-orange-100"
                      >
                        <LohBattleIcon className="h-3 w-3 text-orange-400" />
                        {m}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}

            <div className="rounded-xl border border-cyan-500/35 bg-cyan-950/20 p-3 text-xs text-cyan-100">
              <Sparkles className="mr-1 inline h-4 w-4 text-cyan-300" />
              <strong>Prioridade de Ativação UP 3.2:</strong> 1º Region Attack (se aplicável) → 2º
              Stomp (move a vizinha c/ Hoplite e mata 1) → 3º Move (vizinha qualquer).
            </div>
          </div>
        </div>
      )}

      {/* SEÇÃO 4: TEACHING MODE UP 3.2 */}
      {section === 'teaching' && (
        <ModeTeachingPanel initialModeId="competitive-up32" allowSwitchMode={false} />
      )}
    </div>
  );
}
