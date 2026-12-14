import { useMemo, useState } from 'react';
import { queryCompendium } from '../../../controllers/competitiveController';
import { Search, BookOpen, GraduationCap, Skull, Shield, Landmark, HelpCircle } from 'lucide-react';

type CompendiumTab = 'heroes' | 'monsters' | 'monuments' | 'combat' | 'faq' | 'teaching';

export function CompendiumPanel() {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<CompendiumTab>('faq');
  const [activeTeachingStep, setActiveTeachingStep] = useState<number>(1);

  const results = useMemo(() => queryCompendium(query), [query]);

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar offline: Leonidas, Medusa, King of Kings, Fortify, Helena, Phalanx..."
          className="min-h-[46px] w-full rounded-xl border border-slate-700 bg-[#151922] pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-[#C89B54] focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap gap-1.5">
        {(
          [
            { id: 'faq', label: `Multi FAQ (${results.faqs.length})`, icon: HelpCircle },
            { id: 'teaching', label: `Teaching (${results.teachingChapters.length})`, icon: GraduationCap },
            { id: 'heroes', label: `Heróis (${results.heroes.length})`, icon: Shield },
            { id: 'monsters', label: `Monstros (${results.monsters.length})`, icon: Skull },
            { id: 'monuments', label: `Monumentos (${results.monuments.length})`, icon: Landmark },
            { id: 'combat', label: `Combate (${results.combatCards.length})`, icon: BookOpen },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition ${
              tab === id
                ? 'bg-[#C89B54] text-[#0C0E13]'
                : 'border border-slate-800 bg-[#151922] text-slate-300 hover:border-slate-600'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'faq' && (
        <div className="space-y-2.5">
          {results.faqs.map((faq) => (
            <article key={faq.id} className="rounded-xl border border-slate-800 bg-[#151922] p-4">
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="rounded bg-slate-800 px-2 py-0.5 font-hud text-[11px] uppercase text-cyan-300">
                  {faq.category}
                </span>
                <span className="text-[11px] text-slate-500">{faq.sourceRef}</span>
              </div>
              <h3 className="text-sm font-bold text-[#E6C27A]">{faq.question}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{faq.answer}</p>
            </article>
          ))}
        </div>
      )}

      {tab === 'teaching' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {results.teachingChapters.map((ch) => (
              <button
                key={ch.step}
                type="button"
                onClick={() => setActiveTeachingStep(ch.step)}
                className={`min-h-[38px] rounded-lg px-3 font-hud text-xs font-bold ${
                  activeTeachingStep === ch.step
                    ? 'bg-cyan-400 text-[#0C0E13]'
                    : 'border border-slate-700 bg-slate-900 text-slate-300'
                }`}
              >
                Cap. {ch.step}
              </button>
            ))}
          </div>

          {results.teachingChapters
            .filter((ch) => (query ? true : ch.step === activeTeachingStep))
            .map((ch) => (
              <article
                key={ch.step}
                className="rounded-2xl border border-cyan-500/30 bg-[#151922] p-5"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-hud text-xs font-bold uppercase tracking-wider text-cyan-300">
                    Capítulo {ch.step} · ~{ch.durationMin} min
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#E6C27A]">{ch.title}</h3>
                <p className="mt-1 text-sm text-slate-200">{ch.summary}</p>
                <ul className="mt-3 space-y-1.5 text-xs text-slate-300">
                  {ch.bulletPoints.map((pt) => (
                    <li key={pt}>• {pt}</li>
                  ))}
                </ul>
                <p className="mt-4 rounded-xl border border-[#C89B54]/30 bg-[#C89B54]/10 p-3 text-xs text-amber-200">
                  <strong>Dica de mesa:</strong> {ch.tableTip}
                </p>
              </article>
            ))}
        </div>
      )}

      {tab === 'heroes' && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {results.heroes.map((hero) => (
            <article
              key={hero.id}
              className={`rounded-2xl border p-4 ${
                hero.id === 'leonidas'
                  ? 'border-[#E6C27A]/70 bg-[#1B1F2A]'
                  : 'border-slate-800 bg-[#151922]'
              }`}
            >
              <div className="mb-2 flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-[#E6C27A]">
                  {hero.name} {hero.ptBrName && hero.ptBrName !== hero.name ? `(${hero.ptBrName})` : ''}
                </h3>
                <span className="rounded bg-slate-800 px-2 py-0.5 font-hud text-[11px] uppercase text-cyan-300">
                  {hero.source}
                </span>
              </div>
              <p className="text-xs font-semibold uppercase text-[#C89B54]">Special Ability</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-200">{hero.specialAbility}</p>
              <p className="mt-2.5 text-xs font-semibold uppercase text-slate-400">Starting Bonus</p>
              <p className="mt-0.5 text-xs text-slate-300">{hero.startingBonus}</p>
              {hero.errataNote && (
                <p className="mt-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-2 text-[11px] text-amber-200">
                  <strong>Errata:</strong> {hero.errataNote}
                </p>
              )}
            </article>
          ))}
        </div>
      )}

      {tab === 'monsters' && (
        <div className="grid gap-3 sm:grid-cols-2">
          {results.monsters.map((m) => (
            <article key={m.id} className="rounded-2xl border border-slate-800 bg-[#151922] p-4">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-rose-300">
                  {m.name} {m.ptBrName && m.ptBrName !== m.name ? `(${m.ptBrName})` : ''}
                </h3>
                <span className="rounded bg-rose-950/60 px-2 py-0.5 font-hud text-xs font-bold text-rose-200">
                  {m.woundsToKill} Wounds · {m.source}
                </span>
              </div>
              <p className="text-xs text-slate-200">
                <strong className="text-rose-300">Special Attack:</strong> {m.specialAttack}
              </p>
              <p className="mt-1 text-xs text-slate-300">
                <strong className="text-amber-300">Region Attack:</strong> {m.regionAttack}
              </p>
              {m.passive && (
                <p className="mt-1 text-xs text-cyan-200">
                  <strong>Passiva:</strong> {m.passive}
                </p>
              )}
              <p className="mt-2 text-[11px] text-[#E6C27A]">
                <strong>Recompensa:</strong> {m.rewardArtifact}
              </p>
            </article>
          ))}
        </div>
      )}

      {tab === 'monuments' && (
        <div className="grid gap-3 sm:grid-cols-2">
          {results.monuments.map((mon) => (
            <article key={mon.id} className="rounded-2xl border border-slate-800 bg-[#151922] p-4">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="font-display text-base font-bold text-[#E6C27A]">{mon.name}</h3>
                <span className="rounded bg-slate-800 px-2 py-0.5 font-hud text-[11px] uppercase text-cyan-300">
                  {mon.defaultRegion} · {mon.godArtifact}
                </span>
              </div>
              <ul className="space-y-1 text-xs text-slate-300">
                {mon.levels.map((lv) => (
                  <li key={lv.level}>
                    <strong className="text-[#E6C27A]">{lv.title}:</strong> {lv.effect}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}

      {tab === 'combat' && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {results.combatCards.map((card) => (
            <article key={card.id} className="rounded-xl border border-slate-800 bg-[#151922] p-3.5">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-white">
                  {card.name} {card.ptBrName ? `(${card.ptBrName})` : ''}
                </h3>
                <span className="font-hud text-sm font-bold text-[#E6C27A]">
                  Força {card.strength}{' '}
                  {card.casualties > 0 ? `· ${'☠'.repeat(card.casualties)}` : ''}
                </span>
              </div>
              <p className="text-xs text-slate-200">
                <strong>Batalha:</strong> {card.battleEffect}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                <strong>Caçada ({card.weapon}):</strong> {card.huntEffect}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
