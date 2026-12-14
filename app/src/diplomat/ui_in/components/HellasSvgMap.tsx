import { useMemo, useState } from 'react';
import type { RegionSpec } from '../../../models/board';
import type {
  CompetitiveMatchState,
  PlayerColor,
  RegionBoardState,
} from '../../../models/competitive';
import type { MonsterSpec } from '../../../models/entities';
import { Crown, Shield, Skull, Castle, Sparkles, X } from 'lucide-react';

interface HellasSvgMapProps {
  readonly state: CompetitiveMatchState;
  readonly activeRegions: readonly RegionSpec[];
  readonly monsters: readonly MonsterSpec[];
  readonly landMeta: Readonly<
    Record<string, { readonly name: string; readonly color: string; readonly stroke: string }>
  >;
  readonly onUpdateRegion: (regionId: string, patch: Partial<RegionBoardState>) => void;
}

const PLAYER_HEX: Record<PlayerColor, string> = {
  red: '#EF4444',
  blue: '#3B82F6',
  yellow: '#FACC15',
  green: '#10B981',
  purple: '#C084FC',
  orange: '#FB923C',
};

export function HellasSvgMap({
  state,
  activeRegions,
  monsters,
  landMeta,
  onUpdateRegion,
}: HellasSvgMapProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const regionById = useMemo(
    () => new Map(activeRegions.map((r) => [r.id, r])),
    [activeRegions],
  );
  const playerById = useMemo(
    () => new Map(state.players.map((p) => [p.id, p])),
    [state.players],
  );

  const edges = useMemo(() => {
    const seen = new Set<string>();
    const list: { from: RegionSpec; to: RegionSpec; isSea: boolean }[] = [];
    for (const region of activeRegions) {
      for (const adjId of region.adjacentTo) {
        const target = regionById.get(adjId);
        if (!target) continue;
        const key = [region.id, target.id].sort().join('::');
        if (seen.has(key)) continue;
        seen.add(key);
        const isSea = Boolean(
          region.seaTrailsTo?.includes(target.id) || target.seaTrailsTo?.includes(region.id),
        );
        list.push({ from: region, to: target, isSea });
      }
    }
    return list;
  }, [activeRegions, regionById]);

  const hasAtlantis = activeRegions.some((r) => r.module === 'atlantis');
  const hasTroad = activeRegions.some((r) => r.module === 'troad');

  const selectedSpec = selectedId ? regionById.get(selectedId) ?? null : null;
  const selectedState = selectedId ? state.regions[selectedId] ?? null : null;

  return (
    <div className="space-y-4">
      <div className="hellas-panel overflow-hidden rounded-2xl p-2.5 shadow-2xl">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-2 pt-1 text-xs text-stone-300">
          <span className="font-semibold text-[#F0CC7B]">
            Mapa Estratégico de Hellas ({activeRegions.length} Regiões · Toque para editar)
          </span>
          <div className="flex flex-wrap items-center gap-3 text-[11px]">
            <span className="inline-flex items-center gap-1 text-cyan-300">
              <span className="inline-block h-0.5 w-4 border-b border-dashed border-cyan-300" />
              Sea Trail
            </span>
            <span className="text-[#F0CC7B]">★ Monumento</span>
            <span className="text-emerald-300">▲ Templo</span>
            <span className="text-rose-300">☠ Monstro</span>
          </div>
        </div>

        <svg
          viewBox="0 0 1000 700"
          className="h-auto w-full select-none rounded-xl border border-[#D4A14A]/30"
          role="img"
          aria-label="Mapa interativo de Hellas"
        >
          <defs>
            <radialGradient id="aegean-sea" cx="52%" cy="48%" r="65%">
              <stop offset="0%" stopColor="#143752" />
              <stop offset="55%" stopColor="#0C2236" />
              <stop offset="100%" stopColor="#07131E" />
            </radialGradient>
            <linearGradient id="hellas-landmass" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3B2D1E" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#221912" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="atlantis-landmass" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#164E63" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#0E2A38" stopOpacity="0.85" />
            </linearGradient>
            <linearGradient id="troad-landmass" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3F2149" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#1F1228" stopOpacity="0.88" />
            </linearGradient>
          </defs>

          {/* Mar Egeu + grade náutica */}
          <rect width="1000" height="700" fill="url(#aegean-sea)" />
          <g stroke="#38BDF8" strokeOpacity="0.08" strokeWidth="1">
            {[140, 280, 420, 560].map((y) => (
              <line key={`h-${y}`} x1="0" y1={y} x2="1000" y2={y} />
            ))}
            {[200, 400, 600, 800].map((x) => (
              <line key={`v-${x}`} x1={x} y1="0" x2={x} y2="700" />
            ))}
          </g>

          {/* Silhueta estilizada da Grécia Continental, Peloponeso e Creta */}
          <path
            d="M 190 95 L 330 40 L 560 55 L 585 140 L 515 215 L 650 240 L 665 390 L 560 445 L 485 450 L 565 510 L 505 635 L 280 645 L 200 505 L 250 385 L 185 280 Z"
            fill="url(#hellas-landmass)"
            stroke="#D4A14A"
            strokeOpacity="0.32"
            strokeWidth="2.5"
          />
          {/* Creta */}
          <ellipse
            cx="615"
            cy="635"
            rx="82"
            ry="34"
            fill="url(#hellas-landmass)"
            stroke="#D4A14A"
            strokeOpacity="0.32"
            strokeWidth="2"
          />

          {/* Silhueta de Atlântida (5p+) */}
          {hasAtlantis && (
            <g>
              <ellipse
                cx="98"
                cy="515"
                rx="78"
                ry="148"
                fill="url(#atlantis-landmass)"
                stroke="#22D3EE"
                strokeOpacity="0.4"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
              <text
                x="98"
                y="355"
                textAnchor="middle"
                fill="#67E8F9"
                fontSize="12"
                fontWeight="700"
                letterSpacing="2"
                fontFamily="Cinzel, serif"
              >
                ATLANTIS
              </text>
            </g>
          )}

          {/* Silhueta de Tróia / Troad (6p) */}
          {hasTroad && (
            <g>
              <path
                d="M 720 155 L 945 105 L 955 490 L 765 495 L 705 260 Z"
                fill="url(#troad-landmass)"
                stroke="#C084FC"
                strokeOpacity="0.4"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
              <text
                x="855"
                y="95"
                textAnchor="middle"
                fill="#E9D5FF"
                fontSize="12"
                fontWeight="700"
                letterSpacing="2"
                fontFamily="Cinzel, serif"
              >
                TROAD · CITY OF STEEL
              </text>
            </g>
          )}

          {/* Rosa dos Ventos Decorativa */}
          <g transform="translate(88, 92)" opacity="0.42">
            <circle r="34" fill="none" stroke="#F0CC7B" strokeWidth="1" />
            <circle r="26" fill="none" stroke="#22D3EE" strokeWidth="0.7" strokeDasharray="3 3" />
            <polygon points="0,-32 6,-6 0,0 -6,-6" fill="#F0CC7B" />
            <polygon points="0,32 5,6 0,0 -5,6" fill="#94A3B8" />
            <polygon points="-32,0 -6,-5 0,0 -6,5" fill="#94A3B8" />
            <polygon points="32,0 6,-5 0,0 6,5" fill="#94A3B8" />
            <text y="-38" textAnchor="middle" fill="#F0CC7B" fontSize="11" fontFamily="Cinzel, serif">
              N
            </text>
          </g>

          {/* Conexões terrestres e marítimas */}
          {edges.map(({ from, to, isSea }) => (
            <line
              key={`${from.id}-${to.id}`}
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              stroke={isSea ? '#38BDF8' : '#E6C27A'}
              strokeWidth={isSea ? 2.2 : 2.4}
              strokeDasharray={isSea ? '7 5' : undefined}
              strokeOpacity={isSea ? 0.7 : 0.35}
            />
          ))}

          {/* Regiões de Hellas */}
          {activeRegions.map((region) => {
            const regState = state.regions[region.id];
            const owner = regState?.ownerPlayerId ? playerById.get(regState.ownerPlayerId) : null;
            const land = landMeta[region.land] ?? {
              name: region.land,
              color: '#334155',
              stroke: '#94A3B8',
            };
            const isSelected = selectedId === region.id;
            const monumentInRegion = Object.values(state.monuments).find(
              (m) => m.regionId === region.id,
            );

            return (
              <g
                key={region.id}
                transform={`translate(${region.x}, ${region.y})`}
                onClick={() => setSelectedId(region.id)}
                className="cursor-pointer"
              >
                {isSelected && (
                  <circle
                    r={40}
                    fill="rgba(240,204,123,0.16)"
                    stroke="#F0CC7B"
                    strokeWidth={3}
                    strokeDasharray="5 3"
                  />
                )}
                <circle
                  r={31}
                  fill={land.color}
                  fillOpacity={0.92}
                  stroke={owner ? PLAYER_HEX[owner.color] : land.stroke}
                  strokeWidth={owner ? 5.5 : 2.2}
                />
                <circle
                  r={27}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeOpacity="0.16"
                  strokeWidth="1"
                />

                <text
                  y={-5}
                  textAnchor="middle"
                  fill="#FFFBEB"
                  fontSize={13.5}
                  fontWeight={700}
                  fontFamily="Rajdhani, sans-serif"
                >
                  {regState && regState.hoplites > 0
                    ? `${regState.hoplites}H`
                    : `Pop ${region.population}`}
                </text>

                <text
                  y={10}
                  textAnchor="middle"
                  fill="#F8FAFC"
                  fontSize={9.5}
                  fontWeight={700}
                >
                  {region.name.replace(' (Sparta)', '').replace(' (The Factory)', '')}
                </text>

                {regState?.hasTemple && (
                  <g transform="translate(23, -23)">
                    <circle r={10} fill="#064E3B" stroke="#34D399" strokeWidth={1.8} />
                    <text y={3.8} textAnchor="middle" fill="#A7F3D0" fontSize={10.5} fontWeight={700}>
                      ▲
                    </text>
                  </g>
                )}

                {monumentInRegion && (
                  <g transform="translate(-23, -23)">
                    <circle
                      r={11}
                      fill={monumentInRegion.activated ? '#92400E' : '#1F1610'}
                      stroke="#F0CC7B"
                      strokeWidth={1.8}
                    />
                    <text y={3.8} textAnchor="middle" fill="#FEF3C7" fontSize={9.5} fontWeight={700}>
                      ★{monumentInRegion.level}
                    </text>
                  </g>
                )}

                {regState?.monsterId && (
                  <g transform="translate(23, 21)">
                    <circle r={10} fill="#991B1B" stroke="#FCA5A5" strokeWidth={1.8} />
                    <text y={3.8} textAnchor="middle" fill="#FEE2E2" fontSize={10} fontWeight={700}>
                      ☠
                    </text>
                  </g>
                )}

                {region.hasCity && (
                  <text
                    y={23}
                    textAnchor="middle"
                    fill={regState?.fortified ? '#22D3EE' : '#FDE68A'}
                    fontSize={8.5}
                    fontWeight={700}
                  >
                    {region.isSparta ? 'SPARTA' : region.isTroy ? 'TROY' : 'CITY'}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Editor Tátil da Região */}
      {selectedSpec && selectedState && (
        <div className="hellas-panel rounded-2xl border-[#F0CC7B]/60 p-4 shadow-2xl">
          <div className="mb-3 flex items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold text-[#F0CC7B]">
                {selectedSpec.name}
              </h3>
              <p className="text-xs text-stone-300">
                {landMeta[selectedSpec.land]?.name ?? selectedSpec.land} · População:{' '}
                {selectedSpec.population}
                {selectedSpec.hasCity ? ' · Cidade' : ''}
                {selectedSpec.hasShrine ? ' · Shrine' : ''}
                {selectedSpec.hasPort ? ' · Port' : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              className="rounded-lg border border-stone-700 p-2 text-stone-400 hover:text-white"
              aria-label="Fechar editor da região"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-stone-400">
                Controlador da Região
              </p>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => onUpdateRegion(selectedSpec.id, { ownerPlayerId: null })}
                  className={`min-h-[40px] rounded-lg border px-3 text-xs font-semibold ${
                    selectedState.ownerPlayerId === null
                      ? 'border-[#F0CC7B] bg-[#D4A14A]/25 text-[#F0CC7B]'
                      : 'border-stone-700 bg-[#120e0c] text-stone-300'
                  }`}
                >
                  Neutro
                </button>
                {state.players.map((player) => (
                  <button
                    key={player.id}
                    type="button"
                    onClick={() => onUpdateRegion(selectedSpec.id, { ownerPlayerId: player.id })}
                    className={`min-h-[40px] rounded-lg border px-3 text-xs font-semibold ${
                      selectedState.ownerPlayerId === player.id
                        ? 'bg-stone-800 text-white'
                        : 'border-stone-700 bg-[#120e0c] text-stone-300'
                    }`}
                    style={{
                      borderColor:
                        selectedState.ownerPlayerId === player.id
                          ? PLAYER_HEX[player.color]
                          : undefined,
                    }}
                  >
                    <span
                      className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: PLAYER_HEX[player.color] }}
                    />
                    {player.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-stone-800 bg-[#120e0c] px-3 py-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-200">
                  <Shield className="h-4 w-4 text-cyan-400" />
                  Hoplites na Região
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateRegion(selectedSpec.id, {
                        hoplites: Math.max(0, selectedState.hoplites - 1),
                      })
                    }
                    className="h-9 w-9 rounded-lg border border-stone-700 bg-stone-800 font-bold text-white"
                  >
                    -
                  </button>
                  <span className="w-7 text-center font-hud text-lg font-bold text-[#F0CC7B]">
                    {selectedState.hoplites}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateRegion(selectedSpec.id, { hoplites: selectedState.hoplites + 1 })
                    }
                    className="h-9 w-9 rounded-lg border border-stone-700 bg-stone-800 font-bold text-white"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {(selectedSpec.hasShrine || selectedSpec.id === 'inner-circle') && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateRegion(selectedSpec.id, { hasTemple: !selectedState.hasTemple })
                    }
                    className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold ${
                      selectedState.hasTemple
                        ? 'border-emerald-400 bg-emerald-500/25 text-emerald-200'
                        : 'border-stone-700 bg-[#120e0c] text-stone-300'
                    }`}
                  >
                    <Crown className="h-3.5 w-3.5" />
                    {selectedState.hasTemple ? 'Templo Construído' : 'Construir Templo'}
                  </button>
                )}

                {selectedSpec.hasCity && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateRegion(selectedSpec.id, { fortified: !selectedState.fortified })
                    }
                    className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold ${
                      selectedState.fortified
                        ? 'border-cyan-400 bg-cyan-500/25 text-cyan-200'
                        : 'border-stone-700 bg-[#120e0c] text-stone-300'
                    }`}
                  >
                    <Castle className="h-3.5 w-3.5" />
                    {selectedState.fortified ? 'Fortificado' : 'Fortificar Cidade'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    onUpdateRegion(selectedSpec.id, { hasQuest: !selectedState.hasQuest })
                  }
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold ${
                    selectedState.hasQuest
                      ? 'border-amber-400 bg-amber-500/25 text-amber-200'
                      : 'border-stone-700 bg-[#120e0c] text-stone-300'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {selectedState.hasQuest ? 'Quest Ativa' : 'Marcar Quest'}
                </button>
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-stone-300">
                  <Skull className="h-3.5 w-3.5 text-rose-400" />
                  Monstro na Região
                </label>
                <select
                  value={selectedState.monsterId ?? ''}
                  onChange={(e) =>
                    onUpdateRegion(selectedSpec.id, {
                      monsterId: e.target.value ? e.target.value : null,
                    })
                  }
                  className="min-h-[40px] w-full rounded-lg border border-stone-700 bg-[#120e0c] px-3 text-xs text-stone-100"
                >
                  <option value="">Nenhum Monstro</option>
                  {monsters.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} {m.ptBrName && m.ptBrName !== m.name ? `(${m.ptBrName})` : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
