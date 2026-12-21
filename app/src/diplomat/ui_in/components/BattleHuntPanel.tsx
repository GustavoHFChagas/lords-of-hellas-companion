import { useEffect, useMemo, useState } from 'react';
import type { BattleSideInput } from '../../../models/competitive';
import type { CombatCardSpec, HeroId, HeroSpec, MonsterSpec } from '../../../models/entities';
import type { RulesetId } from '../../../models/ruleset';
import {
  calculateBattle,
  calculateDetailedHunt,
  rollOfficialMonsterDie,
  WEAPON_LABELS,
  type MonsterDieResult,
} from '../../../controllers/competitiveController';
import {
  getMonsterArtPath,
  HeroCrest,
  LohBattleIcon,
  LohMonsterIcon,
  WeaponIcon,
  WoundRewardBadge,
} from './HellasArtwork';
import { EntitySpotlightModal, type SpotlightTarget } from './EntitySpotlightModal';
import {
  Dices,
  AlertOctagon,
  Maximize2,
  RotateCcw,
  Trophy,
  ShieldAlert,
  Sparkles,
  CheckCircle2,
  XCircle,
} from 'lucide-react';

interface BattleHuntPanelProps {
  readonly heroes: readonly HeroSpec[];
  readonly monsters: readonly MonsterSpec[];
  readonly combatCards: readonly CombatCardSpec[];
  readonly ruleset?: RulesetId;
  readonly initialSubMode?: 'hunt' | 'battle';
  readonly initialHeroStrength?: number;
  readonly initialHeroInjuries?: number;
  readonly matchMonsterIds?: readonly string[];
  readonly onRecordMonsterSlain?: (monsterName: string) => void;
}

type SlotMarkState = 'intact' | 'this-hunt' | 'prior';

function createDefaultSide(heroId: HeroId | null, hoplites: number): BattleSideInput {
  return {
    heroId,
    heroPresent: true,
    heroSpeed: 2,
    heroStrength: 2,
    heroLeadership: 2,
    hoplites,
    fortifiedBonus: 0,
    extraStrengthBonus: 0,
    cardIds: [],
  };
}

export function BattleHuntPanel({
  heroes,
  monsters,
  combatCards,
  ruleset = 'official',
  initialSubMode = 'hunt',
  initialHeroStrength,
  initialHeroInjuries,
  matchMonsterIds,
  onRecordMonsterSlain,
}: BattleHuntPanelProps) {
  const hasMatchMonsters = (matchMonsterIds?.length ?? 0) > 0;
  const [subMode, setSubMode] = useState<'hunt' | 'battle'>(initialSubMode);
  const [onlyMatchMonsters, setOnlyMatchMonsters] = useState<boolean>(hasMatchMonsters);
  const [attacker, setAttacker] = useState<BattleSideInput>(() => createDefaultSide('leonidas', 3));
  const [defender, setDefender] = useState<BattleSideInput>(() => createDefaultSide('achilles', 3));

  const visibleMonsters = useMemo(() => {
    if (!onlyMatchMonsters || !matchMonsterIds || matchMonsterIds.length === 0) {
      return monsters;
    }
    const filtered = monsters.filter((m) => matchMonsterIds.includes(m.id));
    return filtered.length > 0 ? filtered : monsters;
  }, [monsters, matchMonsterIds, onlyMatchMonsters]);

  const [selectedMonsterId, setSelectedMonsterId] = useState<string>(() => {
    if (matchMonsterIds && matchMonsterIds.length > 0) {
      return matchMonsterIds.includes('minotaur') ? 'minotaur' : (matchMonsterIds[0] ?? 'minotaur');
    }
    return 'minotaur';
  });
  const [heroStrength, setHeroStrength] = useState<number>(initialHeroStrength ?? 2);
  const [heroInjuriesBefore, setHeroInjuriesBefore] = useState<number>(initialHeroInjuries ?? 0);
  const [injuriesTaken, setInjuriesTaken] = useState<number>(0);
  const [endedBySpecialOrRetreat, setEndedBySpecialOrRetreat] = useState<boolean>(false);
  const [otherPlayerWoundsCount, setOtherPlayerWoundsCount] = useState<number>(0);
  const [slotStates, setSlotStates] = useState<Record<string, SlotMarkState>>({});
  const [slainRecorded, setSlainRecorded] = useState<boolean>(false);
  const [lastDie, setLastDie] = useState<MonsterDieResult | null>(null);
  const [spotlight, setSpotlight] = useState<SpotlightTarget | null>(null);

  useEffect(() => {
    setSubMode(initialSubMode);
  }, [initialSubMode]);

  useEffect(() => {
    if (typeof initialHeroStrength === 'number') {
      setHeroStrength(Math.max(1, Math.min(5, initialHeroStrength)));
    }
  }, [initialHeroStrength]);

  useEffect(() => {
    if (typeof initialHeroInjuries === 'number') {
      setHeroInjuriesBefore(Math.max(0, Math.min(3, initialHeroInjuries)));
    }
  }, [initialHeroInjuries]);

  const battleResult = useMemo(
    () => calculateBattle(attacker, defender, ruleset),
    [attacker, defender, ruleset],
  );
  const selectedMonster = useMemo(
    () => visibleMonsters.find((m) => m.id === selectedMonsterId) ?? visibleMonsters[0] ?? monsters[0],
    [visibleMonsters, monsters, selectedMonsterId],
  );
  const effectiveMonsterId = selectedMonster?.id ?? selectedMonsterId;

  const priorWoundSlotIds = useMemo(
    () =>
      Object.entries(slotStates)
        .filter(([, st]) => st === 'prior')
        .map(([id]) => id),
    [slotStates],
  );

  const newWoundSlotIds = useMemo(
    () =>
      Object.entries(slotStates)
        .filter(([, st]) => st === 'this-hunt')
        .map(([id]) => id),
    [slotStates],
  );

  const detailedHunt = useMemo(
    () =>
      calculateDetailedHunt({
        monsterId: effectiveMonsterId,
        heroStrength,
        priorWoundSlotIds,
        newWoundSlotIds,
        heroInjuriesBefore,
        injuriesTakenThisHunt: injuriesTaken,
        endedBySpecialOrRetreat,
        ruleset,
        otherPlayerWoundsCount,
      }),
    [
      effectiveMonsterId,
      heroStrength,
      priorWoundSlotIds,
      newWoundSlotIds,
      heroInjuriesBefore,
      injuriesTaken,
      endedBySpecialOrRetreat,
      ruleset,
      otherPlayerWoundsCount,
    ],
  );

  const cycleSlotState = (slotId: string) => {
    setSlainRecorded(false);
    setSlotStates((prev) => {
      const curr = prev[slotId] ?? 'intact';
      const next: SlotMarkState =
        curr === 'intact' ? 'this-hunt' : curr === 'this-hunt' ? 'prior' : 'intact';
      return { ...prev, [slotId]: next };
    });
  };

  const resetHuntBoard = () => {
    setSlotStates({});
    setInjuriesTaken(0);
    setEndedBySpecialOrRetreat(false);
    setSlainRecorded(false);
  };

  const keepWoundsForNextRound = () => {
    setSlotStates((prev) => {
      const next: Record<string, SlotMarkState> = {};
      for (const [id, st] of Object.entries(prev)) {
        if (st === 'this-hunt' || st === 'prior') {
          next[id] = 'prior';
        }
      }
      return next;
    });
    setInjuriesTaken(0);
    setEndedBySpecialOrRetreat(false);
    setSlainRecorded(false);
  };

  const addCardToSide = (side: 'attacker' | 'defender', cardId: string) => {
    const updater = (prev: BattleSideInput): BattleSideInput => ({
      ...prev,
      cardIds: [...prev.cardIds, cardId],
    });
    if (side === 'attacker') setAttacker(updater);
    else setDefender(updater);
  };

  const removeLastCard = (side: 'attacker' | 'defender') => {
    const updater = (prev: BattleSideInput): BattleSideInput => ({
      ...prev,
      cardIds: prev.cardIds.slice(0, -1),
    });
    if (side === 'attacker') setAttacker(updater);
    else setDefender(updater);
  };

  return (
    <div className="space-y-4">
      {/* Banner temático oficial de Batalha & Caçada */}
      <div className="relative overflow-hidden rounded-2xl border border-[#D4A14A]/45 shadow-2xl">
        <img
          src="./game-art/official/core-hunt-banner.webp"
          alt="Arte oficial Lords of Hellas — Minotauro vs Hoplita"
          className="h-36 w-full object-cover object-center sm:h-44"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#120b09]/95 via-[#120b09]/65 to-[#120b09]/35" />
        <div className="absolute inset-0 flex flex-col justify-end p-4 sm:p-5">
          <p className="font-hud text-xs font-bold uppercase tracking-[0.22em] text-amber-300">
            Arena de Guerra &amp; Caçadas Míticas
          </p>
          <h2 className="font-display text-xl font-bold text-[#F0CC7B] sm:text-2xl">
            Batalha de Hoplitas &amp; Caçada a Monstros
          </h2>
          <p className="mt-0.5 max-w-xl text-xs text-stone-200">
            Marque exatamente os ferimentos causados na ficha do Monstro para ver na hora o desfecho
            e todas as recompensas conquistadas (com ou sem abate).
          </p>
        </div>
      </div>

      {/* Seletor Hunt vs Battle */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setSubMode('hunt')}
          className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl font-display text-lg font-bold uppercase tracking-wider transition ${
            subMode === 'hunt'
              ? 'bg-gradient-to-r from-red-700 via-red-600 to-amber-600 text-white shadow-lg shadow-red-900/40'
              : 'hellas-panel text-stone-300 hover:border-red-500/50'
          }`}
        >
          <LohMonsterIcon className="h-5 w-5" />
          Assistente de Caçada (Hunt)
        </button>
        <button
          type="button"
          onClick={() => setSubMode('battle')}
          className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl font-display text-lg font-bold uppercase tracking-wider transition ${
            subMode === 'battle'
              ? 'hellas-btn-gold'
              : 'hellas-panel text-stone-300 hover:border-[#D4A14A]/60'
          }`}
        >
          <LohBattleIcon className="h-5 w-5" />
          Calculadora de Batalha
        </button>
      </div>

      {/* ================================================================ */}
      {/* MODO CAÇADA (HUNT) — TRILHA REAL DE FERIMENTOS + RECOMPENSAS     */}
      {/* ================================================================ */}
      {subMode === 'hunt' && selectedMonster && detailedHunt && (
        <div className="space-y-4">
          {/* Painel de Configuração da Caçada */}
          <div className="hellas-panel rounded-2xl p-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <label className="space-y-1 text-xs sm:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold uppercase tracking-wider text-[#F0CC7B]">
                    1. Escolha o Monstro da Caçada
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const idx = visibleMonsters.findIndex((m) => m.id === effectiveMonsterId);
                        setSpotlight({
                          kind: 'monster',
                          items: visibleMonsters,
                          index: Math.max(0, idx),
                        });
                      }}
                      className="inline-flex items-center gap-1 rounded border border-[#F0CC7B]/60 bg-amber-950/45 px-2 py-0.5 text-[10px] font-bold uppercase text-[#F0CC7B] hover:bg-amber-900/50"
                      title="Exibir ficha deste Monstro em Tela Cheia para a mesa"
                    >
                      <Maximize2 className="h-3 w-3" />
                      Modo Mesa
                    </button>
                    {hasMatchMonsters && (
                      <button
                        type="button"
                        onClick={() => setOnlyMatchMonsters((v) => !v)}
                        className="rounded border border-orange-500/40 bg-orange-950/35 px-2 py-0.5 text-[10px] font-bold uppercase text-orange-200 hover:border-orange-400"
                      >
                        {onlyMatchMonsters
                          ? `Da Mesa (${visibleMonsters.length}) · Ver Todos 15`
                          : `Todos os 15 · Filtrar Mesa (${matchMonsterIds?.length ?? 0})`}
                      </button>
                    )}
                  </div>
                </div>
                <select
                  value={effectiveMonsterId}
                  onChange={(e) => {
                    setSelectedMonsterId(e.target.value);
                    resetHuntBoard();
                  }}
                  className="min-h-[44px] w-full rounded-xl border border-[#D4A14A]/40 bg-[#120e0c] px-3 text-sm font-semibold text-amber-50"
                >
                  {visibleMonsters.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} {m.ptBrName && m.ptBrName !== m.name ? `(${m.ptBrName})` : ''} —{' '}
                      {m.woundsToKill} Ferimentos [{m.source.toUpperCase()}]
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 text-xs">
                <span className="font-semibold uppercase tracking-wider text-red-300">
                  Strength do Herói
                </span>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={heroStrength}
                  onChange={(e) => setHeroStrength(Math.max(1, Math.min(5, Number(e.target.value) || 1)))}
                  className="min-h-[44px] w-full rounded-xl border border-red-500/40 bg-[#120e0c] px-3 font-hud text-base font-bold text-white"
                />
              </label>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <label className="space-y-1">
                  <span className="text-stone-400">Injuries Antes</span>
                  <input
                    type="number"
                    min={0}
                    max={3}
                    value={heroInjuriesBefore}
                    onChange={(e) =>
                      setHeroInjuriesBefore(Math.max(0, Math.min(3, Number(e.target.value) || 0)))
                    }
                    className="min-h-[44px] w-full rounded-xl border border-stone-700 bg-[#120e0c] px-2.5 font-hud text-base font-bold text-white"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-rose-300">Injuries Agora</span>
                  <input
                    type="number"
                    min={0}
                    max={4}
                    value={injuriesTaken}
                    onChange={(e) =>
                      setInjuriesTaken(Math.max(0, Math.min(4, Number(e.target.value) || 0)))
                    }
                    className="min-h-[44px] w-full rounded-xl border border-rose-500/40 bg-[#120e0c] px-2.5 font-hud text-base font-bold text-rose-200"
                  />
                </label>
              </div>
            </div>

            {/* Lembrete imediato de compra de cartas */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-950/25 px-3.5 py-2.5 text-xs">
              <span className="text-amber-100">
                <strong className="text-[#F0CC7B]">Passo Inicial:</strong> compre{' '}
                <strong className="font-hud text-base text-white">{detailedHunt.cardsToDraw}</strong>{' '}
                Combat Cards (sem limite de mão durante a Hunt). Combos válidos:{' '}
                <strong>2 Espadas/Maças</strong> ou <strong>3 Arcos/Tochas</strong> = 1 Ferimento
                qualquer.
              </span>
              <label className="inline-flex cursor-pointer items-center gap-2 text-amber-200">
                <input
                  type="checkbox"
                  checked={endedBySpecialOrRetreat}
                  onChange={(e) => setEndedBySpecialOrRetreat(e.target.checked)}
                  className="h-4 w-4 accent-red-500"
                />
                <span>Encerrada por Special Attack / Recuo</span>
              </label>
            </div>

            {ruleset === 'up-3.2' && (
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-400/45 bg-cyan-950/30 px-3.5 py-2 text-xs text-cyan-100">
                <span>
                  <strong className="text-cyan-300">Δ UP 3.2:</strong> Monstro ataca{' '}
                  <strong>PRIMEIRO</strong>! Recompensas de Wounds são <strong>instantâneas</strong>.
                  Se outro jogador tiver 4+ Control Tokens no Monstro abatido, ele leva a Bandeja!
                </span>
                <label className="inline-flex items-center gap-2">
                  <span className="text-[11px] font-semibold">Wounds de Outro Jogador:</span>
                  <input
                    type="number"
                    min={0}
                    max={7}
                    value={otherPlayerWoundsCount}
                    onChange={(e) =>
                      setOtherPlayerWoundsCount(Math.max(0, Math.min(7, Number(e.target.value) || 0)))
                    }
                    className="h-8 w-14 rounded border border-cyan-400/50 bg-[#0d1015] px-2 text-center font-hud text-sm font-bold text-white"
                  />
                </label>
              </div>
            )}
          </div>

          {/* Trilha Interativa Real de Ferimentos do Monstro + Arte Real da Ficha */}
          <div className="loh-monster-frame rounded-xl p-4">
            <div className="mb-3 grid gap-4 md:grid-cols-[220px_1fr]">
              <div className="overflow-hidden rounded-lg border border-orange-500/50 bg-[#090b0e] shadow-xl">
                <img
                  src={getMonsterArtPath(selectedMonster.id)}
                  alt={selectedMonster.name}
                  className="h-44 w-full object-cover object-center md:h-full"
                />
              </div>

              <div className="flex flex-col justify-between">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-2xl font-bold uppercase text-[#F0CC7B]">
                      2. {selectedMonster.name}{' '}
                      {selectedMonster.ptBrName && selectedMonster.ptBrName !== selectedMonster.name
                        ? `(${selectedMonster.ptBrName})`
                        : ''}
                    </h3>
                    <p className="font-rules text-xs text-stone-300">
                      Toque em cada slot para alternar:{' '}
                      <span className="text-stone-300">Intacto</span> →{' '}
                      <span className="font-semibold text-orange-400">Causado NESTA Caçada</span> →{' '}
                      <span className="font-semibold text-amber-400">Ferimento Anterior</span>
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={keepWoundsForNextRound}
                      className="min-h-[36px] rounded-md border border-amber-500/45 bg-amber-500/15 px-2.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
                    >
                      Fixar p/ Próx. Caçada
                    </button>
                    <button
                      type="button"
                      onClick={resetHuntBoard}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-stone-700 bg-[#101318] px-2.5 text-xs text-stone-300 hover:text-white"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Limpar
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {selectedMonster.woundSlots.map((slot, idx) => {
                    const st = slotStates[slot.id] ?? 'intact';
                    const cardStyle =
                      st === 'this-hunt'
                        ? 'border-orange-400 bg-gradient-to-br from-red-900/90 via-red-950/95 to-[#1f0b0b] text-white shadow-lg shadow-red-950/60 ring-2 ring-orange-400/60'
                        : st === 'prior'
                          ? 'border-amber-500/50 bg-amber-950/35 text-amber-200/85'
                          : 'border-stone-700/80 bg-[#0d1014] text-stone-200 hover:border-[#F0CC7B]/70';

                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => cycleSlotState(slot.id)}
                        className={`flex flex-col items-start justify-between gap-2 rounded-lg border p-2.5 text-left transition ${cardStyle}`}
                      >
                        <div className="flex w-full items-center justify-between gap-1">
                          <span className="inline-flex items-center gap-1.5 font-hud text-base font-bold uppercase">
                            <WeaponIcon
                              weapon={slot.weapon}
                              className={`h-5 w-5 ${
                                slot.reward === 'priest'
                                  ? 'text-sky-300'
                                  : slot.reward === 'artifact'
                                    ? 'text-amber-300'
                                    : 'text-stone-200'
                              }`}
                            />
                            {WEAPON_LABELS[slot.weapon]}
                          </span>
                          <span className="font-hud text-xs opacity-70">#{idx + 1}</span>
                        </div>

                        <WoundRewardBadge reward={slot.reward} />

                        <span
                          className={`w-full rounded px-2 py-0.5 text-center text-[10px] font-bold uppercase tracking-wider ${
                            st === 'this-hunt'
                              ? 'bg-orange-500 text-[#0b0d10]'
                              : st === 'prior'
                                ? 'bg-amber-500/25 text-amber-200'
                                : 'bg-stone-800/80 text-stone-400'
                          }`}
                        >
                          {st === 'this-hunt'
                            ? '✓ Dano NESTA Caçada'
                            : st === 'prior'
                              ? '● Ferimento Anterior'
                              : 'Intacto'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Resumo dos Ferimentos Causados */}
            <div className="mt-3 grid grid-cols-3 gap-2 text-center font-hud">
              <div className="rounded-xl border border-stone-800 bg-[#120e0c] p-2">
                <p className="text-[11px] uppercase text-stone-400">Anteriores</p>
                <p className="text-xl font-bold text-amber-300">{detailedHunt.priorWoundsCount}</p>
              </div>
              <div className="rounded-xl border border-red-500/40 bg-red-950/30 p-2">
                <p className="text-[11px] uppercase text-red-200">Causados Agora</p>
                <p className="text-xl font-bold text-red-400">+{detailedHunt.newWoundsCount}</p>
              </div>
              <div className="rounded-xl border border-[#D4A14A]/40 bg-[#1a130e] p-2">
                <p className="text-[11px] uppercase text-[#F0CC7B]">Total no Monstro</p>
                <p className="text-xl font-bold text-white">
                  {detailedHunt.totalWoundsAfter} / {detailedHunt.woundsToKill}
                </p>
              </div>
            </div>
          </div>

          {/* ============================================================== */}
          {/* PAINEL PRINCIPAL DE DESFECHO & RECOMPENSAS (SUCESSO vs FALHA)  */}
          {/* ============================================================== */}
          <div
            className={`rounded-2xl border-2 p-5 shadow-2xl ${
              detailedHunt.outcome === 'slain'
                ? 'border-emerald-400 bg-gradient-to-br from-emerald-950/90 via-[#10261b] to-[#17120c]'
                : detailedHunt.outcome === 'wounded-survived'
                  ? 'border-amber-400/80 bg-gradient-to-br from-amber-950/80 via-[#271b0f] to-[#15100c]'
                  : 'border-rose-500/80 bg-gradient-to-br from-rose-950/85 via-[#2a1014] to-[#150c0d]'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                {detailedHunt.outcome === 'slain' ? (
                  <Trophy className="mt-0.5 h-8 w-8 shrink-0 text-[#F0CC7B]" />
                ) : detailedHunt.outcome === 'wounded-survived' ? (
                  <Sparkles className="mt-0.5 h-7 w-7 shrink-0 text-amber-300" />
                ) : (
                  <XCircle className="mt-0.5 h-7 w-7 shrink-0 text-rose-400" />
                )}
                <div>
                  <h3 className="font-display text-lg font-bold text-white">
                    {detailedHunt.outcomeTitle}
                  </h3>
                  <p className="mt-0.5 text-sm text-stone-200">{detailedHunt.outcomeSummary}</p>
                </div>
              </div>

              {detailedHunt.outcome === 'slain' && onRecordMonsterSlain && (
                <button
                  type="button"
                  disabled={slainRecorded}
                  onClick={() => {
                    onRecordMonsterSlain(selectedMonster.name);
                    setSlainRecorded(true);
                  }}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-400 px-4 text-xs font-bold text-[#0c1410] shadow-lg transition hover:bg-emerald-300 disabled:opacity-50"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {slainRecorded ? 'Abate Registrado (+1 Monstro)' : 'Registrar Abate na Partida'}
                </button>
              )}
            </div>

            {/* O QUE VOCÊ GANHA */}
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {/* Recompensa de Abate (Sucesso Total) */}
              <div className="rounded-xl border border-white/10 bg-black/35 p-3.5">
                <p className="font-hud text-xs font-bold uppercase tracking-wider text-[#F0CC7B]">
                  Recompensa de Abate (Sucesso)
                </p>
                {detailedHunt.killRewards.length > 0 ? (
                  <ul className="mt-2 space-y-1.5 text-xs font-semibold text-emerald-200">
                    {detailedHunt.killRewards.map((r) => (
                      <li key={r}>✓ {r}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-xs text-stone-400">
                    Monstro ainda vivo ({detailedHunt.remainingWounds} ferimento(s) restante(s)).
                    Você NÃO ganha a bandeja nem o Artifact do Monstro ainda.
                  </p>
                )}
              </div>

              {/* Recompensa dos Ferimentos Causados NESTA Caçada */}
              <div className="rounded-xl border border-white/10 bg-black/35 p-3.5">
                <p className="font-hud text-xs font-bold uppercase tracking-wider text-sky-300">
                  Recompensa pelos Danos Feitos Agora
                </p>
                <p className="mt-2 text-xs font-semibold text-white">
                  {detailedHunt.woundRewardInstruction}
                </p>
                {detailedHunt.newWoundSlots.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {detailedHunt.newWoundSlots.map((slot) => (
                      <span
                        key={slot.id}
                        className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2 py-0.5 text-[11px] text-stone-200"
                      >
                        <WeaponIcon weapon={slot.weapon} className="h-3.5 w-3.5" />
                        {WEAPON_LABELS[slot.weapon]}
                        {slot.reward === 'priest'
                          ? ' (☥ Priest)'
                          : slot.reward === 'artifact'
                            ? ' (◎ Artifact)'
                            : ''}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {detailedHunt.survivalNotes.length > 0 && (
              <ul className="mt-3 space-y-1 border-t border-white/10 pt-3 text-xs text-stone-300">
                {detailedHunt.survivalNotes.map((note) => (
                  <li key={note}>• {note}</li>
                ))}
              </ul>
            )}
          </div>

          {/* Ficha de Ataques do Monstro + Monster Die */}
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="hellas-panel space-y-2 rounded-2xl p-4 text-xs">
              <h3 className="flex items-center gap-2 font-display text-sm font-bold text-red-300">
                <ShieldAlert className="h-4 w-4" />
                Contra-Ataque &amp; Fluxo da Rodada de Caçada
              </h3>
              <p className="text-stone-300">
                <strong className="text-[#F0CC7B]">Contra-Ataque:</strong> Oponente à esquerda saca{' '}
                <strong>2 Monster Attack Cards</strong> e escolhe 1. Se você defender (Força ≥
                Ataque), compre <strong>2 Combat Cards</strong>; se não defender, siga a carta e
                compre <strong>1 Combat Card</strong> (se fosse levar o 4º Dano, a Caçada encerra
                imediatamente!).
              </p>
              <div className="rounded-xl border border-red-500/35 bg-red-950/30 p-3">
                <p className="text-red-200">
                  <strong>Special Attack:</strong> {selectedMonster.specialAttack}
                </p>
                <p className="mt-1 text-amber-200">
                  <strong>Region Attack:</strong> {selectedMonster.regionAttack}
                </p>
                {selectedMonster.passive && (
                  <p className="mt-1 text-cyan-200">
                    <strong>Passiva:</strong> {selectedMonster.passive}
                  </p>
                )}
              </div>
            </div>

            <div className="hellas-panel flex flex-col justify-between rounded-2xl p-4">
              <div>
                <h3 className="font-display text-sm font-bold text-[#F0CC7B]">
                  Dado de Monstro (Monster Die)
                </h3>
                <p className="mt-1 text-xs text-stone-400">
                  Role na Fase dos Monstros (após Build Monument) para cada Monstro ativo no mapa.
                </p>
                {lastDie && (
                  <div className="mt-3 rounded-xl border border-red-500/45 bg-red-950/40 p-3.5">
                    <p className="font-display text-base font-bold text-red-200">{lastDie.label}</p>
                    <p className="mt-1 text-xs text-stone-200">{lastDie.instruction}</p>
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setLastDie(rollOfficialMonsterDie())}
                className="mt-4 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-700 to-rose-600 font-display text-sm font-bold text-white shadow-lg transition hover:from-red-600 hover:to-rose-500"
              >
                <Dices className="h-5 w-5" />
                Rolar Monster Die
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* MODO BATALHA ENTRE HOPLITAS                                      */}
      {/* ================================================================ */}
      {subMode === 'battle' && (
        <div className="space-y-4">
          <div className="hellas-panel rounded-2xl p-4">
            <div className="grid grid-cols-3 items-center gap-2 text-center">
              <div className="rounded-xl border border-red-500/30 bg-red-950/25 p-3">
                <p className="font-hud text-xs font-bold uppercase text-red-300">Atacante</p>
                <p className="font-hud text-4xl font-bold text-white">
                  {battleResult.attacker.totalStrength}
                </p>
                <p className="text-xs text-red-200/80">
                  Baixas: {battleResult.attackerTotalLosses}H
                </p>
              </div>
              <div>
                <p className="rounded-full border border-[#F0CC7B]/60 bg-[#D4A14A]/20 px-3 py-1.5 font-display text-xs font-bold text-[#F0CC7B]">
                  {battleResult.winner === 'attacker'
                    ? 'VITÓRIA ATACANTE'
                    : battleResult.winner === 'tie-defender'
                      ? 'EMPATE → DEFENSOR'
                      : 'VITÓRIA DEFENSOR'}
                </p>
                <p className="mt-1.5 text-[11px] text-stone-400">Defensor joga 1ª carta</p>
              </div>
              <div className="rounded-xl border border-sky-500/30 bg-sky-950/25 p-3">
                <p className="font-hud text-xs font-bold uppercase text-sky-300">Defensor</p>
                <p className="font-hud text-4xl font-bold text-white">
                  {battleResult.defender.totalStrength}
                </p>
                <p className="text-xs text-sky-200/80">
                  Baixas: {battleResult.defenderTotalLosses}H
                </p>
              </div>
            </div>

            {(battleResult.attacker.casualtyLimitExceeded ||
              battleResult.defender.casualtyLimitExceeded) && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-500/70 bg-rose-950/50 p-2.5 text-xs text-rose-200">
                <AlertOctagon className="h-4 w-4 shrink-0 text-rose-400" />
                <span>
                  Atenção: o total de Casualty Symbols excede o nº de Hoplites de um dos lados
                  (jogada ilegal pela regra oficial!).
                </span>
              </div>
            )}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {(
              [
                {
                  key: 'attacker' as const,
                  title: 'Exército Atacante',
                  accent: 'border-red-500/35',
                  side: attacker,
                  setSide: setAttacker,
                  breakdown: battleResult.attacker,
                },
                {
                  key: 'defender' as const,
                  title: 'Exército Defensor (joga 1º)',
                  accent: 'border-sky-500/35',
                  side: defender,
                  setSide: setDefender,
                  breakdown: battleResult.defender,
                },
              ] as const
            ).map(({ key, title, accent, side, setSide, breakdown }) => (
              <div key={key} className={`hellas-panel rounded-2xl border p-4 ${accent}`}>
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    {side.heroId && <HeroCrest heroId={side.heroId} />}
                    <h3 className="font-display text-sm font-bold text-[#F0CC7B]">{title}</h3>
                    {side.heroId && (
                      <button
                        type="button"
                        onClick={() => {
                          const idx = heroes.findIndex((h) => h.id === side.heroId);
                          setSpotlight({ kind: 'hero', items: heroes, index: Math.max(0, idx) });
                        }}
                        className="inline-flex items-center gap-1 rounded border border-cyan-400/50 bg-cyan-950/40 px-2 py-0.5 text-[10px] font-bold uppercase text-cyan-200 hover:bg-cyan-900/50"
                        title="Abrir ficha deste Herói em Tela Cheia"
                      >
                        <Maximize2 className="h-3 w-3" />
                        Ficha
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSide(createDefaultSide(side.heroId, 3))}
                    className="inline-flex items-center gap-1 text-xs text-stone-400 hover:text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Limpar
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <label className="space-y-1">
                    <span className="text-stone-400">Herói</span>
                    <select
                      value={side.heroId ?? ''}
                      onChange={(e) =>
                        setSide({ ...side, heroId: (e.target.value || null) as HeroId | null })
                      }
                      className="min-h-[38px] w-full rounded-lg border border-stone-700 bg-[#120e0c] px-2 text-stone-100"
                    >
                      <option value="">Sem Herói</option>
                      {heroes.map((h) => (
                        <option key={h.id} value={h.id}>
                          {h.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="text-stone-400">Hoplites</span>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={side.hoplites}
                      onChange={(e) =>
                        setSide({ ...side, hoplites: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className="min-h-[38px] w-full rounded-lg border border-stone-700 bg-[#120e0c] px-2 text-stone-100"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="text-stone-400">Fortificação</span>
                    <select
                      value={side.fortifiedBonus}
                      onChange={(e) =>
                        setSide({
                          ...side,
                          fortifiedBonus: Number(e.target.value) as 0 | 1 | 2,
                        })
                      }
                      className="min-h-[38px] w-full rounded-lg border border-stone-700 bg-[#120e0c] px-2 text-stone-100"
                    >
                      <option value={0}>Nenhuma (+0)</option>
                      <option value={1}>Cidade (+1)</option>
                      <option value={2}>Sparta (+2)</option>
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="text-stone-400">Bônus Extra (Efeitos/Artef.)</span>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={side.extraStrengthBonus}
                      onChange={(e) =>
                        setSide({
                          ...side,
                          extraStrengthBonus: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="min-h-[38px] w-full rounded-lg border border-stone-700 bg-[#120e0c] px-2 text-stone-100"
                    />
                  </label>
                </div>

                <div className="mt-3">
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-semibold text-stone-200">
                      Cartas Jogadas ({side.cardIds.length}) · Caveiras:{' '}
                      <strong className="text-rose-300">{breakdown.totalCasualties}</strong>
                    </span>
                    {side.cardIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() => removeLastCard(key)}
                        className="text-rose-300 hover:underline"
                      >
                        Remover última
                      </button>
                    )}
                  </div>
                  <div className="flex max-h-36 flex-wrap gap-1.5 overflow-y-auto rounded-xl border border-stone-800 bg-[#0e0a08] p-2">
                    {combatCards.map((card) => (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => addCardToSide(key, card.id)}
                        className="rounded-lg border border-[#D4A14A]/35 bg-[#1d1612] px-2 py-1 text-[11px] text-amber-50 transition hover:border-[#F0CC7B] hover:bg-[#2a1f18]"
                      >
                        {card.name} ({card.strength}
                        {card.casualties > 0 ? ` · ${'☠'.repeat(card.casualties)}` : ''})
                      </button>
                    ))}
                  </div>
                </div>

                {breakdown.notes.length > 0 && (
                  <ul className="mt-2.5 space-y-1 text-xs text-amber-200">
                    {breakdown.notes.map((n) => (
                      <li key={n}>• {n}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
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
