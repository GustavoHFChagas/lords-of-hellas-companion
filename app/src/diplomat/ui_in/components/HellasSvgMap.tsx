import { useMemo, useState } from 'react';
import type { RegionSpec } from '../../../models/board';
import type {
  MonumentBoardState,
  PlayerColor,
  RegionBoardState,
} from '../../../models/competitive';
import type { MonsterSpec } from '../../../models/entities';
import {
  rollOfficialMonsterDie,
  type MonsterDieResult,
} from '../../../controllers/competitiveController';
import {
  LohBattleIcon,
  LohHelmIcon,
  LohMonsterIcon,
  LohQuestIcon,
  LohTempleIcon,
} from './HellasArtwork';
import { Castle, Dices, X, Eye, EyeOff, ZoomIn } from 'lucide-react';

export interface MapActionHint {
  readonly actionId: string;
  readonly title: string;
  readonly instruction: string;
  readonly showBattleShortcut?: boolean;
  readonly showMonsterDie?: boolean;
}

export interface HellasMapBoardState {
  readonly players: readonly {
    readonly id: string;
    readonly name: string;
    readonly color: PlayerColor;
  }[];
  readonly regions: Readonly<Record<string, RegionBoardState>>;
  readonly monuments: Readonly<Record<string, MonumentBoardState>>;
}

interface HellasSvgMapProps {
  readonly state: HellasMapBoardState;
  readonly activeRegions: readonly RegionSpec[];
  readonly monsters: readonly MonsterSpec[];
  readonly landMeta: Readonly<
    Record<string, { readonly name: string; readonly color: string; readonly stroke: string }>
  >;
  readonly actionHint?: MapActionHint | null;
  readonly highlightedRegionIds?: readonly string[];
  readonly highlightTone?: 'target' | 'hubris';
  readonly highlightLabel?: string;
  readonly onDismissHint?: () => void;
  readonly onOpenBattle?: () => void;
  readonly onUpdateRegion: (regionId: string, patch: Partial<RegionBoardState>) => void;
}

type MapFocusPreset = 'full' | 'base' | 'atlantis' | 'troad';

const FOCUS_VIEWBOX: Record<MapFocusPreset, { readonly label: string; readonly vb: string }> = {
  full: { label: 'Mapa Completo', vb: '0 0 1000 1000' },
  base: { label: 'Grécia Base', vb: '10 110 700 880' },
  atlantis: { label: 'Atlântida', vb: '640 620 355 375' },
  troad: { label: 'Tróia (Troad)', vb: '640 20 355 560' },
};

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
  actionHint,
  highlightedRegionIds,
  highlightTone = 'target',
  highlightLabel,
  onDismissHint,
  onOpenBattle,
  onUpdateRegion,
}: HellasSvgMapProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focus, setFocus] = useState<MapFocusPreset>('full');
  const [showOverlay, setShowOverlay] = useState<boolean>(true);
  const [quickDie, setQuickDie] = useState<MonsterDieResult | null>(null);

  const highlightedSet = useMemo(
    () => new Set(highlightedRegionIds ?? []),
    [highlightedRegionIds],
  );

  const regionById = useMemo(
    () => new Map(activeRegions.map((r) => [r.id, r])),
    [activeRegions],
  );
  const playerById = useMemo(
    () => new Map(state.players.map((p) => [p.id, p])),
    [state.players],
  );

  const selectedSpec = selectedId ? regionById.get(selectedId) ?? null : null;
  const selectedState = selectedId ? state.regions[selectedId] ?? null : null;

  return (
    <div className="space-y-4">
      {/* Banner contextual da Special Action disparada (Recruit / Prepare / March / Usurp / Build Temple) */}
      {actionHint && (
        <div className="loh-ability-box rounded-xl border-cyan-400/75 p-4 shadow-xl">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="font-display text-xl font-bold uppercase text-cyan-300">
                AÇÃO ATIVA: {actionHint.title}
              </p>
              <p className="font-rules mt-0.5 text-xs text-stone-200">{actionHint.instruction}</p>
            </div>
            {onDismissHint && (
              <button
                type="button"
                onClick={onDismissHint}
                className="rounded border border-stone-700 p-1.5 text-stone-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {actionHint.showBattleShortcut && onOpenBattle && (
              <button
                type="button"
                onClick={onOpenBattle}
                className="hellas-btn-gold inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-3 font-display text-sm font-bold uppercase"
              >
                <LohBattleIcon className="h-4 w-4" />
                Abrir Calculadora de Batalha
              </button>
            )}

            {actionHint.showMonsterDie && (
              <button
                type="button"
                onClick={() => setQuickDie(rollOfficialMonsterDie())}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-gradient-to-r from-red-700 to-orange-600 px-3 font-display text-sm font-bold uppercase text-white shadow"
              >
                <Dices className="h-4 w-4" />
                Rolar Dado de Monstro (Monster Die)
              </button>
            )}
          </div>

          {quickDie && actionHint.showMonsterDie && (
            <div className="mt-2.5 rounded-lg border border-orange-500/50 bg-red-950/50 p-2.5 text-xs">
              <p className="font-display text-base font-bold uppercase text-orange-200">
                Resultado Monster Die: {quickDie.label}
              </p>
              <p className="font-rules text-stone-200">{quickDie.instruction}</p>
            </div>
          )}
        </div>
      )}

      <div className="hellas-panel overflow-hidden rounded-xl p-2.5 shadow-2xl">
        {/* Barra de zoom rápido e visibilidade */}
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <ZoomIn className="h-4 w-4 text-[#F0CC7B]" />
            {(Object.keys(FOCUS_VIEWBOX) as MapFocusPreset[]).map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setFocus(preset)}
                className={`min-h-[34px] rounded-md px-2.5 font-display text-sm font-semibold uppercase tracking-wider transition ${
                  focus === preset
                    ? 'hellas-btn-gold'
                    : 'border border-stone-700 bg-[#0d1014] text-stone-300 hover:border-[#F0CC7B]/60'
                }`}
              >
                {FOCUS_VIEWBOX[preset].label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowOverlay((v) => !v)}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-stone-700 bg-[#0d1014] px-2.5 text-xs font-semibold text-stone-200 hover:border-cyan-400"
          >
            {showOverlay ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showOverlay ? 'Ocultar Pinos' : 'Mostrar Pinos'}
          </button>
        </div>

        {highlightLabel && highlightedSet.size > 0 && (
          <div
            className={`mb-2 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
              highlightTone === 'hubris'
                ? 'border-red-400/70 bg-red-950/60 text-red-100'
                : 'border-cyan-400/60 bg-cyan-950/45 text-cyan-100'
            }`}
          >
            <span className="mr-1.5 inline-block h-2.5 w-2.5 animate-pulse rounded-full align-middle"
              style={{ backgroundColor: highlightTone === 'hubris' ? '#F87171' : '#22D3EE' }}
            />
            {highlightLabel}
          </div>
        )}

        {/* Mapa REAL do tabuleiro 36x36 com pinos interativos por cima */}
        <div className="relative overflow-hidden rounded-lg border-2 border-[#3a3d40] bg-[#070b10]">
          <svg
            viewBox={FOCUS_VIEWBOX[focus].vb}
            className="h-auto w-full select-none"
            role="img"
            aria-label="Tabuleiro oficial interativo de Lords of Hellas"
          >
            <image
              href="./game-art/hellas-board-full.webp"
              x="0"
              y="0"
              width="1000"
              height="1000"
              preserveAspectRatio="xMidYMid meet"
            />

            {showOverlay &&
              activeRegions.map((region) => {
                const regState = state.regions[region.id];
                const owner = regState?.ownerPlayerId
                  ? playerById.get(regState.ownerPlayerId)
                  : null;
                const isSelected = selectedId === region.id;
                const isHighlighted = highlightedSet.has(region.id);
                const monumentInRegion = Object.values(state.monuments).find(
                  (m) => m.regionId === region.id,
                );
                const hasActivity = Boolean(
                  owner ||
                    (regState && regState.hoplites > 0) ||
                    regState?.hasTemple ||
                    regState?.monsterId ||
                    regState?.hasQuest ||
                    monumentInRegion,
                );

                return (
                  <g
                    key={region.id}
                    transform={`translate(${region.x}, ${region.y})`}
                    onClick={() => setSelectedId(region.id)}
                    className="cursor-pointer"
                  >
                    {/* Área de toque generosa */}
                    <circle r={34} fill="transparent" />

                    {/* Anel de Alvo / Húbris (AGÔN) */}
                    {isHighlighted && (
                      <>
                        <circle
                          r={34}
                          fill={
                            highlightTone === 'hubris'
                              ? 'rgba(239, 68, 68, 0.28)'
                              : 'rgba(34, 211, 238, 0.22)'
                          }
                          stroke={highlightTone === 'hubris' ? '#F87171' : '#22D3EE'}
                          strokeWidth={4}
                          strokeDasharray="8 4"
                          className="animate-pulse"
                        />
                        <circle
                          r={27}
                          fill="none"
                          stroke={highlightTone === 'hubris' ? '#FCA5A5' : '#67E8F9'}
                          strokeWidth={1.8}
                        />
                      </>
                    )}

                    {/* Anel de seleção */}
                    {isSelected && (
                      <circle
                        r={31}
                        fill="rgba(240, 204, 123, 0.22)"
                        stroke="#F0CC7B"
                        strokeWidth={3.5}
                        strokeDasharray="6 3"
                      />
                    )}

                    {/* Token central minimalista que não tampa a arte real do mapa */}
                    <circle
                      r={hasActivity ? 22 : 16}
                      fill={owner ? '#090b0f' : 'rgba(9, 11, 15, 0.72)'}
                      stroke={owner ? PLAYER_HEX[owner.color] : 'rgba(240, 204, 123, 0.65)'}
                      strokeWidth={owner ? 5 : 1.8}
                    />

                    {/* Hoplites ou População real */}
                    <text
                      y={5}
                      textAnchor="middle"
                      fill={regState && regState.hoplites > 0 ? '#FFFFFF' : '#F0CC7B'}
                      fontSize={regState && regState.hoplites > 0 ? 18 : 13}
                      fontWeight={700}
                      fontFamily="Teko, sans-serif"
                    >
                      {regState && regState.hoplites > 0
                        ? `${regState.hoplites}H`
                        : `${region.population}`}
                    </text>

                    {/* Badge Templo */}
                    {regState?.hasTemple && (
                      <g transform="translate(20, -18)">
                        <circle r={10} fill="#064E3B" stroke="#34D399" strokeWidth={1.8} />
                        <text y={4} textAnchor="middle" fill="#A7F3D0" fontSize={11} fontWeight={700}>
                          ▲
                        </text>
                      </g>
                    )}

                    {/* Badge Monumento */}
                    {monumentInRegion && (
                      <g transform="translate(-20, -18)">
                        <circle
                          r={11}
                          fill={monumentInRegion.activated ? '#9A3412' : '#111317'}
                          stroke="#F0CC7B"
                          strokeWidth={1.8}
                        />
                        <text
                          y={4.5}
                          textAnchor="middle"
                          fill="#FEF3C7"
                          fontSize={11}
                          fontWeight={700}
                          fontFamily="Teko, sans-serif"
                        >
                          ★{monumentInRegion.level}
                        </text>
                      </g>
                    )}

                    {/* Badge Monstro */}
                    {regState?.monsterId && (
                      <g transform="translate(20, 18)">
                        <circle r={10} fill="#991B1B" stroke="#F97316" strokeWidth={1.8} />
                        <text y={4} textAnchor="middle" fill="#FEE2E2" fontSize={11} fontWeight={700}>
                          ☠
                        </text>
                      </g>
                    )}

                    {/* Badge Fortificado */}
                    {regState?.fortified && (
                      <g transform="translate(-20, 18)">
                        <circle r={9} fill="#083344" stroke="#22D3EE" strokeWidth={1.6} />
                        <text y={3.5} textAnchor="middle" fill="#67E8F9" fontSize={9.5} fontWeight={700}>
                          F
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
          </svg>
        </div>

        <p className="mt-2 px-1 text-center text-xs text-stone-400">
          Toque em qualquer pino sobre o tabuleiro real para definir Controlador, Hoplites,
          Fortificação, Templo ou Monstro.
        </p>
      </div>

      {/* Editor Tátil da Região */}
      {selectedSpec && selectedState && (
        <div className="loh-ability-box rounded-xl p-4 shadow-2xl">
          <div className="mb-3 flex items-start justify-between gap-2 border-b border-stone-700/80 pb-2.5">
            <div>
              <h3 className="font-display text-2xl font-bold uppercase text-[#F0CC7B]">
                {selectedSpec.name}
              </h3>
              <p className="font-rules text-xs text-stone-300">
                {landMeta[selectedSpec.land]?.name ?? selectedSpec.land} · População Real:{' '}
                <strong className="text-white">{selectedSpec.population}</strong>
                {selectedSpec.hasCity ? ' · Cidade' : ''}
                {selectedSpec.hasShrine ? ' · Shrine' : ''}
                {selectedSpec.hasPort ? ' · Port' : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              className="rounded-md border border-stone-700 p-2 text-stone-400 hover:text-white"
              aria-label="Fechar editor da região"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-1.5 font-display text-base font-semibold uppercase text-stone-300">
                Controlador
              </p>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => onUpdateRegion(selectedSpec.id, { ownerPlayerId: null })}
                  className={`min-h-[40px] rounded-md border px-3 text-xs font-semibold ${
                    selectedState.ownerPlayerId === null
                      ? 'border-[#F0CC7B] bg-[#C99748]/25 text-[#F0CC7B]'
                      : 'border-stone-700 bg-[#121519] text-stone-300'
                  }`}
                >
                  Neutro
                </button>
                {state.players.map((player) => (
                  <button
                    key={player.id}
                    type="button"
                    onClick={() => onUpdateRegion(selectedSpec.id, { ownerPlayerId: player.id })}
                    className={`min-h-[40px] rounded-md border px-3 text-xs font-semibold ${
                      selectedState.ownerPlayerId === player.id
                        ? 'bg-stone-800 text-white'
                        : 'border-stone-700 bg-[#121519] text-stone-300'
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
              <div className="flex items-center justify-between rounded-lg border border-stone-800 bg-[#121519] px-3 py-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-200">
                  <LohHelmIcon className="h-4 w-4 text-cyan-400" />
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
                    className="h-9 w-9 rounded border border-stone-700 bg-stone-800 font-bold text-white"
                  >
                    -
                  </button>
                  <span className="w-7 text-center font-hud text-2xl font-bold text-[#F0CC7B]">
                    {selectedState.hoplites}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateRegion(selectedSpec.id, { hoplites: selectedState.hoplites + 1 })
                    }
                    className="h-9 w-9 rounded border border-stone-700 bg-stone-800 font-bold text-white"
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
                    className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-md border px-3 text-xs font-semibold ${
                      selectedState.hasTemple
                        ? 'border-emerald-400 bg-emerald-500/25 text-emerald-200'
                        : 'border-stone-700 bg-[#121519] text-stone-300'
                    }`}
                  >
                    <LohTempleIcon className="h-3.5 w-3.5" />
                    {selectedState.hasTemple ? 'Templo Construído' : 'Construir Templo'}
                  </button>
                )}

                {selectedSpec.hasCity && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateRegion(selectedSpec.id, { fortified: !selectedState.fortified })
                    }
                    className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-md border px-3 text-xs font-semibold ${
                      selectedState.fortified
                        ? 'border-cyan-400 bg-cyan-500/25 text-cyan-200'
                        : 'border-stone-700 bg-[#121519] text-stone-300'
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
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-md border px-3 text-xs font-semibold ${
                    selectedState.hasQuest
                      ? 'border-amber-400 bg-amber-500/25 text-amber-200'
                      : 'border-stone-700 bg-[#121519] text-stone-300'
                  }`}
                >
                  <LohQuestIcon className="h-3.5 w-3.5" />
                  {selectedState.hasQuest ? 'Quest Ativa' : 'Marcar Quest'}
                </button>
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-stone-300">
                  <LohMonsterIcon className="h-3.5 w-3.5 text-orange-400" />
                  Monstro na Região
                </label>
                <select
                  value={selectedState.monsterId ?? ''}
                  onChange={(e) =>
                    onUpdateRegion(selectedSpec.id, {
                      monsterId: e.target.value ? e.target.value : null,
                    })
                  }
                  className="min-h-[40px] w-full rounded-md border border-stone-700 bg-[#121519] px-3 text-xs text-stone-100"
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
