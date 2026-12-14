import { useMemo, useState } from 'react';
import { queryCompendium, WEAPON_LABELS } from '../../../controllers/competitiveController';
import {
  getHeroArtPath,
  getMonsterArtPath,
  HERO_THEME,
  MONUMENT_THEME,
  RetailAbilityBox,
  WeaponIcon,
  WoundRewardBadge,
} from './HellasArtwork';
import { Search, BookOpen, GraduationCap, Skull, Shield, Landmark, HelpCircle } from 'lucide-react';

type CompendiumTab = 'heroes' | 'monsters' | 'monuments' | 'combat' | 'faq' | 'teaching';

export function CompendiumPanel() {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<CompendiumTab>('monsters');
  const [activeTeachingStep, setActiveTeachingStep] = useState<number>(1);

  const results = useMemo(() => queryCompendium(query), [query]);

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#D4A14A]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar offline: Leonidas, Medusa, King of Kings, Fortify, Helena, Phalanx..."
          className="min-h-[46px] w-full rounded-xl border border-[#D4A14A]/40 bg-[#18120f] pl-10 pr-4 text-sm text-white placeholder:text-stone-500 focus:border-[#F0CC7B] focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap gap-1.5">
        {(
          [
            { id: 'monsters', label: `Monstros (${results.monsters.length})`, icon: Skull },
            { id: 'heroes', label: `Heróis (${results.heroes.length})`, icon: Shield },
            { id: 'monuments', label: `Monumentos (${results.monuments.length})`, icon: Landmark },
            { id: 'combat', label: `Combate (${results.combatCards.length})`, icon: BookOpen },
            { id: 'faq', label: `Multi FAQ (${results.faqs.length})`, icon: HelpCircle },
            {
              id: 'teaching',
              label: `Teaching (${results.teachingChapters.length})`,
              icon: GraduationCap,
            },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold transition ${
              tab === id ? 'hellas-btn-gold' : 'hellas-panel text-stone-300 hover:border-[#F0CC7B]/60'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'monsters' && (
        <div className="grid gap-4 sm:grid-cols-2">
          {results.monsters.map((m) => (
            <article key={m.id} className="loh-monster-frame overflow-hidden rounded-xl">
              <div className="relative h-44 overflow-hidden border-b border-orange-500/40 bg-[#090b0e]">
                <img
                  src={getMonsterArtPath(m.id)}
                  alt={m.name}
                  className="h-full w-full object-cover object-center"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#120d0d] via-transparent to-black/30" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-3">
                  <h3 className="font-display text-2xl font-bold uppercase text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
                    {m.name} {m.ptBrName && m.ptBrName !== m.name ? `(${m.ptBrName})` : ''}
                  </h3>
                  <span className="rounded border border-orange-400/60 bg-black/80 px-2 py-0.5 font-hud text-sm font-bold uppercase text-orange-200">
                    {m.woundsToKill} Ferimentos · {m.source}
                  </span>
                </div>
              </div>

              <div className="p-4">
                {/* Trilha visual real de armas & recompensas do Monstro */}
                <div className="mb-3 flex flex-wrap gap-1.5">
                  {m.woundSlots.map((slot) => (
                    <span
                      key={slot.id}
                      className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-semibold ${
                        slot.reward === 'priest'
                          ? 'border-sky-400/55 bg-sky-950/65 text-sky-200'
                          : slot.reward === 'artifact'
                            ? 'border-amber-400/65 bg-amber-950/65 text-amber-200'
                            : 'border-stone-700 bg-[#0d1014] text-stone-300'
                      }`}
                    >
                      <WeaponIcon weapon={slot.weapon} className="h-3.5 w-3.5" />
                      {WEAPON_LABELS[slot.weapon]}
                      {slot.reward !== 'none' && <WoundRewardBadge reward={slot.reward} />}
                    </span>
                  ))}
                </div>

                <p className="font-rules text-xs text-stone-200">
                  <strong className="text-orange-400">SPECIAL ATTACK:</strong> {m.specialAttack}
                </p>
                <p className="font-rules mt-1 text-xs text-stone-300">
                  <strong className="text-amber-300">REGION ATTACK:</strong> {m.regionAttack}
                </p>
                {m.passive && (
                  <p className="font-rules mt-1 text-xs text-cyan-200">
                    <strong>PASSIVA:</strong> {m.passive}
                  </p>
                )}
                <p className="mt-2.5 border-t border-stone-800 pt-2 font-display text-sm font-semibold uppercase tracking-wider text-[#F0CC7B]">
                  Recompensa de Abate: {m.rewardArtifact}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}

      {tab === 'heroes' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.heroes.map((hero) => {
            const theme = HERO_THEME[hero.id];
            return (
              <article
                key={hero.id}
                className={`hellas-panel overflow-hidden rounded-xl border ${theme.ring}`}
              >
                <div className="relative h-36 overflow-hidden border-b border-stone-700/80 bg-[#090b0e]">
                  <img
                    src={getHeroArtPath(hero.id)}
                    alt={hero.name}
                    className="h-full w-full object-cover object-center"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0c0e11] via-transparent to-black/25" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-3">
                    <div>
                      <p className="font-hud text-[11px] font-bold uppercase tracking-widest text-cyan-300">
                        {theme.title} · {hero.source}
                      </p>
                      <h3 className="font-display text-3xl font-bold uppercase text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
                        {hero.name}
                      </h3>
                    </div>
                    {hero.id === 'leonidas' && (
                      <img
                        src="./game-art/heroes/leonidas-mini.webp"
                        alt="Miniatura Leonidas"
                        className="h-14 w-14 rounded-lg border border-[#F0CC7B]/60 object-cover shadow-lg"
                      />
                    )}
                  </div>
                </div>

                <div className="space-y-2.5 p-3.5">
                  <RetailAbilityBox title="Special Ability">{hero.specialAbility}</RetailAbilityBox>
                  <RetailAbilityBox title="Starting Bonus">{hero.startingBonus}</RetailAbilityBox>
                  {hero.errataNote && (
                    <p className="font-rules rounded-lg border border-amber-400/40 bg-amber-950/35 p-2 text-[11px] text-amber-200">
                      <strong>Errata:</strong> {hero.errataNote}
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {tab === 'monuments' && (
        <div className="grid gap-3 sm:grid-cols-2">
          {results.monuments.map((mon) => {
            const theme = MONUMENT_THEME[mon.id];
            return (
              <article
                key={mon.id}
                className={`rounded-2xl border bg-gradient-to-br p-4 shadow-lg ${theme.gradient} ${theme.border}`}
              >
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-[#FAF2E1]">
                    <span className="mr-1.5">{theme.glyph}</span>
                    {mon.name}
                  </h3>
                  <span className={`rounded-full border px-2.5 py-0.5 font-hud text-[11px] font-bold uppercase ${theme.badge}`}>
                    {mon.defaultRegion} · {mon.godArtifact}
                  </span>
                </div>
                <ul className="space-y-1.5 text-xs text-stone-200">
                  {mon.levels.map((lv) => (
                    <li key={lv.level}>
                      <strong className="text-[#F0CC7B]">{lv.title}:</strong> {lv.effect}
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      )}

      {tab === 'combat' && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {results.combatCards.map((card) => (
            <article key={card.id} className="hellas-panel rounded-xl p-3.5">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-[#FAF2E1]">
                  {card.name} {card.ptBrName ? `(${card.ptBrName})` : ''}
                </h3>
                <span className="rounded-md bg-[#D4A14A]/20 px-2 py-0.5 font-hud text-sm font-bold text-[#F0CC7B]">
                  {card.strength}{' '}
                  {card.casualties > 0 ? `· ${'☠'.repeat(card.casualties)}` : ''}
                </span>
              </div>
              <p className="text-xs text-stone-200">
                <strong className="text-amber-300">Batalha:</strong> {card.battleEffect}
              </p>
              <p className="mt-1 text-[11px] text-stone-400">
                <strong className="text-cyan-300">Caçada ({card.weapon}):</strong> {card.huntEffect}
              </p>
            </article>
          ))}
        </div>
      )}

      {tab === 'faq' && (
        <div className="space-y-2.5">
          {results.faqs.map((faq) => (
            <article key={faq.id} className="hellas-panel rounded-xl p-4">
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="rounded bg-amber-500/20 px-2 py-0.5 font-hud text-[11px] font-bold uppercase text-[#F0CC7B]">
                  {faq.category}
                </span>
                <span className="text-[11px] text-stone-400">{faq.sourceRef}</span>
              </div>
              <h3 className="text-sm font-bold text-[#FAF2E1]">{faq.question}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-300">{faq.answer}</p>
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
                    ? 'hellas-btn-gold'
                    : 'hellas-panel text-stone-300'
                }`}
              >
                Cap. {ch.step}
              </button>
            ))}
          </div>

          {results.teachingChapters
            .filter((ch) => (query ? true : ch.step === activeTeachingStep))
            .map((ch) => (
              <article key={ch.step} className="hellas-panel rounded-2xl border-cyan-500/40 p-5">
                <span className="font-hud text-xs font-bold uppercase tracking-wider text-cyan-300">
                  Capítulo {ch.step} · ~{ch.durationMin} min
                </span>
                <h3 className="mt-1 font-display text-lg font-bold text-[#F0CC7B]">{ch.title}</h3>
                <p className="mt-1 text-sm text-stone-200">{ch.summary}</p>
                <ul className="mt-3 space-y-1.5 text-xs text-stone-300">
                  {ch.bulletPoints.map((pt) => (
                    <li key={pt}>• {pt}</li>
                  ))}
                </ul>
                <p className="mt-4 rounded-xl border border-[#D4A14A]/40 bg-[#D4A14A]/15 p-3 text-xs text-amber-100">
                  <strong>Dica de mesa:</strong> {ch.tableTip}
                </p>
              </article>
            ))}
        </div>
      )}
    </div>
  );
}
