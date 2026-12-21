import { useMemo, useState } from 'react';
import type { ArmyUpgradeSpec, ArtifactSpec, BlessingSpec } from '../../../models/entities';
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
import { ModeTeachingPanel } from './ModeTeachingPanel';
import { EntitySpotlightModal, type SpotlightTarget } from './EntitySpotlightModal';
import {
  BookOpen,
  Compass,
  Gem,
  GraduationCap,
  HelpCircle,
  Landmark,
  Maximize2,
  Search,
  Shield,
  Skull,
  Sparkles,
  Wrench,
} from 'lucide-react';

type CompendiumTab =
  | 'heroes'
  | 'monsters'
  | 'monuments'
  | 'combat'
  | 'blessings'
  | 'artifacts'
  | 'quests'
  | 'upgrades'
  | 'faq'
  | 'teaching';

const BLESSING_GOD_FILTERS: readonly { id: 'all' | BlessingSpec['god']; label: string }[] = [
  { id: 'all', label: 'Todos Deuses' },
  { id: 'zeus', label: 'Zeus' },
  { id: 'athena', label: 'Athena' },
  { id: 'hermes', label: 'Hermes' },
  { id: 'poseidon', label: 'Poseidon' },
  { id: 'hades', label: 'Hades' },
  { id: 'hephaestus', label: 'Hephaestus' },
  { id: 'apollo', label: 'Apollo' },
];

const ARTIFACT_CAT_FILTERS: readonly { id: 'all' | ArtifactSpec['category']; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'god', label: 'God Artifacts (8)' },
  { id: 'neutral', label: 'Neutral Artifacts' },
  { id: 'monster', label: 'Monster Artifacts' },
];

const UPGRADE_CAT_FILTERS: readonly { id: 'all' | ArmyUpgradeSpec['category']; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'army-upgrade', label: 'Army Upgrades' },
  { id: 'construct', label: 'Constructs (Orichalkum)' },
  { id: 'muse', label: 'Apollo Muses' },
  { id: 'training', label: "Chiron's Training" },
  { id: 'terrain', label: 'Terrain 3D' },
];

export function CompendiumPanel() {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<CompendiumTab>('monsters');
  const [blessingGodFilter, setBlessingGodFilter] = useState<'all' | BlessingSpec['god']>('all');
  const [hideRemovedUp32, setHideRemovedUp32] = useState(false);
  const [artifactCatFilter, setArtifactCatFilter] = useState<'all' | ArtifactSpec['category']>('all');
  const [upgradeCatFilter, setUpgradeCatFilter] = useState<'all' | ArmyUpgradeSpec['category']>('all');
  const [spotlight, setSpotlight] = useState<SpotlightTarget | null>(null);

  const results = useMemo(() => queryCompendium(query), [query]);

  const filteredBlessings = useMemo(
    () =>
      results.blessings.filter(
        (b) =>
          (blessingGodFilter === 'all' || b.god === blessingGodFilter) &&
          (!hideRemovedUp32 || !b.removedInUp32),
      ),
    [results.blessings, blessingGodFilter, hideRemovedUp32],
  );

  const filteredArtifacts = useMemo(
    () =>
      results.artifacts.filter(
        (a) =>
          (artifactCatFilter === 'all' || a.category === artifactCatFilter) &&
          (!hideRemovedUp32 || !a.removedInUp32),
      ),
    [results.artifacts, artifactCatFilter, hideRemovedUp32],
  );

  const filteredUpgrades = useMemo(
    () =>
      results.armyUpgrades.filter(
        (u) => upgradeCatFilter === 'all' || u.category === upgradeCatFilter,
      ),
    [results.armyUpgrades, upgradeCatFilter],
  );

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#D4A14A]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar offline: Leonidas, Medusa, Thunder of Zeus, Golden Fleece, Armory, Automaton, Phalanx..."
          className="min-h-[46px] w-full rounded-xl border border-[#D4A14A]/40 bg-[#18120f] pl-10 pr-4 text-sm text-white placeholder:text-stone-500 focus:border-[#F0CC7B] focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap gap-1.5">
        {(
          [
            { id: 'monsters', label: `Monstros (${results.monsters.length})`, icon: Skull },
            { id: 'heroes', label: `Heróis (${results.heroes.length})`, icon: Shield },
            { id: 'monuments', label: `Monumentos (${results.monuments.length})`, icon: Landmark },
            { id: 'blessings', label: `Blessings (${results.blessings.length})`, icon: Sparkles },
            { id: 'artifacts', label: `Artifacts (${results.artifacts.length})`, icon: Gem },
            { id: 'quests', label: `Quests (${results.quests.length})`, icon: Compass },
            { id: 'upgrades', label: `Upgrades (${results.armyUpgrades.length})`, icon: Wrench },
            { id: 'combat', label: `Combate (${results.combatCards.length})`, icon: BookOpen },
            { id: 'faq', label: `Multi FAQ (${results.faqs.length})`, icon: HelpCircle },
            {
              id: 'teaching',
              label: 'Teaching (6 Modos)',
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
          {results.monsters.map((m, idx) => (
            <article key={m.id} className="loh-monster-frame overflow-hidden rounded-xl">
              <div className="relative h-44 overflow-hidden border-b border-orange-500/40 bg-[#090b0e]">
                <img
                  src={getMonsterArtPath(m.id)}
                  alt={m.name}
                  className="h-full w-full object-cover object-center"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#120d0d] via-transparent to-black/30" />
                <button
                  type="button"
                  onClick={() =>
                    setSpotlight({ kind: 'monster', items: results.monsters, index: idx })
                  }
                  className="absolute right-2.5 top-2.5 inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#F0CC7B]/65 bg-black/75 px-2.5 text-[11px] font-bold text-[#F0CC7B] backdrop-blur hover:bg-amber-950/85"
                  title="Abrir Ficha em Tela Cheia (Modo Mesa/Tablet)"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  Modo Mesa
                </button>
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
          {results.heroes.map((hero, idx) => {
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
                  <button
                    type="button"
                    onClick={() =>
                      setSpotlight({ kind: 'hero', items: results.heroes, index: idx })
                    }
                    className="absolute right-2 top-2 inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-cyan-400/60 bg-black/75 px-2 text-[10px] font-bold text-cyan-200 backdrop-blur hover:bg-cyan-950/85"
                    title="Abrir Ficha do Herói em Tela Cheia (Modo Mesa/Tablet)"
                  >
                    <Maximize2 className="h-3 w-3" />
                    Zoom
                  </button>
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

      {tab === 'blessings' && (
        <div className="space-y-3">
          <div className="hellas-panel flex flex-wrap items-center justify-between gap-2 rounded-xl p-3 text-xs">
            <div className="flex flex-wrap gap-1">
              {BLESSING_GOD_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setBlessingGodFilter(f.id)}
                  className={`min-h-[32px] rounded-lg border px-2.5 text-[11px] font-bold ${
                    blessingGodFilter === f.id
                      ? 'hellas-btn-gold'
                      : 'border-stone-700 bg-[#0d1014] text-stone-300'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-cyan-200">
              <input
                type="checkbox"
                checked={hideRemovedUp32}
                onChange={(e) => setHideRemovedUp32(e.target.checked)}
              />
              Ocultar removidas no UP 3.2
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredBlessings.map((b) => {
              const godTheme = MONUMENT_THEME[b.god];
              return (
                <article
                  key={b.id}
                  className={`hellas-panel rounded-xl border p-3.5 text-xs ${
                    b.removedInUp32 ? 'border-rose-500/45' : godTheme.border
                  }`}
                >
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1.5">
                    <span
                      className={`rounded-full border px-2 py-0.5 font-hud text-[10px] font-bold uppercase ${godTheme.badge}`}
                    >
                      {godTheme.glyph} {b.god}
                    </span>
                    <div className="flex items-center gap-1">
                      <span className="rounded bg-stone-800 px-1.5 py-0.5 text-[10px] uppercase text-stone-300">
                        {b.source}
                      </span>
                      {b.removedInUp32 && (
                        <span className="rounded bg-rose-950/90 px-1.5 py-0.5 text-[10px] font-bold uppercase text-rose-200">
                          Off UP 3.2
                        </span>
                      )}
                    </div>
                  </div>
                  <h3 className="font-display text-lg font-bold uppercase text-[#FAF2E1]">
                    {b.name}
                  </h3>
                  <p className="mt-1 leading-relaxed text-stone-200">{b.effect}</p>
                  {b.up32Note && (
                    <p className="mt-1.5 text-[10px] text-rose-300">⚠ {b.up32Note}</p>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'artifacts' && (
        <div className="space-y-3">
          <div className="hellas-panel flex flex-wrap items-center justify-between gap-2 rounded-xl p-3 text-xs">
            <div className="flex flex-wrap gap-1">
              {ARTIFACT_CAT_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setArtifactCatFilter(f.id)}
                  className={`min-h-[32px] rounded-lg border px-2.5 text-[11px] font-bold ${
                    artifactCatFilter === f.id
                      ? 'hellas-btn-gold'
                      : 'border-stone-700 bg-[#0d1014] text-stone-300'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-cyan-200">
              <input
                type="checkbox"
                checked={hideRemovedUp32}
                onChange={(e) => setHideRemovedUp32(e.target.checked)}
              />
              Ocultar removidos no UP 3.2
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredArtifacts.map((art) => (
              <article
                key={art.id}
                className={`hellas-panel rounded-xl border p-3.5 text-xs ${
                  art.removedInUp32
                    ? 'border-rose-500/45'
                    : art.category === 'god'
                      ? 'border-[#F0CC7B]/55'
                      : art.category === 'monster'
                        ? 'border-orange-500/45'
                        : 'border-cyan-500/40'
                }`}
              >
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1">
                  <span className="rounded bg-amber-500/20 px-2 py-0.5 font-hud text-[10px] font-bold uppercase text-[#F0CC7B]">
                    {art.category === 'god'
                      ? 'God Artifact'
                      : art.category === 'monster'
                        ? 'Monster Artifact'
                        : 'Neutral Artifact'}
                  </span>
                  <div className="flex items-center gap-1">
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                        art.reusable
                          ? 'bg-emerald-950/80 text-emerald-200'
                          : 'bg-stone-800 text-stone-300'
                      }`}
                    >
                      {art.reusable ? 'Recarregável' : 'Uso Único'}
                    </span>
                    {art.removedInUp32 && (
                      <span className="rounded bg-rose-950/90 px-1.5 py-0.5 text-[10px] font-bold uppercase text-rose-200">
                        Off UP 3.2
                      </span>
                    )}
                  </div>
                </div>
                <h3 className="font-display text-lg font-bold uppercase text-white">{art.name}</h3>
                <p className="text-[11px] font-semibold text-cyan-300">Origem: {art.origin}</p>
                <p className="mt-1.5 leading-relaxed text-stone-200">{art.effect}</p>
              </article>
            ))}
          </div>
        </div>
      )}

      {tab === 'quests' && (
        <div className="grid gap-3 sm:grid-cols-2">
          {results.quests.map((qt) => (
            <article
              key={qt.id}
              className="hellas-panel rounded-xl border border-amber-400/35 p-4 text-xs"
            >
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1.5">
                <span className="rounded bg-amber-500/20 px-2 py-0.5 font-hud text-[10px] font-bold uppercase text-[#F0CC7B]">
                  {qt.region}
                </span>
                <span className="rounded bg-stone-800 px-2 py-0.5 text-[10px] font-bold uppercase text-stone-300">
                  {qt.source}
                </span>
              </div>
              <h3 className="font-display text-xl font-bold uppercase text-white">{qt.name}</h3>
              {qt.up32AltRegion && (
                <p className="mt-0.5 text-[11px] font-semibold text-cyan-300">
                  Região alternativa UP 3.2: {qt.up32AltRegion}
                </p>
              )}
              <p className="mt-1.5 text-stone-300">
                <strong className="text-amber-300">Requisitos:</strong> {qt.requirements}
              </p>
              <p className="mt-1 text-stone-100">
                <strong className="text-emerald-300">Recompensa:</strong> {qt.reward}
              </p>
              {qt.tableNote && (
                <p className="mt-1.5 rounded border border-cyan-500/35 bg-cyan-950/25 px-2.5 py-1 text-[11px] text-cyan-100">
                  {qt.tableNote}
                </p>
              )}
            </article>
          ))}
        </div>
      )}

      {tab === 'upgrades' && (
        <div className="space-y-3">
          <div className="hellas-panel flex flex-wrap gap-1 rounded-xl p-3 text-xs">
            {UPGRADE_CAT_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setUpgradeCatFilter(f.id)}
                className={`min-h-[32px] rounded-lg border px-2.5 text-[11px] font-bold ${
                  upgradeCatFilter === f.id
                    ? 'hellas-btn-gold'
                    : 'border-stone-700 bg-[#0d1014] text-stone-300'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredUpgrades.map((u) => (
              <article
                key={u.id}
                className="hellas-panel rounded-xl border border-cyan-400/35 p-3.5 text-xs"
              >
                <div className="mb-1 flex items-center justify-between gap-1">
                  <span className="rounded bg-cyan-500/20 px-2 py-0.5 font-hud text-[10px] font-bold uppercase text-cyan-200">
                    {u.category}
                  </span>
                  <span className="rounded bg-stone-800 px-1.5 py-0.5 text-[10px] uppercase text-stone-300">
                    {u.source}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold uppercase text-[#F0CC7B]">
                  {u.name}
                </h3>
                <p className="text-[11px] font-semibold text-amber-200">{u.costOrTrigger}</p>
                <p className="mt-1.5 leading-relaxed text-stone-200">{u.effect}</p>
              </article>
            ))}
          </div>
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
        <ModeTeachingPanel initialModeId="agon-archons" allowSwitchMode={true} />
      )}

      {spotlight && (
        <EntitySpotlightModal
          target={spotlight}
          onNavigate={(nextIndex) =>
            setSpotlight((prev) => (prev ? { ...prev, index: nextIndex } : null))
          }
          onClose={() => setSpotlight(null)}
        />
      )}
    </div>
  );
}
