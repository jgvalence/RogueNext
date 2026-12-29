import type { CardDefinition } from "../schemas/cards";
import type { Effect } from "../schemas/effects";
import type { BuffType } from "../schemas/enums";

/**
 * Upgrade B pushes further what the card already does. Each hero reads the same
 * themes in their own way; the first rule that fits the card gives its bonus,
 * and the hero's signature bonus stays for the cards without a theme.
 *
 * Never add DAMAGE_PER_CURRENT_INK or BLOCK_PER_CURRENT_INK here: both empty the
 * Ink, which would turn the upgrade of an Ink card into a penalty.
 */
interface UpgradeDirection {
  fits: (card: CardDefinition) => boolean;
  bonus: (card: CardDefinition) => Effect;
}

const has = (card: CardDefinition, ...types: Effect["type"][]) =>
  card.effects.some((effect) => types.includes(effect.type));
const inflicts = (card: CardDefinition, buff: BuffType) =>
  card.effects.some(
    (effect) => effect.type === "APPLY_DEBUFF" && effect.buff === buff
  );
const hitsEnemies = (card: CardDefinition) =>
  card.targeting === "SINGLE_ENEMY" || card.targeting === "ALL_ENEMIES";
const hitsOne = (card: CardDefinition) => card.targeting === "SINGLE_ENEMY";
const isAttack = (card: CardDefinition) => card.type === "ATTACK";

const give =
  (type: Effect["type"], value: number, buff?: BuffType) => (): Effect => ({
    type,
    value,
    ...(buff ? { buff } : {}),
  });
/** Twice as strong against one enemy as against a whole group. */
const giveByReach =
  (type: Effect["type"], buff: BuffType) =>
  (card: CardDefinition): Effect => ({
    type,
    value: card.targeting === "ALL_ENEMIES" ? 1 : 2,
    buff,
  });

const spreadsPoison: UpgradeDirection = {
  fits: (card) => hitsOne(card) && has(card, "DOUBLE_POISON"),
  bonus: give("PROPAGATE_DOT", 1),
};
const feedsOnClog: UpgradeDirection = {
  fits: (card) =>
    hitsEnemies(card) &&
    has(
      card,
      "ADD_CARD_TO_DISCARD",
      "STRENGTH_ON_CLOG",
      // The draugr keeps coming back among what clogs the deck.
      "RETURN_NEXT_TURN"
    ),
  bonus: give("DAMAGE_PER_CLOG_IN_DISCARD", 3),
};
const opensWounds: UpgradeDirection = {
  fits: (card) => hitsEnemies(card) && inflicts(card, "BLEED"),
  bonus: give("DAMAGE_PER_DOT_STACKS", 1),
};
const strikesTheWeak: UpgradeDirection = {
  fits: (card) => hitsEnemies(card) && inflicts(card, "WEAK"),
  // The conditional bonus reads a single target only.
  bonus: (card) =>
    hitsOne(card)
      ? { type: "DAMAGE_IF_TARGET_HAS_DEBUFF", value: 4, buff: "WEAK" }
      : { type: "DAMAGE_PER_DEBUFF", value: 2, buff: "WEAK" },
};
const strikesTheVulnerable: UpgradeDirection = {
  fits: (card) => hitsEnemies(card) && inflicts(card, "VULNERABLE"),
  bonus: giveByReach("DAMAGE_PER_DEBUFF", "VULNERABLE"),
};
const keepsACard: UpgradeDirection = {
  fits: (card) => has(card, "BLOCK"),
  bonus: give("RETAIN_CARDS", 1),
};

export const UPGRADE_DIRECTIONS: Record<string, readonly UpgradeDirection[]> = {
  // Copies, upgrades and precise strikes.
  scribe: [
    {
      fits: (card) =>
        hitsOne(card) &&
        (inflicts(card, "POISON") || has(card, "DOUBLE_POISON")),
      bonus: give("PROPAGATE_DOT", 1),
    },
    opensWounds,
    feedsOnClog,
    strikesTheWeak,
    strikesTheVulnerable,
    {
      fits: (card) => has(card, "GAIN_STRENGTH", "GAIN_ENERGY"),
      bonus: give("COPY_LAST_CARD_TO_HAND", 1),
    },
    keepsACard,
    {
      fits: (card) => isAttack(card) && has(card, "DRAW_CARDS"),
      bonus: give("DAMAGE_PER_DRAWN_THIS_TURN", 2),
    },
  ],
  // Protection drawn from control, and cards that come back.
  bibliothecaire: [
    {
      fits: (card) => has(card, "FROST_EACH_TURN"),
      bonus: give("BLOCK_PER_DEBUFF", 1, "WEAK"),
    },
    {
      fits: (card) => inflicts(card, "VULNERABLE"),
      bonus: giveByReach("BLOCK_PER_DEBUFF", "VULNERABLE"),
    },
    {
      fits: (card) => inflicts(card, "WEAK"),
      bonus: giveByReach("BLOCK_PER_DEBUFF", "WEAK"),
    },
    {
      fits: isAttack,
      bonus: give("DAMAGE_PER_DRAWN_THIS_TURN", 2),
    },
    {
      fits: (card) =>
        has(card, "EXHAUST", "ARCHIVE_REWARD", "STRENGTH_ON_EXHAUST"),
      bonus: give("MOVE_RANDOM_NON_CLOG_DISCARD_TO_HAND", 1),
    },
    {
      fits: (card) => has(card, "HEAL", "QUIET_TURN_REWARD"),
      bonus: give("RETAIN_CARDS", 1),
    },
    {
      fits: (card) => has(card, "BLOCK"),
      bonus: give("ARCHIVE_AND_DRAW", 1),
    },
  ],
  // Poison and Bleed that spread; the Refrain stays on the supporting cards.
  griot: [
    {
      fits: (card) =>
        hitsOne(card) && isAttack(card) && inflicts(card, "POISON"),
      bonus: give("PROPAGATE_DOT", 1),
    },
    spreadsPoison,
    opensWounds,
    {
      fits: (card) => inflicts(card, "POISON") && !hitsOne(card),
      bonus: (card) => ({
        ...giveByReach("BLOCK_PER_DEBUFF", "POISON")(card),
        limit: 10,
      }),
    },
    {
      fits: (card) => isAttack(card) && strikesTheWeak.fits(card),
      bonus: strikesTheWeak.bonus,
    },
    keepsACard,
  ],
  // Risk: borrowed Energy, Clogs turned into weapons, last coin spent.
  fou: [
    feedsOnClog,
    opensWounds,
    strikesTheVulnerable,
    {
      fits: (card) => has(card, "GAIN_ENERGY"),
      bonus: give("EXACT_INK_REWARD", 1),
    },
    {
      fits: (card) =>
        has(card, "GAIN_STRENGTH", "BLOOD_EACH_TURN", "THORNS_ON_EXHAUST"),
      bonus: give("TAKE_ENERGY_DEBT", 1),
    },
    {
      fits: (card) =>
        hitsEnemies(card) && has(card, "EXHAUST", "DAMAGE_EACH_TURN"),
      bonus: give("DAMAGE_PER_EXHAUSTED_CARD", 2),
    },
  ],
};

/** The bonuses that fit this card, best fit first. */
export function getUpgradeDirections(card: CardDefinition): Effect[] {
  return (UPGRADE_DIRECTIONS[card.characterId ?? ""] ?? [])
    .filter(({ fits }) => fits(card))
    .map(({ bonus }) => bonus(card));
}
