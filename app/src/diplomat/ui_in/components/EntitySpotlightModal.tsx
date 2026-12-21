import { useEffect } from 'react';
import type { HeroSpec, MonsterSpec } from '../../../models/entities';
import { UP32_MONSTER_LEVELS, WEAPON_LABELS } from '../../../controllers/competitiveController';
import {
  getHeroArtPath,
  getMonsterArtPath,
  HERO_THEME,
  WeaponIcon,
  WoundRewardBadge,
} from './HellasArtwork';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';

export type SpotlightTarget =
  | { readonly kind: 'monster'; readonly items: readonly MonsterSpec[]; readonly index: number }
  | { readonly kind: 'hero'; readonly items: readonly HeroSpec[]; readonly index: number };

interface EntitySpotlightModalProps {
  readonly target: SpotlightTarget;
  readonly onNavigate: (nextIndex: number) => void;
  readonly onClose: () => void;
}

export function EntitySpotlightModal({
  target,
  onNavigate,
  onClose,
}: EntitySpotlightModalProps) {
  const total = target.items.length;
  const safeIdx = Math.max(0, Math.min(total - 1, target.index));

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft' && total > 1) {
        onNavigate((safeIdx - 1 + total) % total);
      } else if (e.key === 'ArrowRight' && total > 1) {
        onNavigate((safeIdx + 1) % total);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, onNavigate, safeIdx, total]);

  if (total === 0) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-3 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Modo Mesa Fullscreen"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[94dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border-2 border-[#F0CC7B]/80 bg-[#0d1015] shadow-[0_0_60px_rgba(240,204,123,0.22)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Barra Superior Modo Mesa */}
        <div className="flex items-center justify-between gap-2 border-b border-stone-800 bg-[#090b0f] px-4 py-2.5">
          <span className="inline-flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-[0.22em] text-cyan-300">
            <Maximize2 className="h-4 w-4 text-[#F0CC7B]" />
            Modo Mesa / Tablet · {safeIdx + 1} / {total}
          </span>
          <div className="flex items-center gap-1.5">
            {total > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate((safeIdx - 1 + total) % total)}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-stone-700 bg-[#141922] px-2.5 text-xs font-bold text-stone-100 hover:border-[#F0CC7B]"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Anterior
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate((safeIdx + 1) % total)}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-stone-700 bg-[#141922] px-2.5 text-xs font-bold text-stone-100 hover:border-[#F0CC7B]"
                >
                  Próximo
                  <ChevronRight className="h-4 w-4" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-rose-500/60 bg-rose-950/60 px-3 text-xs font-bold text-rose-100 hover:bg-rose-900/70"
              aria-label="Fechar Modo Mesa"
            >
              <X className="h-4 w-4" />
              Fechar
            </button>
          </div>
        </div>

        {/* Conteúdo Rolável em Alto Contraste */}
        <div className="overflow-y-auto">
          {target.kind === 'monster' && (() => {
            const m = target.items[safeIdx];
            if (!m) return null;
            const upLvl = UP32_MONSTER_LEVELS[m.id];
            return (
              <div>
                <div className="relative h-56 w-full overflow-hidden border-b border-orange-500/50 bg-black sm:h-72">
                  <img
                    src={getMonsterArtPath(m.id)}
                    alt={m.name}
                    className="h-full w-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0d1015] via-[#0d1015]/35 to-black/30" />
                  <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-2 p-5">
                    <div>
                      <p className="font-hud text-xs font-bold uppercase tracking-[0.25em] text-orange-300">
                        Monstro Mítico · {m.source.toUpperCase()}
                        {upLvl ? ` · UP 3.2 NÍVEL ${upLvl}` : ''}
                      </p>
                      <h2 className="font-display text-4xl font-bold uppercase text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] sm:text-5xl">
                        {m.name} {m.ptBrName && m.ptBrName !== m.name ? `(${m.ptBrName})` : ''}
                      </h2>
                    </div>
                    <span className="rounded-xl border-2 border-orange-400/80 bg-black/85 px-4 py-1.5 font-hud text-xl font-bold uppercase text-orange-200">
                      {m.woundsToKill} Ferimentos
                    </span>
                  </div>
                </div>

                <div className="space-y-4 p-5 sm:p-6">
                  {/* Trilha gigante de armas & recompensas */}
                  <div>
                    <p className="mb-2 font-hud text-xs font-bold uppercase tracking-widest text-stone-400">
                      Trilha de Ferimentos &amp; Recompensas de Slot
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {m.woundSlots.map((slot, idx) => (
                        <span
                          key={slot.id}
                          className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-sm font-bold ${
                            slot.reward === 'priest'
                              ? 'border-sky-400 bg-sky-950/75 text-sky-100'
                              : slot.reward === 'artifact'
                                ? 'border-amber-400 bg-amber-950/75 text-amber-100'
                                : 'border-stone-700 bg-[#141922] text-stone-200'
                          }`}
                        >
                          <span className="font-hud text-xs opacity-70">#{idx + 1}</span>
                          <WeaponIcon weapon={slot.weapon} className="h-4 w-4" />
                          {WEAPON_LABELS[slot.weapon]}
                          {slot.reward !== 'none' && <WoundRewardBadge reward={slot.reward} />}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-orange-500/50 bg-orange-950/25 p-4">
                      <p className="font-display text-xl font-bold uppercase text-orange-300">
                        Special Attack (Contra-ataque na Hunt)
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-white sm:text-base">
                        {m.specialAttack}
                      </p>
                    </div>
                    <div className="rounded-xl border border-amber-400/50 bg-amber-950/25 p-4">
                      <p className="font-display text-xl font-bold uppercase text-[#F0CC7B]">
                        Region Attack (Ativação no Mapa)
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-white sm:text-base">
                        {m.regionAttack}
                      </p>
                    </div>
                  </div>

                  {m.passive && (
                    <div className="rounded-xl border border-cyan-400/50 bg-cyan-950/30 p-4">
                      <p className="font-display text-xl font-bold uppercase text-cyan-300">
                        Habilidade Passiva
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-cyan-50 sm:text-base">
                        {m.passive}
                      </p>
                    </div>
                  )}

                  <div className="rounded-xl border-2 border-[#F0CC7B]/65 bg-gradient-to-r from-amber-950/60 via-[#1d150c] to-amber-950/40 p-4">
                    <p className="font-hud text-xs font-bold uppercase tracking-widest text-amber-300">
                      Recompensa de Abate (Troféu + Artefato)
                    </p>
                    <p className="mt-0.5 font-display text-2xl font-bold uppercase text-[#FAF2E1]">
                      {m.rewardArtifact}
                    </p>
                  </div>
                </div>
              </div>
            );
          })()}

          {target.kind === 'hero' && (() => {
            const hero = target.items[safeIdx];
            if (!hero) return null;
            const theme = HERO_THEME[hero.id];
            return (
              <div>
                <div className="relative h-56 w-full overflow-hidden border-b border-[#D4A14A]/50 bg-black sm:h-72">
                  <img
                    src={getHeroArtPath(hero.id)}
                    alt={hero.name}
                    className="h-full w-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0d1015] via-[#0d1015]/35 to-black/25" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
                    <div>
                      <p className="font-hud text-xs font-bold uppercase tracking-[0.25em] text-cyan-300">
                        {theme.title} · {hero.source.toUpperCase()}
                      </p>
                      <h2 className="font-display text-4xl font-bold uppercase text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] sm:text-5xl">
                        {hero.name}
                      </h2>
                    </div>
                    {hero.id === 'leonidas' && (
                      <img
                        src="./game-art/heroes/leonidas-mini.webp"
                        alt="Miniatura Leonidas"
                        className="h-24 w-24 rounded-xl border-2 border-[#F0CC7B] object-cover shadow-2xl"
                      />
                    )}
                  </div>
                </div>

                <div className="space-y-4 p-5 sm:p-6">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-[#F0CC7B]/55 bg-amber-950/25 p-4">
                      <p className="font-display text-2xl font-bold uppercase text-[#F0CC7B]">
                        Special Ability
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-white sm:text-base">
                        {hero.specialAbility}
                      </p>
                    </div>
                    <div className="rounded-xl border border-cyan-400/50 bg-cyan-950/25 p-4">
                      <p className="font-display text-2xl font-bold uppercase text-cyan-300">
                        Starting Bonus
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-white sm:text-base">
                        {hero.startingBonus}
                      </p>
                    </div>
                  </div>

                  {hero.errataNote && (
                    <div className="rounded-xl border border-amber-400/60 bg-amber-950/40 p-4 text-sm text-amber-100">
                      <strong className="uppercase text-[#F0CC7B]">Errata Oficial:</strong>{' '}
                      {hero.errataNote}
                    </div>
                  )}
                  {hero.up32Note && (
                    <div className="rounded-xl border border-cyan-400/55 bg-cyan-950/35 p-4 text-sm text-cyan-100">
                      <strong className="uppercase text-cyan-300">Nota UP 3.2:</strong>{' '}
                      {hero.up32Note}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
}
