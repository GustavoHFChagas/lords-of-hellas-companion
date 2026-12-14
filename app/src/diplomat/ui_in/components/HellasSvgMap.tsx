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
  yellow: '#EAB308',
  green: '#10B981',
  purple: '#A855F7',
  orange: '#F97316',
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

  // Deduplica arestas entre regiões ativas para desenhar conexões limpas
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

  const selectedSpec = selectedId ? regionById.get(selectedId) ?? null : null;
  const selectedState = selectedId ? state.regions[selectedId] ?? null : null;

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-2xl border border-[#C89B54]/30 bg-[#0B1018] p-2 shadow-xl">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-2 pt-1 text-xs text-slate-400">
          <span>
            Toque em qualquer Região para editar Controle, Hoplites, Templo ou Monstro (
            {activeRegions.length} Regiões ativas)
          </span>
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1 text-cyan-300">
              <span className="inline-block h-0.5 w-4 border-b border-dashed border-cyan-400" />
              Sea Trail
            </span>
            <span className="inline-flex items-center gap-1 text-[#E6C27A]">★ Monumento</span>
            <span className="inline-flex items-center gap-1 text-emerald-300">▲ Templo</span>
          </div>
        </div>

        <svg
          viewBox="0 0 1000 700"
          className="h-auto w-full select-none rounded-xl bg-[#070B12]"
          role="img"
          aria-label="Mapa interativo de Hellas"
        >
          <defs>
            <radialGradient id="sea-glow" cx="50%" cy="50%" r="60%">
              <stop offset="0%" stopColor="#122033" />
              <stop offset="100%" stopColor="#070B12" />
            </radialGradient>
          </defs>
          <rect width="1000" height="700" fill="url(#sea-glow)" />

          {/* Conexões terrestres e marítimas */}
          {edges.map(({ from, to, isSea }) => (
            <line
              key={`${from.id}-${to.id}`}
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              stroke={isSea ? '#22D3EE' : '#475569'}
              strokeWidth={isSea ? 2 : 2.5}
              strokeDasharray={isSea ? '6 5' : undefined}
              strokeOpacity={isSea ? 0.55 : 0.45}
            />
          ))}

          {/* Nós das Regiões */}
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
                {/* Halo de seleção ou posse */}
                {isSelected && (
                  <circle
                    r={38}
                    fill="none"
                    stroke="#E6C27A"
                    strokeWidth={3}
                    strokeDasharray="4 3"
                  />
                )}
                <circle
                  r={30}
                  fill={land.color}
                  fillOpacity={0.85}
                  stroke={owner ? PLAYER_HEX[owner.color] : land.stroke}
                  strokeWidth={owner ? 5 : 2}
                />

                {/* População ou Hoplitas */}
                <text
                  y={-5}
                  textAnchor="middle"
                  fill="#F8FAFC"
                  fontSize={13}
                  fontWeight={700}
                  fontFamily="Rajdhani, sans-serif"
                >
                  {regState && regState.hoplites > 0 ? `${regState.hoplites}H` : `Pop ${region.population}`}
                </text>

                {/* Nome da Região */}
                <text
                  y={10}
                  textAnchor="middle"
                  fill="#E2E8F0"
                  fontSize={9.5}
                  fontWeight={600}
                >
                  {region.name.replace(' (Sparta)', '').replace(' (The Factory)', '')}
                </text>

                {/* Ícones de estado (Templo / Monstro / Monumento / Cidade) */}
                {regState?.hasTemple && (
                  <g transform="translate(22, -22)">
                    <circle r={9} fill="#064E3B" stroke="#34D399" strokeWidth={1.5} />
                    <text y={3.5} textAnchor="middle" fill="#6EE7B7" fontSize={10} fontWeight={700}>
                      ▲
                    </text>
                  </g>
                )}

                {monumentInRegion && (
                  <g transform="translate(-22, -22)">
                    <circle
                      r={10}
                      fill={monumentInRegion.activated ? '#78350F' : '#1E293B'}
                      stroke="#E6C27A"
                      strokeWidth={1.5}
                    />
                    <text y={3.5} textAnchor="middle" fill="#FDE68A" fontSize={9.5} fontWeight={700}>
                      ★{monumentInRegion.level}
                    </text>
                  </g>
                )}

                {regState?.monsterId && (
                  <g transform="translate(22, 20)">
                    <circle r={9} fill="#7F1D1D" stroke="#F87171" strokeWidth={1.5} />
                    <text y={3.5} textAnchor="middle" fill="#FECACA" fontSize={9} fontWeight={700}>
                      M
                    </text>
                  </g>
                )}

                {region.hasCity && (
                  <text
                    y={23}
                    textAnchor="middle"
                    fill={regState?.fortified ? '#22D3EE' : '#CBD5E1'}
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

      {/* Editor tátil da Região selecionada */}
      {selectedSpec && selectedState && (
        <div className="rounded-2xl border border-[#C89B54]/50 bg-[#151922] p-4 shadow-xl">
          <div className="mb-3 flex items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold text-[#E6C27A]">
                {selectedSpec.name}
              </h3>
              <p className="text-xs text-slate-400">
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
              className="rounded-lg border border-slate-700 p-2 text-slate-400 hover:text-white"
              aria-label="Fechar editor da região"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {/* Controle da Região */}
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Controlador
              </p>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => onUpdateRegion(selectedSpec.id, { ownerPlayerId: null })}
                  className={`min-h-[40px] rounded-lg border px-3 text-xs font-semibold ${
                    selectedState.ownerPlayerId === null
                      ? 'border-[#E6C27A] bg-[#C89B54]/20 text-[#E6C27A]'
                      : 'border-slate-700 bg-slate-900 text-slate-300'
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
                        ? 'border-white bg-slate-800 text-white'
                        : 'border-slate-700 bg-slate-900 text-slate-300'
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

            {/* Hoplitas & Toggles */}
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-200">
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
                    className="h-9 w-9 rounded-lg border border-slate-700 bg-slate-800 font-bold text-white"
                  >
                    -
                  </button>
                  <span className="w-7 text-center font-hud text-lg font-bold text-[#E6C27A]">
                    {selectedState.hoplites}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateRegion(selectedSpec.id, { hoplites: selectedState.hoplites + 1 })
                    }
                    className="h-9 w-9 rounded-lg border border-slate-700 bg-slate-800 font-bold text-white"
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
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                        : 'border-slate-700 bg-slate-900 text-slate-300'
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
                        ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                        : 'border-slate-700 bg-slate-900 text-slate-300'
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
                      ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                      : 'border-slate-700 bg-slate-900 text-slate-300'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {selectedState.hasQuest ? 'Quest Ativa' : 'Marcar Quest'}
                </button>
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-400">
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
                  className="min-h-[40px] w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs text-slate-200"
                >
                  <option value="">Nenhum Monstro</option>
                  {monsters.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} {m.ptBrName ? `(${m.ptBrName})` : ''}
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
