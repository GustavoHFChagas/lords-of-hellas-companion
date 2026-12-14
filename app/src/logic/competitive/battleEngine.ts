import type {
  BattleResolutionResult,
  BattleSideBreakdown,
  BattleSideInput,
} from '../../models/competitive';
import type { RulesetId } from '../../models/ruleset';
import { COMBAT_CARD_CATALOG } from '../data/combatCards';

const CARD_BY_ID = new Map(COMBAT_CARD_CATALOG.map((c) => [c.id, c]));

export function evaluateBattleSide(
  side: BattleSideInput,
  ruleset: RulesetId = 'official',
): BattleSideBreakdown {
  const notes: string[] = [];

  let cardBaseStrength = 0;
  let totalCasualties = 0;

  for (const cardId of side.cardIds) {
    const card = CARD_BY_ID.get(cardId);
    if (!card) continue;
    cardBaseStrength += card.strength;
    totalCasualties += card.casualties;
  }

  let heroAbilityBonus = 0;

  if (side.heroId === 'leonidas' && totalCasualties > 0) {
    // Regra final retail do Leonidas: +1 Strength por CADA Casualty Symbol nas Combat Cards!
    heroAbilityBonus += totalCasualties;
    notes.push(`Leonidas: +${totalCasualties} Força (+1 por cada Casualty Symbol nas cartas).`);
  }

  if (side.heroId === 'achilles' && side.heroPresent) {
    const achillesBonus = Math.min(side.heroSpeed, side.heroStrength);
    heroAbilityBonus += achillesBonus;
    notes.push(
      `Achilles presente: +${achillesBonus} Força (menor entre Speed ${side.heroSpeed} e Strength ${side.heroStrength}).`,
    );
  }

  if (side.heroId === 'hector' && side.fortifiedBonus > 0) {
    heroAbilityBonus += 1;
    notes.push('Hector: +1 Força adicional por Hoplite Fortificado.');
  }

  const hopliteStrength = Math.max(0, side.hoplites);
  const fortificationStrength = side.fortifiedBonus;
  const extraBonus = side.extraStrengthBonus;

  const casualtyLimitExceeded = totalCasualties > hopliteStrength;
  if (casualtyLimitExceeded) {
    notes.push(
      `ILEGAL: ${totalCasualties} Casualty Symbols excedem seus ${hopliteStrength} Hoplites na Batalha!`,
    );
  }

  const maxCardsAllowed = ruleset === 'up-3.2' ? Math.max(1, side.heroLeadership) : 4;
  const cardLimitExceeded = side.cardIds.length > maxCardsAllowed;
  if (cardLimitExceeded) {
    notes.push(
      ruleset === 'up-3.2'
        ? `UP 3.2: ${side.cardIds.length} cartas excedem seu Leadership (${maxCardsAllowed})! (+1 apenas se controlar Troy)`
        : `Limite de mão/combate padrão é 4 cartas (ou 5 controlando Troy).`,
    );
  }

  const totalStrength =
    hopliteStrength + fortificationStrength + cardBaseStrength + heroAbilityBonus + extraBonus;

  return {
    hopliteStrength,
    fortificationStrength,
    cardBaseStrength,
    heroAbilityBonus,
    extraBonus,
    totalStrength,
    totalCasualties,
    casualtyLimitExceeded,
    cardLimitExceeded,
    notes,
  };
}

export function resolveBattle(
  attackerInput: BattleSideInput,
  defenderInput: BattleSideInput,
  ruleset: RulesetId = 'official',
): BattleResolutionResult {
  const attacker = evaluateBattleSide(attackerInput, ruleset);
  const defender = evaluateBattleSide(defenderInput, ruleset);

  // Empate favorece o Defensor no Lords of Hellas!
  let winner: BattleResolutionResult['winner'];
  if (attacker.totalStrength > defender.totalStrength) {
    winner = 'attacker';
  } else if (attacker.totalStrength === defender.totalStrength) {
    winner = 'tie-defender';
  } else {
    winner = 'defender';
  }

  // Ambos sofrem baixas iguais aos seus próprios Casualty Symbols; perdedor perde +1 Hoplite extra e recua!
  const attackerTotalLosses = Math.min(
    attacker.hopliteStrength,
    attacker.totalCasualties + (winner === 'attacker' ? 0 : 1),
  );
  const defenderTotalLosses = Math.min(
    defender.hopliteStrength,
    defender.totalCasualties + (winner === 'attacker' ? 1 : 0),
  );

  return {
    attacker,
    defender,
    winner,
    attackerTotalLosses,
    defenderTotalLosses,
  };
}
