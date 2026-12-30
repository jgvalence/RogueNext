import type {
  CardDefinition,
  CardInstance,
  CardUpgradeBranch,
} from "../src/game/schemas/cards";
import {
  getBuildProfile,
  type BuildPath,
} from "../src/game/engine/build-profile";
import { buildUpgradedCardDefinition } from "../src/game/engine/card-upgrades";
import type { GameAction } from "../src/app/game/_providers/game-reducer";
import type { CombatState } from "../src/game/schemas/combat-state";
import { getLastingValue } from "./simulation-lasting-powers";

export type BuildType = "mixed" | BuildPath;

/** How many turns a power has left once played in an ordinary fight. */
const ORDINARY_TURNS = 3;

/** A card whose price goes down in a fight is rarely paid in full. */
export function getUsualCost({
  energyCost,
  costReduction,
}: CardDefinition): number {
  if (!costReduction) return energyCost;
  // One ally at most counts, and few cards go to the archives twice.
  const isSlow =
    costReduction.per === "ALLY" || costReduction.per === "ARCHIVED_TURN";
  return Math.max(1, energyCost - (isSlow ? 1 : 2));
}

/** A transparent draft heuristic, not an estimate of a human win probability. */
export function scoreCardForBuild(
  card: CardDefinition | undefined,
  build: BuildType
): number {
  // Temporary boss-generated status cards can be absent from the static catalogue.
  if (!card || card.type === "STATUS" || card.type === "CURSE") return -1000;
  let utility = 0;
  for (const effect of card.effects) {
    switch (effect.type) {
      case "DAMAGE":
        utility += effect.value * (card.targeting === "ALL_ENEMIES" ? 1.6 : 1);
        break;
      case "BLOCK":
        utility += effect.value * 0.8;
        break;
      case "HEAL":
        utility += effect.value * 1.2;
        break;
      case "DRAW_CARDS":
        utility += effect.value * 4;
        break;
      case "GAIN_ENERGY":
        utility += effect.value * 6;
        break;
      case "GAIN_INK":
        utility += effect.value * 2.5;
        break;
      case "KEEP_BLOCK":
        utility += effect.value;
        break;
      case "DAMAGE_ON_EXHAUST":
        utility += effect.value * 2;
        break;
      case "BLOCK_EACH_TURN":
      case "THORNS_EACH_TURN":
        utility += effect.value * 3;
        break;
      case "THIRD_CARD_REWARD":
        utility += effect.value * 10;
        break;
      case "STRENGTH_ON_INK_SPENT":
        utility += effect.value * 9;
        break;
      case "DRAW_IF_TARGET_HAS_DEBUFF":
      case "EXHAUST_CLOGS_IN_DISCARD":
        utility += 2;
        break;
      case "DISCARD_CHOICE":
        utility += effect.value;
        break;
      case "NEXT_INK_DISCOUNT":
        utility += effect.value * 2.5;
        break;
      case "KEEP_BLOCK_NEXT_TURN":
        utility += effect.value * 0.4;
        break;
      case "SAP_NEXT_ATTACK":
        utility += effect.value * 0.5;
        break;
      case "DAMAGE_IF_ATTACK_PLAYED":
        utility += effect.value * 0.7;
        break;
      case "POISON_ON_WEAK_ATTACK":
        utility += effect.value * 1.8;
        break;
      case "DAMAGE_PER_CARD_IN_HAND":
        utility += effect.value * 3;
        break;
      case "BLOCK_PER_CARD_PLAYED":
        utility += effect.value * 2.5;
        break;
      // One or the other, never both.
      case "DAMAGE_WITHOUT_BLOCK":
      case "BLOCK_WITH_BLOCK":
        utility += effect.value * 0.5;
        break;
      case "STRENGTH_IF_ENEMY_DIED":
        utility += effect.value * 1.5;
        break;
      case "ALLY_ACTS":
        utility += 5 + effect.value * 0.3;
        break;
      case "ALLY_GUARD":
        utility += 4 + effect.value * 0.3;
        break;
      case "CALL_FAMILIAR":
        utility += 4 + effect.value * 1.2;
        break;
      case "SEND_ALLY_AWAY":
        utility += effect.value * 3;
        break;
      case "INK_STAIN":
        utility += effect.value * 2;
        break;
      case "INK_DEBT":
        utility -= effect.value * 1.2;
        break;
      case "BLOCK_IF_NO_INK":
        utility += effect.value * 0.4;
        break;
      case "COIN_FLIP":
        utility +=
          (effect.value +
            (effect.otherwise?.damage ?? 0) +
            (effect.otherwise?.energy ?? 0) * 6) /
          2;
        break;
      case "FREE_INKED_CARD":
        utility += 5;
        break;
      case "DOUBLE_DOT":
        utility += 12;
        break;
      case "GAIN_STRENGTH":
      case "GAIN_FOCUS":
        utility += effect.value * 4;
        break;
      case "APPLY_DEBUFF":
        utility +=
          effect.value *
          (effect.buff === "POISON" || effect.buff === "BLEED" ? 2 : 3);
        break;
      case "EXHAUST":
        break;
      case "ADD_CARD_TO_DISCARD":
      case "ADD_CARD_TO_DRAW":
        utility -= 2;
        break;
      default:
        utility +=
          (getLastingValue(effect.type, effect.value) ?? 4 / ORDINARY_TURNS) *
          ORDINARY_TURNS;
    }
  }
  const roles = build === "mixed" ? [] : (getBuildProfile(card)[build] ?? []);
  // Both setup and payoff matter; raw rarity and name have no privileged score.
  return (
    utility / Math.max(1, getUsualCost(card) + card.inkCost / 3) +
    roles.length * 10
  );
}

/** The card to part with: a Status or a Curse first, then the weakest one. */
export function getWorstCard(
  hand: CardInstance[],
  defs: Map<string, CardDefinition>,
  build: BuildType = "mixed"
): CardInstance {
  const score = (card: CardInstance) =>
    scoreCardForBuild(defs.get(card.definitionId), build);
  return hand.reduce((worst, card) =>
    score(card) < score(worst) ? card : worst
  );
}

/** What the game waits for before anything else can be played. */
export function getPendingHandAction(
  { hand, pendingHandDiscard, pendingHandOverflowExhaust }: CombatState,
  defs: Map<string, CardDefinition>,
  build: BuildType
): GameAction | null {
  if (hand.length === 0) return null;
  if (!pendingHandDiscard && !pendingHandOverflowExhaust) return null;
  return {
    type: pendingHandDiscard
      ? "RESOLVE_HAND_DISCARD"
      : "RESOLVE_HAND_OVERFLOW_EXHAUST",
    payload: {
      cardInstanceId: getWorstCard(hand, defs, build).instanceId,
    },
  };
}

const upgradeCache = new WeakMap<
  CardDefinition,
  Partial<Record<BuildType, { branch: CardUpgradeBranch; gain: number }>>
>();
function upgradeChoice(card: CardDefinition, build: BuildType) {
  const cache = upgradeCache.get(card) ?? {};
  upgradeCache.set(card, cache);
  if (!cache[build]) {
    const a = scoreCardForBuild(buildUpgradedCardDefinition(card, "A"), build);
    const b = scoreCardForBuild(buildUpgradedCardDefinition(card, "B"), build);
    cache[build] = {
      branch: b > a ? "B" : "A",
      gain: Math.max(a, b) - scoreCardForBuild(card, build),
    };
  }
  return cache[build]!;
}
export function chooseUpgradeBranch(
  card: CardDefinition,
  build: BuildType
): CardUpgradeBranch {
  return upgradeChoice(card, build).branch;
}

export function chooseUpgradeCard(
  deck: CardInstance[],
  defs: Map<string, CardDefinition>,
  build: BuildType
): CardInstance | undefined {
  return deck
    .filter((card) => !card.upgraded && defs.has(card.definitionId))
    .sort((a, b) => {
      const gain = (card: CardInstance) => {
        const def = defs.get(card.definitionId)!;
        return upgradeChoice(def, build).gain;
      };
      return gain(b) - gain(a);
    })[0];
}
