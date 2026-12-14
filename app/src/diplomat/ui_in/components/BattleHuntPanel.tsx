import { useMemo, useState } from 'react';
import type { BattleSideInput } from '../../../models/competitive';
import type { CombatCardSpec, HeroId, HeroSpec, MonsterSpec } from '../../../models/entities';
import {
  calculateBattle,
  calculateHunt,
  rollOfficialMonsterDie,
  type MonsterDieResult,
} from '../../../controllers/competitiveController';
import { Swords, Skull, Dices, AlertOctagon, RotateCcw } from 'lucide-react';

interface BattleHuntPanelProps {
  readonly heroes: readonly HeroSpec[];
  readonly monsters: readonly MonsterSpec[];
  readonly combatCards: readonly CombatCardSpec[];
}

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

export function BattleHuntPanel({ heroes, monsters, combatCards }: BattleHuntPanelProps) {
  const [subMode, setSubMode] = useState<'battle' | 'hunt'>('battle');
  const [attacker, setAttacker] = useState<BattleSideInput>(() => createDefaultSide('leonidas', 3));
  const [defender, setDefender] = useState<BattleSideInput>(() => createDefaultSide('achilles', 3));

  const [selectedMonsterId, setSelectedMonsterId] = useState<string>(monsters[0]?.id ?? 'minotaur');
  const [heroStrength, setHeroStrength] = useState<number>(2);
  const [currentWounds, setCurrentWounds] = useState<number>(0);
  const [newWounds, setNewWounds] = useState<number>(2);
  const [lastDie, setLastDie] = useState<MonsterDieResult | null>(null);

  const battleResult = useMemo(() => calculateBattle(attacker, defender), [attacker, defender]);
  const selectedMonster = useMemo(
    () => monsters.find((m) => m.id === selectedMonsterId) ?? monsters[0],
    [monsters, selectedMonsterId],
  );
  const huntPreview = useMemo(
    () => calculateHunt(selectedMonsterId, heroStrength, currentWounds, newWounds),
    [selectedMonsterId, heroStrength, currentWounds, newWounds],
  );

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
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setSubMode('battle')}
          className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl font-semibold transition ${
            subMode === 'battle'
              ? 'bg-[#C89B54] text-[#0C0E13]'
              : 'border border-slate-800 bg-[#151922] text-slate-300'
          }`}
        >
          <Swords className="h-4 w-4" />
          Assistente de Batalha
        </button>
        <button
          type="button"
          onClick={() => setSubMode('hunt')}
          className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl font-semibold transition ${
            subMode === 'hunt'
              ? 'bg-rose-500 text-white'
              : 'border border-slate-800 bg-[#151922] text-slate-300'
          }`}
        >
          <Skull className="h-4 w-4" />
          Caçada (Hunt) &amp; Monster Die
        </button>
      </div>

      {subMode === 'battle' && (
        <div className="space-y-4">
          {/* Placar de Resultado */}
          <div className="rounded-2xl border border-[#C89B54]/40 bg-[#151922] p-4">
            <div className="grid grid-cols-3 items-center gap-2 text-center">
              <div>
                <p className="text-xs font-semibold uppercase text-rose-300">Atacante</p>
                <p className="font-hud text-4xl font-bold text-white">
                  {battleResult.attacker.totalStrength}
                </p>
                <p className="text-xs text-slate-400">
                  Baixas: {battleResult.attackerTotalLosses}H
                </p>
              </div>
              <div>
                <p className="rounded-full border border-[#C89B54]/50 bg-[#C89B54]/15 px-3 py-1 font-display text-xs font-bold text-[#E6C27A]">
                  {battleResult.winner === 'attacker'
                    ? 'VITÓRIA ATACANTE'
                    : battleResult.winner === 'tie-defender'
                      ? 'EMPATE → DEFENSOR'
                      : 'VITÓRIA DEFENSOR'}
                </p>
                <p className="mt-1 text-[11px] text-slate-400">Defensor joga 1º</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-cyan-300">Defensor</p>
                <p className="font-hud text-4xl font-bold text-white">
                  {battleResult.defender.totalStrength}
                </p>
                <p className="text-xs text-slate-400">
                  Baixas: {battleResult.defenderTotalLosses}H
                </p>
              </div>
            </div>

            {(battleResult.attacker.casualtyLimitExceeded ||
              battleResult.defender.casualtyLimitExceeded) && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-500/60 bg-rose-500/15 p-2.5 text-xs text-rose-200">
                <AlertOctagon className="h-4 w-4 shrink-0 text-rose-400" />
                <span>
                  Atenção: o total de Casualty Symbols excede o nº de Hoplites de um dos lados
                  (jogada ilegal pela regra oficial!).
                </span>
              </div>
            )}
          </div>

          {/* Painéis Atacante e Defensor */}
          <div className="grid gap-4 lg:grid-cols-2">
            {(
              [
                {
                  key: 'attacker' as const,
                  title: 'Atacante',
                  side: attacker,
                  setSide: setAttacker,
                  breakdown: battleResult.attacker,
                },
                {
                  key: 'defender' as const,
                  title: 'Defensor (joga 1º)',
                  side: defender,
                  setSide: setDefender,
                  breakdown: battleResult.defender,
                },
              ] as const
            ).map(({ key, title, side, setSide, breakdown }) => (
              <div key={key} className="rounded-2xl border border-slate-800 bg-[#151922] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-[#E6C27A]">{title}</h3>
                  <button
                    type="button"
                    onClick={() => setSide(createDefaultSide(side.heroId, 3))}
                    className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Limpar
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <label className="space-y-1">
                    <span className="text-slate-400">Herói</span>
                    <select
                      value={side.heroId ?? ''}
                      onChange={(e) =>
                        setSide({ ...side, heroId: (e.target.value || null) as HeroId | null })
                      }
                      className="min-h-[38px] w-full rounded-lg border border-slate-700 bg-slate-900 px-2 text-slate-200"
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
                    <span className="text-slate-400">Hoplites</span>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={side.hoplites}
                      onChange={(e) =>
                        setSide({ ...side, hoplites: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className="min-h-[38px] w-full rounded-lg border border-slate-700 bg-slate-900 px-2 text-slate-200"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="text-slate-400">Fortificação</span>
                    <select
                      value={side.fortifiedBonus}
                      onChange={(e) =>
                        setSide({
                          ...side,
                          fortifiedBonus: Number(e.target.value) as 0 | 1 | 2,
                        })
                      }
                      className="min-h-[38px] w-full rounded-lg border border-slate-700 bg-slate-900 px-2 text-slate-200"
                    >
                      <option value={0}>Nenhuma (+0)</option>
                      <option value={1}>Cidade (+1)</option>
                      <option value={2}>Sparta (+2)</option>
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="text-slate-400">Bônus Extra (Efeitos/Artef.)</span>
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
                      className="min-h-[38px] w-full rounded-lg border border-slate-700 bg-slate-900 px-2 text-slate-200"
                    />
                  </label>
                </div>

                {/* Seletor rápido de Cartas de Combate */}
                <div className="mt-3">
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-300">
                      Cartas Jogadas ({side.cardIds.length}) · Caveiras: {breakdown.totalCasualties}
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
                  <div className="flex max-h-36 flex-wrap gap-1.5 overflow-y-auto rounded-xl border border-slate-800 bg-[#0C0E13] p-2">
                    {combatCards.map((card) => (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => addCardToSide(key, card.id)}
                        className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-200 hover:border-[#C89B54]"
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

      {subMode === 'hunt' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-3 rounded-2xl border border-slate-800 bg-[#151922] p-4">
            <h3 className="font-display text-base font-bold text-[#E6C27A]">
              Assistente de Caçada (Hunt)
            </h3>

            <label className="block space-y-1 text-xs">
              <span className="text-slate-400">Monstro Alvo</span>
              <select
                value={selectedMonsterId}
                onChange={(e) => {
                  setSelectedMonsterId(e.target.value);
                  setCurrentWounds(0);
                }}
                className="min-h-[42px] w-full rounded-xl border border-slate-700 bg-slate-900 px-3 text-sm text-white"
              >
                {monsters.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} {m.ptBrName ? `(${m.ptBrName})` : ''} — {m.woundsToKill} Wounds
                  </option>
                ))}
              </select>
            </label>

            <div className="grid grid-cols-3 gap-2 text-xs">
              <label className="space-y-1">
                <span className="text-slate-400">Strength Herói</span>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={heroStrength}
                  onChange={(e) => setHeroStrength(Math.max(1, Number(e.target.value) || 1))}
                  className="min-h-[40px] w-full rounded-lg border border-slate-700 bg-slate-900 px-2 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Wounds Atuais</span>
                <input
                  type="number"
                  min={0}
                  max={7}
                  value={currentWounds}
                  onChange={(e) => setCurrentWounds(Math.max(0, Number(e.target.value) || 0))}
                  className="min-h-[40px] w-full rounded-lg border border-slate-700 bg-slate-900 px-2 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Novos Wounds</span>
                <input
                  type="number"
                  min={0}
                  max={7}
                  value={newWounds}
                  onChange={(e) => setNewWounds(Math.max(0, Number(e.target.value) || 0))}
                  className="min-h-[40px] w-full rounded-lg border border-slate-700 bg-slate-900 px-2 text-white"
                />
              </label>
            </div>

            {huntPreview && selectedMonster && (
              <div className="space-y-2 rounded-xl border border-slate-800 bg-[#0C0E13] p-3 text-xs">
                <p className="text-cyan-300">
                  <strong>1. Compra:</strong> compre <strong>{huntPreview.cardsToDraw}</strong>{' '}
                  Combat Cards (sem limite de mão durante a Hunt).
                </p>
                <p className="text-slate-200">
                  <strong>2. Dano:</strong> {huntPreview.currentWounds}/{huntPreview.woundsToKill}{' '}
                  Wounds →{' '}
                  {huntPreview.isSlain ? (
                    <span className="font-bold text-emerald-300">
                      MONSTRO ABATIDO! Ganhe Bandeja + {huntPreview.rewardArtifact} + Glory Token!
                    </span>
                  ) : (
                    <span>faltam {huntPreview.remainingWounds} Wounds.</span>
                  )}
                </p>
                <p className="text-rose-300">
                  <strong>Special Attack:</strong> {selectedMonster.specialAttack}
                </p>
                <p className="text-amber-300">
                  <strong>Region Attack:</strong> {selectedMonster.regionAttack}
                </p>
                {selectedMonster.passive && (
                  <p className="text-slate-300">
                    <strong>Passiva:</strong> {selectedMonster.passive}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#151922] p-4">
            <div>
              <h3 className="font-display text-base font-bold text-[#E6C27A]">
                Dado de Monstro (Monster Die)
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Use na Fase dos Monstros (após Build Monument) para cada Monstro ativo no tabuleiro.
              </p>

              {lastDie && (
                <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-950/30 p-4">
                  <p className="font-display text-lg font-bold text-rose-200">{lastDie.label}</p>
                  <p className="mt-1 text-sm text-slate-200">{lastDie.instruction}</p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setLastDie(rollOfficialMonsterDie())}
              className="mt-4 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-rose-600 font-display text-sm font-bold text-white transition hover:bg-rose-500"
            >
              <Dices className="h-5 w-5" />
              Rolar Monster Die
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
