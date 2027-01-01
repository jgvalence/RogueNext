import type { TFunction } from "i18next";
import type { CardDefinition, CardUpgradeBranch } from "@/game/schemas/cards";
import type { CombatState } from "@/game/schemas/combat-state";
import {
  applyBuff,
  DEFAULT_BLEED_DURATION,
  getBuffStacks,
} from "@/game/engine/buffs";
import { buildUpgradedCardDefinition } from "@/game/engine/card-upgrades";
import {
  countPlaysWithThisCard,
  isCreatureEffect,
} from "@/game/engine/creature-effects";
import {
  countUpgradedInHand,
  isIdentityEffect,
} from "@/game/engine/identity-effects";
import { isLastingPower } from "@/game/engine/lasting-powers";
import {
  countRealmsPlayed,
  getBorrowedEnergy,
  isPillarEffect,
  registerRealmPlayed,
} from "@/game/engine/pillar-effects";
import { GAME_CONSTANTS } from "@/game/constants";
import { getCardDefinitionById } from "@/game/data";
import {
  calculateDamage,
  getConditionalDamageBonus,
  isPrintedHit,
  raiseDamage,
} from "@/game/engine/damage";
import { FAREWELL_ENERGY_WITHOUT_ALLY } from "@/game/engine/ally-actions";
import { amplifyEffectsForInkRelic } from "@/game/engine/relics";
import type { BuffType, EffectType, Targeting } from "@/game/schemas/enums";
import type { Effect } from "@/game/schemas/effects";
import { getCurrentLocale, i18n } from "@/lib/i18n";
import { localizeEnemyName } from "@/lib/i18n/entity-text";

function effectHasAllEnemyTarget(targeting: Targeting): boolean {
  return targeting === "ALL_ENEMIES";
}

export function localizeCardType(type: string, t: TFunction): string {
  return t(`gameCard.type.${type}`, type);
}

export function localizeBuffName(
  buff: BuffType | string | undefined,
  t: TFunction
): string {
  if (!buff) return "status";
  return t(`buff.${buff}.label`, buff);
}

/** The card an effect creates is always the same one: say which. */
function describeAddedCard(effect: Effect, t: TFunction): string | null {
  const definition = effect.cardId && getCardDefinitionById(effect.cardId);
  if (!definition) return null;
  const name = `« ${localizeCardName(definition, t)} »`;
  return definition.type === "STATUS" || definition.type === "CURSE"
    ? t("gameCard.effect.unplayableCard", { card: name })
    : name;
}

/**
 * The number the player will really get, in parentheses when it differs from
 * the printed one: "9 (13)". It counts what depends on the player (Strength,
 * Focus, Weak, doubled damage, ink relic), never the enemy being aimed at.
 */
function withRealValue(
  effect: Effect,
  combat: CombatState | undefined,
  hasInkCost: boolean
): string | number {
  if (!combat) return effect.value;
  const extra =
    effect.type === "DAMAGE"
      ? getConditionalDamageBonus(combat, effect.damageBonus)
      : 0;
  const printed = extra ? `${effect.value} + ${extra}` : effect.value;
  const { player } = combat;
  const { value } = amplifyEffectsForInkRelic(
    combat,
    [{ ...effect, value: effect.value + extra }],
    { amplifyAll: hasInkCost }
  )[0]!;
  const hit = (damage: number) =>
    calculateDamage(damage, player, { buffs: [] });
  const doubled = combat.nextCardDoubleDamage ? value * 2 : value;
  let real = value;
  if (isPrintedHit(effect)) real = hit(doubled);
  else if (effect.type === "DAMAGE_BONUS_IF_UPGRADED_IN_HAND") real = doubled;
  else if (
    effect.type === "DAMAGE_IF_TARGET_HAS_DEBUFF" ||
    effect.type === "DAMAGE_IF_ATTACK_PLAYED"
  )
    real = hit(value);
  else if (
    effect.type === "BLOCK" ||
    effect.type === "BLOCK_WITH_BLOCK" ||
    effect.type === "BLOCK_IF_SKILL_READ"
  )
    real =
      getBuffStacks(player.buffs, "STONEBOUND") > 0 ? 0 : value + player.focus;
  return real === effect.value + extra ? printed : `${printed} (${real})`;
}

/** What an effect that counts cards gives right now, with one in hand to play. */
function getCountedTotal(
  { type, value, limit }: Effect,
  combat?: CombatState
): number | null {
  if (!combat) return null;
  const { player, hand } = combat;
  const hit = (damage: number) =>
    damage > 0 ? calculateDamage(damage, player, { buffs: [] }) : 0;
  if (type === "DAMAGE_PER_BORROWED_ENERGY")
    return hit(value * Math.min(limit ?? Infinity, getBorrowedEnergy(combat)));
  if (type === "DAMAGE_PER_THORNS")
    return hit(value * getBuffStacks(player.buffs, "THORNS"));
  if (type === "DAMAGE_PER_REALM")
    return hit(value * countRealmsPlayed(combat));
  if (type === "POISON_PER_EXHAUSTED_CARD")
    return value * combat.exhaustPile.length;
  if (type === "DAMAGE_PER_CARD_IN_HAND")
    return hand.length <= 1
      ? 0
      : calculateDamage((hand.length - 1) * value, player, { buffs: [] });
  // The card itself, still in hand while it is read, is not counted.
  if (type === "STRIKE_PER_UPGRADED_IN_HAND")
    return Math.min(limit ?? Infinity, countUpgradedInHand(combat));
  const counted =
    type === "BLOCK_PER_CARD_IN_HAND"
      ? Math.max(0, hand.length - 1)
      : type === "BLOCK_PER_CARD_PLAYED"
        ? countPlaysWithThisCard(combat)
        : null;
  if (counted === null) return null;
  return getBuffStacks(player.buffs, "STONEBOUND") > 0 || counted === 0
    ? 0
    : counted * value + player.focus;
}

function formatEffect(
  effect: Effect,
  targeting: Targeting,
  t: TFunction,
  combat?: CombatState,
  hasInkCost = false,
  cardType?: CardDefinition["type"]
): string {
  const allEnemies = effectHasAllEnemyTarget(targeting);
  const buffLabel = localizeBuffName(effect.buff, t);
  const scalingBuffLabel = localizeBuffName(effect.scalingBuff, t);
  if (isLastingPower(effect.type))
    return t(`lastingPowers.${effect.type}.text`, {
      value: effect.value,
      count: effect.value,
    });
  if (isPillarEffect(effect.type)) {
    const total = getCountedTotal(effect, combat);
    const text = t(`pillarEffects.${effect.type}`, {
      value: effect.value,
      limit: effect.limit,
      max: effect.value * (effect.limit ?? 1),
    });
    const counted =
      combat && effect.type === "DAMAGE_PER_REALM"
        ? `${t("pillarEffects.realms", { count: countRealmsPlayed(combat) })} : ${total}`
        : total;
    return counted === null ? text : `${text} (${counted})`;
  }
  if (isIdentityEffect(effect.type)) {
    const text = t(`identityEffects.${effect.type}`, {
      value: withRealValue(effect, combat, hasInkCost),
      limit: effect.limit,
      // A power draws nothing before: its text has no "more card".
      context: cardType === "POWER" ? "power" : undefined,
    });
    const total = getCountedTotal(effect, combat);
    return total === null ? text : `${text} (${total})`;
  }
  if (isCreatureEffect(effect.type)) {
    const total = getCountedTotal(effect, combat);
    const text = t(`creatureEffects.${effect.type}`, {
      value: withRealValue(effect, combat, hasInkCost),
      count: effect.value,
      threshold: effect.threshold,
      buff: buffLabel,
    });
    return total === null ? text : `${text} (${total})`;
  }

  switch (effect.type) {
    case "DAMAGE": {
      // On a card that targets the hero, this is a price, not an attack.
      if (targeting === "SELF")
        return t("gameCard.effect.loseHp", { value: effect.value });
      const bonus = effect.damageBonus;
      const value = withRealValue(effect, combat, hasInkCost);
      const base = allEnemies
        ? t("gameCard.effect.damageAll", { value })
        : t("gameCard.effect.damage", { value });
      if (!bonus) return base;
      const condition =
        bonus.trigger === "PLAYER_DRAW"
          ? t("gameCard.effect.playerDrawBonus", {
              value: bonus.value,
              limit: bonus.limit,
            })
          : t("gameCard.effect.archiveBonus", { value: bonus.value });
      return `${base} (${condition})`;
    }
    case "DAMAGE_EQUAL_BLOCK":
      return effect.value >= 2
        ? t("gameCard.effect.damageTimesBlock", { value: effect.value })
        : t("gameCard.effect.damageEqualBlock");
    case "DAMAGE_PER_TARGET_BLOCK":
      return t("gameCard.effect.damagePerTargetBlock", { value: effect.value });
    case "DAMAGE_PER_DEBUFF":
      return t("gameCard.effect.damagePerDebuff", {
        value: effect.value,
        buff: buffLabel,
      });
    case "DAMAGE_IF_TARGET_HAS_DEBUFF":
      return t("gameCard.effect.damageIfTargetHasDebuff", {
        value: withRealValue(effect, combat, hasInkCost),
        buff: buffLabel,
      });
    case "DAMAGE_PER_THIS_CARD_PLAYED":
      return t("gameCard.effect.damagePerThisCardPlayed", {
        value: effect.value,
      });
    case "DAMAGE_PER_CURRENT_INK":
      return t("gameCard.effect.damagePerCurrentInk", {
        value: effect.value,
      });
    case "DAMAGE_PER_CLOG_IN_DISCARD":
      return t("gameCard.effect.damagePerClogInDiscard", {
        value: effect.value,
      });
    case "DAMAGE_PER_EXHAUSTED_CARD":
      return t("gameCard.effect.damagePerExhaustedCard", {
        value: effect.value,
      });
    case "DAMAGE_PER_DRAWN_THIS_TURN":
      return t("gameCard.effect.damagePerDrawnThisTurn", {
        value: effect.value,
      });
    case "DAMAGE_PER_DOT_STACKS":
      return t("gameCard.effect.damagePerDotStacks", { value: effect.value });
    case "DAMAGE_BONUS_IF_UPGRADED_IN_HAND":
      return t("gameCard.effect.damageBonusIfUpgradedInHand", {
        value: withRealValue(effect, combat, hasInkCost),
      });
    case "BLOCK":
      return t(
        targeting === "ALL_ALLIES"
          ? "gameCard.effect.blockAll"
          : "gameCard.effect.block",
        { value: withRealValue(effect, combat, hasInkCost) }
      );
    case "BLOCK_PER_CURRENT_INK":
      return t("gameCard.effect.blockPerCurrentInk", {
        value: effect.value,
      });
    case "BLOCK_PER_DEBUFF":
      return t(
        effect.limit
          ? "gameCard.effect.blockPerDebuffLimited"
          : "gameCard.effect.blockPerDebuff",
        { value: effect.value, buff: buffLabel, limit: effect.limit }
      );
    case "BLOCK_PER_EXHAUSTED_CARD":
      return t("gameCard.effect.blockPerExhaustedCard", {
        value: effect.value,
      });
    case "APPLY_BUFF_PER_EXHAUSTED_CARD":
      return t("gameCard.effect.applyBuffPerExhaustedCard", {
        value: effect.value,
        buff: buffLabel,
      });
    case "APPLY_BUFF_PER_DEBUFF":
      return t("gameCard.effect.applyBuffPerDebuff", {
        value: effect.value,
        buff: buffLabel,
        scalingBuff: scalingBuffLabel,
      });
    case "STRENGTH_ON_INK_SPENT":
      return t("gameCard.effect.strengthOnInkSpent", { value: effect.value });
    case "RETRIGGER_THORNS_ON_WEAK_ATTACK":
      return t("gameCard.effect.retriggerThornsOnWeakAttack", {
        value: effect.value,
      });
    case "HEAL":
      return t("gameCard.effect.heal", { value: effect.value });
    case "DRAW_CARDS":
      return t("gameCard.effect.draw", {
        count: effect.value,
        value: effect.value,
      });
    case "DOUBLE_POISON":
      if (effect.value >= 3) {
        return t("gameCard.effect.triplePoison");
      }
      return t("gameCard.effect.doublePoison");
    case "GAIN_ENERGY":
      return t("gameCard.effect.gainEnergy", { value: effect.value });
    case "GAIN_INK":
      return t("gameCard.effect.gainInk", { value: effect.value });
    case "GAIN_STRENGTH":
      return t("gameCard.effect.gainStrength", { value: effect.value });
    case "GAIN_FOCUS":
      return t("gameCard.effect.gainFocus", { value: effect.value });
    case "APPLY_DEBUFF": {
      const text = t(
        allEnemies
          ? "gameCard.effect.applyDebuffAll"
          : "gameCard.effect.applyDebuff",
        { value: effect.value, buff: buffLabel }
      );
      if (effect.buff === "BLEED")
        return t("gameCard.effect.forTurns", {
          text,
          count: effect.duration ?? DEFAULT_BLEED_DURATION,
        });
      // Their number is not their duration: "3 Vulnerable" would read as 3
      // turns when it lasts 2.
      const isMisleading =
        (effect.buff === "WEAK" || effect.buff === "VULNERABLE") &&
        effect.duration !== undefined &&
        effect.duration !== effect.value;
      return isMisleading
        ? t("gameCard.effect.forTurns", { text, count: effect.duration })
        : text;
    }
    case "APPLY_BUFF":
      return t("gameCard.effect.applyBuff", {
        value: effect.value,
        buff: buffLabel,
      });
    case "DRAIN_INK":
      return t("gameCard.effect.drainInk", { value: effect.value });
    case "EXHAUST":
      return t("gameCard.effect.exhaust");
    case "ADD_CARD_TO_DRAW":
      if (effect.copySourceCard) {
        return t("gameCard.effect.addThisCardToDraw", {
          count: effect.value,
          value: effect.value,
        });
      }
      return describeAddedCard(effect, t)
        ? t("gameCard.effect.addNamedToDraw", {
            value: effect.value,
            card: describeAddedCard(effect, t),
          })
        : t("gameCard.effect.addToDrawCount", {
            count: effect.value,
            value: effect.value,
          });
    case "ADD_CARD_TO_DISCARD":
      if (effect.copySourceCard) {
        return t("gameCard.effect.addThisCardToDiscard", {
          count: effect.value,
          value: effect.value,
        });
      }
      return describeAddedCard(effect, t)
        ? t("gameCard.effect.addNamedToDiscard", {
            value: effect.value,
            card: describeAddedCard(effect, t),
          })
        : t("gameCard.effect.addToDiscardCount", {
            count: effect.value,
            value: effect.value,
          });
    case "MOVE_RANDOM_NON_CLOG_DISCARD_TO_HAND":
      return t(
        effect.value === 1
          ? "gameCard.effect.moveRandomNonClogDiscardToHandOne"
          : "gameCard.effect.moveRandomNonClogDiscardToHand",
        {
          value: effect.value,
        }
      );
    case "FREEZE_HAND_CARDS":
      return t("gameCard.effect.freezeHandCards", { value: effect.value });
    case "RETAIN_CARDS":
      return t(
        effect.value === 1
          ? "gameCard.effect.retainCardsOne"
          : "gameCard.effect.retainCards",
        { value: effect.value }
      );
    case "NEXT_DRAW_TO_DISCARD_THIS_TURN":
      return t("gameCard.effect.nextDrawToDiscardThisTurn");
    case "DISABLE_INK_POWER_THIS_TURN":
      return t("gameCard.effect.disableInkPowerThisTurn", {
        power: effect.inkPower ?? "ALL",
      });
    case "INCREASE_CARD_COST_THIS_TURN":
      return t("gameCard.effect.increaseCardCostThisTurn", {
        value: effect.value,
      });
    case "INCREASE_CARD_COST_NEXT_TURN":
      return t("gameCard.effect.increaseCardCostNextTurn", {
        value: effect.value,
      });
    case "REDUCE_DRAW_THIS_TURN":
      return t("gameCard.effect.reduceDrawThisTurn", { value: effect.value });
    case "REDUCE_DRAW_NEXT_TURN":
      return t("gameCard.effect.reduceDrawNextTurn", { value: effect.value });
    case "FORCE_DISCARD_RANDOM":
      return t("gameCard.effect.forceDiscardRandom", { value: effect.value });
    case "UPGRADE_RANDOM_CARD_IN_HAND":
      return t(
        effect.value > 1
          ? "gameCard.effect.upgradeRandomCardsInHand"
          : "gameCard.effect.upgradeRandomCardInHand",
        { value: effect.value }
      );
    case "NEXT_CARD_DOUBLE_DAMAGE":
      return t("gameCard.effect.nextCardDoubleDamage");
    case "RHYTHM_REWARD":
      return t(
        cardType === "ATTACK"
          ? "gameCard.effect.rhythmRewardAttack"
          : "gameCard.effect.rhythmRewardSkill",
        { value: effect.value }
      );
    case "TAKE_ENERGY_DEBT":
      return t("gameCard.effect.takeEnergyDebt", { value: effect.value });
    case "COPY_LAST_CARD_TO_HAND": {
      if (!combat) return t("gameCard.effect.copyLastCardToHand");
      const copied =
        combat.lastPlayedCardDefinitionId &&
        getCardDefinitionById(combat.lastPlayedCardDefinitionId);
      return copied
        ? t("gameCard.effect.copyNamedCardToHand", {
            card: `« ${localizeCardName(copied, t)} »`,
          })
        : t("gameCard.effect.copyNoCardToHand");
    }
    case "TOPDECK_FROM_DISCARD":
      return t("gameCard.effect.topdeckFromDiscard");
    case "ARCHIVE_AND_DRAW":
      return t("gameCard.effect.archiveAndDraw", { value: effect.value });
    case "REVEAL_AND_REVERSE_TOP":
      return t("gameCard.effect.revealAndReverseTop", { value: effect.value });
    case "EMPTY_DRAW_PILE_BLOCK":
      return t("gameCard.effect.emptyDrawPileBlock", { value: effect.value });
    case "PROPAGATE_DOT":
      return t(
        effect.value === 1
          ? "gameCard.effect.propagateDotOne"
          : effect.value === 0.5
            ? "gameCard.effect.propagateDotHalf"
            : "gameCard.effect.propagateDot",
        { value: effect.value }
      );
    case "EXACT_ENERGY_REWARD":
      return t("gameCard.effect.exactEnergyReward", { value: effect.value });
    case "EXACT_INK_REWARD":
      return t("gameCard.effect.exactInkReward", { value: effect.value });
    case "ALLY_ACTS":
      return effect.value > 0
        ? t("gameCard.effect.allyActsOrBlock", { value: effect.value })
        : t("gameCard.effect.allyActs");
    case "ALLY_GUARD":
      return t("gameCard.effect.allyGuard", { value: effect.value });
    case "CALL_FAMILIAR":
      return t("gameCard.effect.callFamiliar", { value: effect.value });
    case "SEND_ALLY_AWAY":
      return t("gameCard.effect.sendAllyAway", {
        value: effect.value,
        alone: effect.value - FAREWELL_ENERGY_WITHOUT_ALLY,
      });
    case "INK_STAIN":
      return t("gameCard.effect.inkStain", { value: effect.value });
    case "INK_DEBT":
      return t("gameCard.effect.inkDebt", { value: effect.value });
    case "BLOCK_IF_NO_INK":
      return t("gameCard.effect.blockIfNoInk", { value: effect.value });
    case "DOUBLE_DOT":
      return t(
        allEnemies
          ? "gameCard.effect.doubleDotAll"
          : "gameCard.effect.doubleDot"
      );
    case "COIN_FLIP": {
      const { damage = 0, energy = 0 } = effect.otherwise ?? {};
      return t("gameCard.effect.coinFlip", {
        value: withRealValue(effect, combat, hasInkCost),
        damage: withRealValue({ ...effect, value: damage }, combat, hasInkCost),
        energy,
      });
    }
    default:
      return `${effect.type as EffectType} ${effect.value}`;
  }
}

/** "1 dégâts" -> "1 dégât", "2 carte(s)" -> "2 cartes". Status names stay as is. */
export function agreeInNumber(text: string): string {
  return text
    .replace(/(?<![\d.,])1 dégâts( supplémentaires)?/g, (_, extra) =>
      extra ? "1 dégât supplémentaire" : "1 dégât"
    )
    .replace(
      /(?<![\d.,])(\d+)( [^.\d]*\(s\))/g,
      (_, count, words) =>
        `${count}${words.replaceAll("(s)", count === "1" ? "" : "s")}`
    );
}

/** Cards an effect brings in hand, as far as the piles can tell. */
function countCardsTaken(
  { hand, drawPile, discardPile }: CombatState,
  { type, value }: Effect
): number {
  const available =
    type === "DRAW_CARDS"
      ? drawPile.length + discardPile.length
      : type === "MOVE_RANDOM_NON_CLOG_DISCARD_TO_HAND"
        ? discardPile.length
        : 0;
  const room = Math.max(0, GAME_CONSTANTS.MAX_HAND_SIZE - hand.length);
  return Math.min(value, available, room);
}

/** What a card gives its hero already counts for its next effects. */
function withGainedStats(combat: CombatState, effect: Effect): CombatState {
  const taken = countCardsTaken(combat, effect);
  if (taken > 0) {
    const unknown = { instanceId: "", definitionId: "", upgraded: false };
    const hand = [
      ...combat.hand,
      ...Array.from({ length: taken }, () => unknown),
    ];
    return { ...combat, hand };
  }
  if (effect.type === "APPLY_BUFF" && effect.buff === "THORNS") {
    const { player } = combat;
    const buffs = applyBuff(player.buffs, effect.buff, effect.value);
    return { ...combat, player: { ...player, buffs } };
  }
  const gained =
    effect.type === "GAIN_STRENGTH"
      ? "strength"
      : effect.type === "GAIN_FOCUS"
        ? "focus"
        : null;
  if (!gained) return combat;
  const { player } = combat;
  return {
    ...combat,
    player: { ...player, [gained]: player[gained] + effect.value },
  };
}

/** Gains that read better as one: "+1 Strength" twice in a row is +2. */
const SUMMED_EFFECTS: ReadonlySet<Effect["type"]> = new Set([
  "GAIN_STRENGTH",
  "MOVE_RANDOM_NON_CLOG_DISCARD_TO_HAND",
  "UPGRADE_RANDOM_CARD_IN_HAND",
]);

function sumRepeatedEffects(effects: Effect[]): Effect[] {
  return effects.reduce<Effect[]>((merged, effect) => {
    const last = merged.at(-1);
    return last?.type === effect.type && SUMMED_EFFECTS.has(effect.type)
      ? [...merged.slice(0, -1), { ...last, value: last.value + effect.value }]
      : [...merged, effect];
  }, []);
}

function buildFromEffects(
  effects: Effect[],
  targeting: Targeting,
  baseDescription: string,
  onRandomDiscardEffects: Effect[],
  t: TFunction,
  combat?: CombatState,
  hasInkCost = false,
  cardType?: CardDefinition["type"]
): string {
  let current = combat;
  const parts = sumRepeatedEffects(effects).map((effect) => {
    const text = formatEffect(
      effect,
      targeting,
      t,
      current,
      hasInkCost,
      cardType
    );
    current = current && withGainedStats(current, effect);
    return agreeInNumber(text);
  });

  parts.push(...describeFlags(baseDescription, t));

  if (parts.length === 0) {
    return baseDescription;
  }

  const baseText = `${parts.join(". ")}.`;
  const discardText = describeRandomDiscard(onRandomDiscardEffects, t);
  return discardText ? `${baseText} ${discardText}.` : baseText;
}

/** Gameplay flags kept in the catalogue text when missing in the effects. */
function describeFlags(baseDescription: string, t: TFunction): string[] {
  const flags: string[] = [];
  if (/unplayable/i.test(baseDescription)) {
    flags.push(t("gameCard.effect.unplayable"));
  }
  // Only cards that really leave the combat at end of turn: "Exhaust pile" or
  // "per exhausted card" in a description does not mean the card exhausts.
  if (/exhaust at end of turn/i.test(baseDescription)) {
    flags.push(t("gameCard.effect.exhaustAtEndOfTurn"));
  }
  return flags;
}

function describeRandomDiscard(effects: Effect[], t: TFunction): string | null {
  if (effects.length === 0) return null;
  return t("gameCard.effect.whenRandomlyDiscarded", {
    effects: effects
      .map((effect) => agreeInNumber(formatEffect(effect, "SELF", t)))
      .join(". "),
  });
}

function applyAttackBonusToEffects(
  effects: Effect[],
  attackBonus: number
): Effect[] {
  if (attackBonus <= 0) return effects;

  return effects.map((effect) =>
    isPrintedHit(effect)
      ? raiseDamage(effect, (damage) => damage + attackBonus)
      : effect
  );
}

function cardDefinitionHasDirectDamage(definition: CardDefinition): boolean {
  return [
    ...definition.effects,
    ...(definition.inkedVariant?.effects ?? []),
  ].some(isPrintedHit);
}

export function applyAttackBonusToCardDefinition(
  definition: CardDefinition,
  attackBonus: number
): CardDefinition {
  if (
    definition.type !== "ATTACK" ||
    attackBonus <= 0 ||
    !cardDefinitionHasDirectDamage(definition)
  ) {
    return definition;
  }

  return {
    ...definition,
    effects: applyAttackBonusToEffects(definition.effects, attackBonus),
    inkedVariant: definition.inkedVariant
      ? {
          ...definition.inkedVariant,
          effects: applyAttackBonusToEffects(
            definition.inkedVariant.effects,
            attackBonus
          ),
        }
      : definition.inkedVariant,
  };
}

export function localizeCardName(
  definition: CardDefinition,
  _t: TFunction
): string {
  const locale = getCurrentLocale();
  const localizedName = i18n.getResource(
    locale,
    "translation",
    `cards.${definition.id}.name`
  );
  if (typeof localizedName === "string" && localizedName.trim().length > 0) {
    return localizedName;
  }
  const bestiaryName = localizeBestiaryCardName(definition);
  if (bestiaryName) return bestiaryName;
  return definition.name;
}

const BESTIARY_CARD_ID = /^bestiary_(normal|elite)_(.+)$/;

/**
 * Bestiary mastery cards are generated from enemies ("<Enemy> Dossier" /
 * "<Enemy> Trophy" in the catalogue). Compose their name from the localized
 * enemy name so French players do not see the English catalogue name.
 */
function localizeBestiaryCardName(definition: CardDefinition): string | null {
  const match = BESTIARY_CARD_ID.exec(definition.id);
  if (!match) return null;
  const [, tier, enemyId] = match;
  const suffix = tier === "elite" ? " Trophy" : " Dossier";
  const fallbackEnemyName = definition.name.endsWith(suffix)
    ? definition.name.slice(0, -suffix.length)
    : definition.name;
  const enemy = localizeEnemyName(enemyId, fallbackEnemyName);
  const key = tier === "elite" ? "bestiary.cardTrophy" : "bestiary.cardDossier";
  const template = i18n.getResource(getCurrentLocale(), "translation", key);
  if (typeof template !== "string" || !template.includes("{{enemy}}")) {
    return null;
  }
  return template.replace("{{enemy}}", enemy);
}

export function localizeCardDescription(
  definition: CardDefinition,
  t: TFunction,
  combat?: CombatState
): string {
  const text = buildFromEffects(
    definition.effects,
    definition.targeting,
    definition.description,
    definition.onRandomDiscardEffects ?? [],
    t,
    // The card shown counts its own realm, as it will once played.
    combat && registerRealmPlayed(combat, definition.biome),
    definition.inkCost > 0,
    definition.type
  );
  const { costReduction } = definition;
  const costRule = costReduction
    ? `${t(`gameCard.costReduction.${costReduction.per}`, { step: costReduction.step })}. `
    : definition.energyOnCredit
      ? `${t("gameCard.energyOnCredit")}. `
      : "";
  // Statuses and curses act from the draw engine: they have no listed effect.
  const rule = i18n.getResource(
    getCurrentLocale(),
    "translation",
    `cards.${definition.id}.rule`
  );
  return `${costRule}${text}${typeof rule === "string" ? ` ${rule}` : ""}`;
}

export function localizeInkedDescription(
  definition: CardDefinition,
  t: TFunction,
  combat?: CombatState
): string | null {
  if (!definition.inkedVariant) {
    return null;
  }
  return buildFromEffects(
    definition.inkedVariant.effects,
    definition.inkedVariant.targeting ?? definition.targeting,
    definition.inkedVariant.description,
    definition.onRandomDiscardEffects ?? [],
    t,
    combat,
    definition.inkCost + definition.inkedVariant.inkMarkCost > 0,
    definition.type
  );
}

/** One rule of a card. Two rules with the same key only differ by a number. */
interface RuleLine {
  key: string;
  text: string;
}

function listRules(
  effects: Effect[],
  targeting: Targeting,
  description: string,
  onRandomDiscardEffects: Effect[],
  t: TFunction,
  cardType: CardDefinition["type"]
): RuleLine[] {
  const discardText = describeRandomDiscard(onRandomDiscardEffects, t);
  return [
    ...sumRepeatedEffects(effects).map((effect) => {
      const { value: _value, duration: _duration, ...identity } = effect;
      return {
        key: JSON.stringify({
          ...identity,
          // Its numbers may change too: only what it gives makes the rule.
          otherwise: Object.keys(effect.otherwise ?? {}),
        }),
        text: agreeInNumber(
          formatEffect(effect, targeting, t, undefined, false, cardType)
        ),
      };
    }),
    ...describeFlags(description, t).map((text) => ({ key: text, text })),
    ...(discardText ? [{ key: "RANDOM_DISCARD", text: discardText }] : []),
  ];
}

/** "Pioche 1 carte" and "Pioche 2 cartes" -> "Pioche 1 → 2 cartes". */
function mergeNumbers(before: string, after: string): string {
  const from = before.split(/(\d+)/);
  const to = after.split(/(\d+)/);
  const singular = (words: string) => words.replace(/s\b/g, "");
  const sameWords =
    from.length === to.length &&
    to.every((part, i) => i % 2 === 1 || singular(part) === singular(from[i]!));
  if (!sameWords) return `${before} → ${after}`;
  return to
    .map((part, i) =>
      i % 2 === 1 && part !== from[i] ? `${from[i]} → ${part}` : part
    )
    .join("");
}

function compareRules(
  before: RuleLine[],
  after: RuleLine[],
  t: TFunction
): string[] {
  const left = [...before];
  const changes = after.flatMap(({ key, text }) => {
    const index = left.findIndex((rule) => rule.key === key);
    if (index < 0) return [t("gameCard.upgradeChange.added", { text })];
    const [previous] = left.splice(index, 1);
    return previous!.text === text ? [] : [mergeNumbers(previous!.text, text)];
  });
  changes.push(
    ...left.map(({ text }) => t("gameCard.upgradeChange.removed", { text }))
  );
  // A card that strikes twice says once what changes for both blows.
  return [...new Set(changes)].map((change) => {
    const count = changes.filter((other) => other === change).length;
    return count > 1 ? `${change} (×${count})` : change;
  });
}

/**
 * What an upgrade changes, one short line per change: "Inflige 8 → 12 dégâts".
 * The inked version takes one line, the last one, since both upgrades boost it.
 */
export function describeUpgradeChanges(
  definition: CardDefinition,
  branch: CardUpgradeBranch,
  t: TFunction
): string[] {
  const upgraded = buildUpgradedCardDefinition(definition, branch);
  const rulesOf = (card: CardDefinition) =>
    listRules(
      card.effects,
      card.targeting,
      card.description,
      card.onRandomDiscardEffects ?? [],
      t,
      card.type
    );
  const inkedRulesOf = ({ inkedVariant, targeting, type }: CardDefinition) =>
    inkedVariant
      ? listRules(
          inkedVariant.effects,
          inkedVariant.targeting ?? targeting,
          inkedVariant.description,
          [],
          t,
          type
        )
      : [];
  const changes = compareRules(rulesOf(definition), rulesOf(upgraded), t);
  if (upgraded.energyCost !== definition.energyCost)
    changes.unshift(
      t("gameCard.upgradeChange.cost", {
        from: definition.energyCost,
        to: upgraded.energyCost,
      })
    );
  const inkedChanges = compareRules(
    inkedRulesOf(definition),
    inkedRulesOf(upgraded),
    t
  ).filter((change) => !changes.includes(change));
  return inkedChanges.length > 0
    ? [
        ...changes,
        t("gameCard.upgradeChange.inked", { text: inkedChanges.join(" · ") }),
      ]
    : changes;
}
