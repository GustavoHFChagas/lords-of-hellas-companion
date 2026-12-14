import type { HeroId, MonsterWeaponType, MonumentId, WoundRewardType } from '../../../models/entities';

export const MONUMENT_THEME: Readonly<
  Record<
    MonumentId,
    {
      readonly gradient: string;
      readonly border: string;
      readonly badge: string;
      readonly accentHex: string;
      readonly glyph: string;
    }
  >
> = {
  zeus: {
    gradient: 'from-red-950/90 via-[#2a1210] to-[#170d0c]',
    border: 'border-red-500/50',
    badge: 'bg-red-500/20 text-red-200 border-red-400/40',
    accentHex: '#EF4444',
    glyph: '⚡',
  },
  athena: {
    gradient: 'from-blue-950/90 via-[#101c33] to-[#0e121c]',
    border: 'border-blue-400/50',
    badge: 'bg-blue-500/20 text-blue-200 border-blue-400/40',
    accentHex: '#3B82F6',
    glyph: '🦉',
  },
  hermes: {
    gradient: 'from-amber-950/90 via-[#2c1f0e] to-[#17120c]',
    border: 'border-amber-400/50',
    badge: 'bg-amber-500/20 text-amber-200 border-amber-400/40',
    accentHex: '#F59E0B',
    glyph: '🪽',
  },
  poseidon: {
    gradient: 'from-cyan-950/90 via-[#0e2630] to-[#0b151a]',
    border: 'border-cyan-400/50',
    badge: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/40',
    accentHex: '#06B6D4',
    glyph: '🔱',
  },
  hades: {
    gradient: 'from-purple-950/90 via-[#241236] to-[#130c1c]',
    border: 'border-purple-400/50',
    badge: 'bg-purple-500/20 text-purple-200 border-purple-400/40',
    accentHex: '#A855F7',
    glyph: '☠',
  },
  hephaestus: {
    gradient: 'from-orange-950/90 via-[#2d180c] to-[#18100b]',
    border: 'border-orange-400/50',
    badge: 'bg-orange-500/20 text-orange-200 border-orange-400/40',
    accentHex: '#F97316',
    glyph: '⚒',
  },
  apollo: {
    gradient: 'from-yellow-950/90 via-[#2e230b] to-[#18130a]',
    border: 'border-yellow-400/50',
    badge: 'bg-yellow-500/20 text-yellow-200 border-yellow-400/40',
    accentHex: '#EAB308',
    glyph: '☀',
  },
  atlas: {
    gradient: 'from-stone-800/90 via-[#261f18] to-[#15110d]',
    border: 'border-amber-300/45',
    badge: 'bg-amber-400/15 text-amber-100 border-amber-300/40',
    accentHex: '#D4A14A',
    glyph: '◎',
  },
};

export const HERO_THEME: Readonly<
  Record<HeroId, { readonly ring: string; readonly bg: string; readonly title: string }>
> = {
  leonidas: {
    ring: 'border-red-500/80',
    bg: 'from-red-950/85 via-[#2a1210] to-[#150e0c]',
    title: 'Rei de Esparta',
  },
  achilles: {
    ring: 'border-amber-400/70',
    bg: 'from-amber-950/80 via-[#291d10] to-[#15100c]',
    title: 'Campeão dos Mirmidões',
  },
  heracles: {
    ring: 'border-orange-500/70',
    bg: 'from-orange-950/80 via-[#2a1810] to-[#150f0c]',
    title: 'Matador de Monstros',
  },
  perseus: {
    ring: 'border-sky-400/70',
    bg: 'from-sky-950/80 via-[#122030] to-[#0e131b]',
    title: 'Cavaleiro de Pégaso',
  },
  helena: {
    ring: 'border-violet-400/70',
    bg: 'from-violet-950/80 via-[#231533] to-[#130e1b]',
    title: 'Soberana de Hellas',
  },
  odysseus: {
    ring: 'border-cyan-400/70',
    bg: 'from-cyan-950/80 via-[#102530] to-[#0d1419]',
    title: 'Estrategista de Ítaca',
  },
  cleito: {
    ring: 'border-teal-400/70',
    bg: 'from-teal-950/80 via-[#0f2626] to-[#0c1516]',
    title: 'Guardiã de Atlântida',
  },
  cassandra: {
    ring: 'border-fuchsia-400/70',
    bg: 'from-fuchsia-950/80 via-[#28122d] to-[#140d17]',
    title: 'Oráculo de Tróia',
  },
  hector: {
    ring: 'border-yellow-500/70',
    bg: 'from-yellow-950/80 via-[#2a200e] to-[#16120c]',
    title: 'Defensor de Tróia',
  },
};

export function WeaponIcon({
  weapon,
  className = 'h-5 w-5',
}: {
  readonly weapon: MonsterWeaponType;
  readonly className?: string;
}) {
  switch (weapon) {
    case 'sword':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M19 3L9 13M19 3L15 11L9 13M19 3L11 7L9 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M7 11L13 17M8.5 15.5L4.5 19.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'spear':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M4 20L16 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M14 6L20 4L18 10L14 6Z" fill="currentColor" />
        </svg>
      );
    case 'axe':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M5 19L16 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M12 5C15 4 19 6 19 10C17 11 14 10 13 9L12 5Z" fill="currentColor" />
        </svg>
      );
    case 'mace':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M5 19L12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <circle cx="15.5" cy="8.5" r="3.5" fill="currentColor" />
          <path d="M15.5 3V5M21 8.5H19M19.5 4.5L18 6M19.5 12.5L18 11M11.5 4.5L13 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'bow':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M6 18C5 11 11 5 18 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M6 18L18 6" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 2" />
          <path d="M10 14L20 4M20 4H15.5M20 4V8.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'torch':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M8 20L12 12H15L11 20H8Z" fill="currentColor" opacity="0.85" />
          <path d="M13.5 3C16.5 6 17 8.5 15 11C13 11 10.5 9.5 11 6.5C11.5 5 12.5 4 13.5 3Z" fill="currentColor" />
        </svg>
      );
  }
}

export function WoundRewardBadge({ reward }: { readonly reward: WoundRewardType }) {
  if (reward === 'priest') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-sky-400/60 bg-sky-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-sky-200">
        ☥ +1 Priest
      </span>
    );
  }
  if (reward === 'artifact') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/70 bg-amber-500/25 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-200">
        ◎ +1 Artifact
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-stone-700 bg-stone-900/70 px-2 py-0.5 text-[10px] text-stone-400">
      Ferimento
    </span>
  );
}

export function getHeroArtPath(heroId: HeroId): string {
  return `./game-art/heroes/${heroId}.webp`;
}

export function getMonsterArtPath(monsterId: string): string {
  return `./game-art/monsters/${monsterId}.webp`;
}

export function HeroCrest({ heroId }: { readonly heroId: HeroId }) {
  const palette = HERO_THEME[heroId];
  return (
    <div
      className={`h-11 w-16 shrink-0 overflow-hidden rounded-md border bg-[#0b0d10] shadow-md ${palette.ring}`}
    >
      <img
        src={getHeroArtPath(heroId)}
        alt={heroId}
        className="h-full w-full object-cover object-center"
        loading="lazy"
      />
    </div>
  );
}

export function RetailAbilityBox({
  title,
  children,
}: {
  readonly title: string;
  readonly children: React.ReactNode;
}) {
  return (
    <div className="loh-ability-box rounded-lg px-3 py-2">
      <div className="mb-1.5 flex items-center justify-between border-b border-stone-500/60 pb-1">
        <span className="font-display text-sm font-semibold uppercase tracking-widest text-stone-200">
          {title}
        </span>
        <span className="font-hud text-[10px] tracking-widest text-stone-400">///</span>
      </div>
      <div className="font-rules text-xs leading-relaxed text-white">{children}</div>
    </div>
  );
}

/* ============================================================================
 * Iconografia Cyber-Helênica Angular (estilo manual & fichas Lords of Hellas)
 * ========================================================================== */

export function LohHelmIcon({ className = 'h-5 w-5' }: { readonly className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 2L15 5H13.5V7.5L18.5 10V17L15 21H13V14.5L12 13.5L11 14.5V21H9L5.5 17V10L10.5 7.5V5H9L12 2Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="miter"
      />
      <path d="M8.5 11.5L11 12.5M15.5 11.5L13 12.5" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

export function LohTempleIcon({ className = 'h-5 w-5' }: { readonly className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M3 9L12 3L21 9H3Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="miter" />
      <path d="M6 9V18M10 9V18M14 9V18M18 9V18M3 18H21M2 21H22" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

export function LohMonumentIcon({ className = 'h-5 w-5' }: { readonly className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M12 2L15.5 6.5V16H8.5V6.5L12 2Z" stroke="currentColor" strokeWidth="1.7" />
      <path d="M5 19H19L21 22H3L5 19Z" stroke="currentColor" strokeWidth="1.7" />
      <path d="M12 6V16M8.5 10H15.5" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export function LohMonsterIcon({ className = 'h-5 w-5' }: { readonly className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M4 5L7.5 9.5L12 7.5L16.5 9.5L20 5L18.5 13L16 19L12 21L8 19L5.5 13L4 5Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="miter"
      />
      <path d="M8.5 12.5L10.5 13.5M15.5 12.5L13.5 13.5M10 17H14" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

export function LohBattleIcon({ className = 'h-5 w-5' }: { readonly className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M4 4L20 20M20 4L4 20" stroke="currentColor" strokeWidth="1.9" strokeLinecap="square" />
      <path d="M16 4H20V8M8 4H4V8M5 16L8 19M19 16L16 19" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

export function LohPriestIcon({ className = 'h-5 w-5' }: { readonly className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="5.5" r="2.2" fill="currentColor" />
      <path d="M6.5 7.5L12 12.5L17.5 7.5M12 12.5V21" stroke="currentColor" strokeWidth="2.1" strokeLinecap="square" />
    </svg>
  );
}

export function LohArtifactIcon({ className = 'h-5 w-5' }: { readonly className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="1.6" strokeDasharray="3 2" />
    </svg>
  );
}

export function LohQuestIcon({ className = 'h-5 w-5' }: { readonly className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}
