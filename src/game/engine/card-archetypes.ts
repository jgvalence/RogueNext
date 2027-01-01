import type { CardDefinition, CardInstance } from "../schemas/cards";
import type { CardArchetypeTag } from "../schemas/enums";
import type { Effect } from "../schemas/effects";
import { buildUpgradedCardDefinition } from "./card-upgrades";

const BLOCK_EFFECT_TYPES = new Set([
  "BLOCK",
  "BLOCK_PER_CURRENT_INK",
  "BLOCK_PER_DEBUFF",
  "BLOCK_PER_EXHAUSTED_CARD",
  "EMPTY_DRAW_PILE_BLOCK",
  "EXACT_ENERGY_REWARD",
  "BLOCK_IF_NO_INK",
  "BLOCK_PER_CARD_PLAYED",
  "BLOCK_WITH_BLOCK",
  "BLOCK_ON_INK_OVERFLOW",
  "HERO_BLOCK_ON_ALLY_ACTION",
  "DISTILL_POISON",
  "BLOCK_PER_CARD_IN_HAND",
  "BLOCK_IF_SKILL_READ",
  "BLOCK_IF_NO_ALLY",
]);

const INK_EFFECT_TYPES = new Set([
  "GAIN_INK",
  "INK_PER_UPGRADE",
  "DRAIN_INK",
  "BLOCK_PER_CURRENT_INK",
  "DAMAGE_PER_CURRENT_INK",
  "RHYTHM_REWARD",
  "EXACT_INK_REWARD",
  "INK_STAIN",
  "INK_ON_ALLY_ACTION",
  "INK_ON_REFRAIN",
  "DAMAGE_ON_INK_OVERFLOW",
  "BLOCK_ON_INK_OVERFLOW",
  "FREE_INKED_CARD",
  "BLOCK_IF_NO_INK",
]);

const EXHAUST_EFFECT_TYPES = new Set([
  "EXHAUST",
  "BLOCK_PER_EXHAUSTED_CARD",
  "DAMAGE_PER_EXHAUSTED_CARD",
  "APPLY_BUFF_PER_EXHAUSTED_CARD",
  "DAMAGE_ON_EXHAUST",
  "STRENGTH_ON_EXHAUST",
  "THORNS_ON_EXHAUST",
  "POISON_ON_EXHAUST",
  "POISON_PER_EXHAUSTED_CARD",
  "BURN_CLOGS",
  "OFFER_CHEAPEST_DISCARD",
]);

const STRENGTH_EFFECT_TYPES = new Set([
  "GAIN_STRENGTH",
  "OFFER_CHEAPEST_DISCARD",
  "STRENGTH_ON_EXHAUST",
  "STRENGTH_ON_CLOG",
  "BLOOD_EACH_TURN",
]);

function collectCardEffects(
  card: CardDefinition,
  includeUpgrades: boolean
): Effect[] {
  return [
    ...card.effects,
    ...(card.onRandomDiscardEffects ?? []),
    ...(card.inkedVariant?.effects ?? []),
    ...(includeUpgrades ? (card.upgrade?.effects ?? []) : []),
    ...(includeUpgrades ? (card.upgrade?.onRandomDiscardEffects ?? []) : []),
    ...(includeUpgrades ? (card.inkedVariant?.upgradedEffects ?? []) : []),
    ...(includeUpgrades
      ? (card.upgradeBranches?.flatMap((branch) => [
          ...branch.effects,
          ...(branch.onRandomDiscardEffects ?? []),
        ]) ?? [])
      : []),
  ];
}

function inferTagFromEffect(effect: Effect, tags: Set<CardArchetypeTag>): void {
  if (
    effect.type === "DOUBLE_POISON" ||
    effect.type === "POISON_ON_EXHAUST" ||
    effect.type === "DISTILL_POISON" ||
    effect.buff === "POISON_BURST"
  )
    tags.add("POISON");
  if (
    effect.type === "PROPAGATE_DOT" ||
    effect.type === "DOUBLE_DOT" ||
    effect.type === "DAMAGE_PER_DOT_STACKS"
  ) {
    tags.add("POISON");
    tags.add("BLEED");
  }
  if (
    effect.type === "BLEED_ON_REFRAIN" ||
    effect.type === "TRIGGER_BLEED" ||
    effect.buff === "BLEED" ||
    effect.scalingBuff === "BLEED"
  ) {
    tags.add("BLEED");
  }

  if (effect.buff === "POISON" || effect.scalingBuff === "POISON") {
    tags.add("POISON");
  }

  if (
    BLOCK_EFFECT_TYPES.has(effect.type) ||
    effect.buff === "WARD" ||
    effect.scalingBuff === "WARD"
  ) {
    tags.add("BLOCK");
  }

  if (effect.type === "HEAL" || effect.type === "DAMAGE_ON_HEAL") {
    tags.add("HEAL");
  }

  if (INK_EFFECT_TYPES.has(effect.type)) {
    tags.add("INK");
  }

  if (
    EXHAUST_EFFECT_TYPES.has(effect.type) ||
    effect.buff === "EXHAUST_ENERGY" ||
    effect.scalingBuff === "EXHAUST_ENERGY"
  ) {
    tags.add("EXHAUST");
  }

  if (
    effect.type === "DRAW_CARDS" ||
    effect.type === "SEND_ALLY_AWAY" ||
    effect.type === "ARCHIVE_AND_DRAW" ||
    effect.damageBonus?.trigger === "PLAYER_DRAW" ||
    effect.type === "DAMAGE_PER_DRAWN_THIS_TURN"
  ) {
    tags.add("DRAW");
  }

  if (
    STRENGTH_EFFECT_TYPES.has(effect.type) ||
    effect.buff === "STRENGTH" ||
    effect.scalingBuff === "STRENGTH"
  ) {
    tags.add("STRENGTH");
  }
}

export function getCardArchetypeTags(
  card: CardDefinition,
  includeUpgrades = true
): CardArchetypeTag[] {
  const tags = new Set<CardArchetypeTag>(card.archetypeTags ?? []);

  if (card.inkCost > 0) {
    tags.add("INK");
  }

  for (const effect of collectCardEffects(card, includeUpgrades)) {
    inferTagFromEffect(effect, tags);
  }

  return [...tags];
}

export function getDeckArchetypeCounts(
  deck: CardInstance[],
  cardDefs: Map<string, CardDefinition>
): Partial<Record<CardArchetypeTag, number>> {
  const counts: Partial<Record<CardArchetypeTag, number>> = {};

  for (const card of deck) {
    const definition = cardDefs.get(card.definitionId);
    if (!definition) continue;

    const effective = card.upgraded
      ? buildUpgradedCardDefinition(definition, card.upgradeBranch ?? "A")
      : definition;
    for (const tag of getCardArchetypeTags(effective, false)) {
      counts[tag] = (counts[tag] ?? 0) + 1;
    }
  }

  return counts;
}
