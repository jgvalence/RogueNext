import { GAME_CONSTANTS } from "../constants";
import type { CardInstance } from "../schemas/cards";
import type { CombatState } from "../schemas/combat-state";
import type { EnemyState } from "../schemas/entities";
import type { RunState } from "../schemas/run-state";
import { applyBuff } from "./buffs";
import { getHandCardCost } from "./card-cost";
import { collectCombatFeedback } from "./combat-feedback";
import { registerVanishedEnemy } from "./creature-effects";
import type { EnemyIntentExtraEffect } from "./enemy-intent-preview";
import { isClogCardDefinitionId } from "./status-cards";

/**
 * One ordinary enemy per realm plays by a rule of its own, from D1 on and never
 * beside a boss. What a rule needs is set on the enemy when the fight starts:
 * an enemy without these numbers, as in an older save, has no rule.
 */
const ORDINARY_RULE_LEVEL = 1;
const FULL_ORDINARY_RULE_LEVEL = 2;

/** First number in D1, second one from D2 on. */
const RISE_HP_PERCENT = [25, 30] as const;
const DRINK_HEAL_PERCENT = [30, 50] as const;
const DRINK_STRENGTH = [2, 3] as const;
const SWARM_HP_PERCENT = [50, 75] as const;
const GAZE_DAMAGE = [3, 5] as const;
const STOLEN_GOLD = [8, 12] as const;
const RAIDS_BEFORE_FLEEING = 3;

/** What the Satyr does next: steal, drink, or nothing more. */
const WILL_STEAL = 1;
const WILL_DRINK = 2;
const HAS_DRUNK = 3;

const alive = (e: EnemyState) => e.currentHp > 0;
const share = (hp: number, percent: number) =>
  Math.max(1, Math.ceil((hp * percent) / 100));
const flag = (enemy: EnemyState, name: string) =>
  enemy.mechanicFlags?.[name] ?? 0;
const setFlags = (
  enemy: EnemyState,
  flags: Record<string, number>
): EnemyState => ({
  ...enemy,
  mechanicFlags: { ...enemy.mechanicFlags, ...flags },
});

function getStartingFlags(
  { definitionId, maxHp }: EnemyState,
  level: number
): Record<string, number> | null {
  const at = (values: readonly [number, number]) =>
    values[level >= FULL_ORDINARY_RULE_LEVEL ? 1 : 0];
  switch (definitionId) {
    case "scroll_serpent":
      return { swallows: 1 };
    case "draugr":
      return { rise: share(maxHp, at(RISE_HP_PERCENT)) };
    case "satyr":
      return {
        thirst: WILL_STEAL,
        drinkHeal: share(maxHp, at(DRINK_HEAL_PERCENT)),
        drinkStrength: at(DRINK_STRENGTH),
      };
    case "scarab_swarm":
      return { secondSwarm: share(maxHp, at(SWARM_HP_PERCENT)) };
    case "star_spawn":
      return { gaze: at(GAZE_DAMAGE) };
    case "tzitzimitl":
      return { eclipse: 1 };
    case "sidhe_raider":
      return { goldPerRaid: at(STOLEN_GOLD), raids: 0, wanted: 0, loot: 0 };
    case "kikimora":
      return { hides: 1 };
    case "tokoloshe":
      return { pebble: 1 };
    default:
      return null;
  }
}

export function initializeOrdinaryRules(state: CombatState): CombatState {
  const level = state.difficultyLevel ?? 0;
  if (level < ORDINARY_RULE_LEVEL || state.enemies.some((e) => e.isBoss))
    return state;
  return {
    ...state,
    enemies: state.enemies.map((enemy) => {
      const flags = getStartingFlags(enemy, level);
      return flags ? setFlags(enemy, flags) : enemy;
    }),
  };
}

/** Once the hand of the turn is drawn: who was hurt, and the card stared at. */
export function startOrdinaryTurn(state: CombatState): CombatState {
  const next = state.enemies.some(
    (e) => flag(e, "secondSwarm") || flag(e, "eclipse")
  )
    ? {
        ...state,
        enemies: state.enemies.map((e) =>
          flag(e, "secondSwarm") || flag(e, "eclipse")
            ? setFlags(e, { hpAtTurn: e.currentHp })
            : e
        ),
      }
    : state;
  if (!next.gazedCardId && !next.lastPlayedCardInstanceId && !getGaze(next))
    return next;
  return {
    ...next,
    lastPlayedCardInstanceId: undefined,
    gazedCardId: getGaze(next) ? getCostliestCardId(next) : undefined,
  };
}

/** HP the card stared at costs, 0 when no Star Spawn stares any more. */
function getGaze(state: CombatState): number {
  return Math.max(
    0,
    ...state.enemies.filter(alive).map((e) => flag(e, "gaze"))
  );
}

export function getCostliestCardId(state: CombatState): string | undefined {
  return state.hand
    .filter((card) => !isClogCardDefinitionId(card.definitionId))
    .reduce<
      CardInstance | undefined
    >((best, card) => (best && getHandCardCost(state, best) >= getHandCardCost(state, card) ? best : card), undefined)
    ?.instanceId;
}

/** HP this card costs right now because a Star Spawn stares at it. */
export function getGazeDamage(
  state: CombatState,
  cardInstanceId: string
): number {
  return state.gazedCardId === cardInstanceId ? getGaze(state) : 0;
}

/** Called once the card has done its work: killing the Star Spawn is free. */
export function registerOrdinaryCardPlayed(
  state: CombatState,
  cardInstanceId: string
): CombatState {
  const damage = getGazeDamage(state, cardInstanceId);
  const watched = state.enemies.some((e) => alive(e) && flag(e, "swallows"));
  if (!damage && !watched) return state;
  return collectCombatFeedback(state, {
    ...state,
    ...(watched ? { lastPlayedCardInstanceId: cardInstanceId } : {}),
    ...(damage
      ? {
          gazedCardId: undefined,
          player: {
            ...state.player,
            // A stare hurts, but never strikes the last blow.
            currentHp: Math.max(
              Math.min(1, state.player.currentHp),
              state.player.currentHp - damage
            ),
          },
        }
      : {}),
  });
}

const isUnhurt = (enemy: EnemyState) =>
  enemy.currentHp >= flag(enemy, "hpAtTurn");
const willSplit = (state: CombatState, enemy: EnemyState) =>
  flag(enemy, "secondSwarm") > 0 &&
  isUnhurt(enemy) &&
  state.enemies.length < GAME_CONSTANTS.MAX_ENEMIES;
const willFlee = (enemy: EnemyState) =>
  flag(enemy, "raids") + 1 >= RAIDS_BEFORE_FLEEING;

/** What the rule of this enemy does after the action it has just played. */
export function applyOrdinaryRule(
  state: CombatState,
  { instanceId }: EnemyState
): CombatState {
  const enemy = state.enemies.find((e) => e.instanceId === instanceId);
  if (!enemy || !alive(enemy)) return state;
  const update = (next: EnemyState): CombatState => ({
    ...state,
    enemies: state.enemies.map((e) => (e.instanceId === instanceId ? next : e)),
  });
  if (flag(enemy, "swallows")) return swallowLastCard(state, enemy);
  if (flag(enemy, "thirst") === WILL_STEAL)
    return update(setFlags(enemy, { thirst: WILL_DRINK }));
  if (flag(enemy, "thirst") === WILL_DRINK)
    return update({
      ...setFlags(enemy, { thirst: HAS_DRUNK }),
      currentHp: Math.min(
        enemy.maxHp,
        enemy.currentHp + flag(enemy, "drinkHeal")
      ),
      buffs: applyBuff(enemy.buffs, "STRENGTH", flag(enemy, "drinkStrength")),
    });
  if (willSplit(state, enemy)) {
    const hp = flag(enemy, "secondSwarm");
    const split = update(setFlags(enemy, { secondSwarm: 0 }));
    return {
      ...split,
      enemies: [
        ...split.enemies,
        {
          ...enemy,
          instanceId: `${instanceId}-b`,
          currentHp: hp,
          maxHp: hp,
          block: 0,
          buffs: [],
          mechanicFlags: {},
          intentIndex: 0,
          rewrite: undefined,
        },
      ],
    };
  }
  if (flag(enemy, "eclipse") && isUnhurt(enemy))
    return { ...state, pendingEnergyDebt: (state.pendingEnergyDebt ?? 0) + 1 };
  const gold = flag(enemy, "goldPerRaid");
  if (gold && willFlee(enemy))
    return {
      ...state,
      enemies: state.enemies.filter((e) => e.instanceId !== instanceId),
      goldCarriedOff: (state.goldCarriedOff ?? 0) + gold,
    };
  if (gold)
    return update(
      setFlags(enemy, {
        raids: flag(enemy, "raids") + 1,
        wanted: flag(enemy, "wanted") + gold,
      })
    );
  return state;
}

const getLastPlayedCard = (state: CombatState) =>
  state.discardPile.find(
    ({ instanceId }) => instanceId === state.lastPlayedCardInstanceId
  );

function swallowLastCard(state: CombatState, enemy: EnemyState): CombatState {
  const card = getLastPlayedCard(state);
  if (!card) return state;
  return {
    ...state,
    lastPlayedCardInstanceId: undefined,
    discardPile: state.discardPile.filter((entry) => entry !== card),
    swallowedCards: [
      ...(state.swallowedCards ?? []),
      { enemyId: enemy.instanceId, card },
    ],
  };
}

/** A fallen Draugr gets up once, a fallen Serpent gives its cards back. */
export function synchronizeOrdinaryRules(state: CombatState): CombatState {
  let next = state;
  if (state.enemies.some((e) => !alive(e) && flag(e, "rise")))
    next = collectCombatFeedback(
      state,
      registerVanishedEnemy({
        ...state,
        enemies: state.enemies.map((e) =>
          !alive(e) && flag(e, "rise")
            ? {
                ...setFlags(e, { rise: 0 }),
                currentHp: flag(e, "rise"),
                block: 0,
              }
            : e
        ),
      })
    );
  return releaseSwallowedCards(next, ({ enemyId }) =>
    next.enemies.some((e) => e.instanceId === enemyId && alive(e))
  );
}

/** The cards nobody holds any more go back to the hand, or to the discard. */
export function releaseSwallowedCards(
  state: CombatState,
  isHeld: (entry: { enemyId: string }) => boolean
): CombatState {
  const { swallowedCards = [] } = state;
  const cards = swallowedCards
    .filter((entry) => !isHeld(entry))
    .map(({ card }) => card);
  if (cards.length === 0) return state;
  const room =
    state.phase === "PLAYER_TURN"
      ? Math.max(0, GAME_CONSTANTS.MAX_HAND_SIZE - state.hand.length)
      : 0;
  return {
    ...state,
    swallowedCards: swallowedCards.filter(isHeld),
    hand: [...state.hand, ...cards.slice(0, room)],
    discardPile: [...state.discardPile, ...cards.slice(room)],
  };
}

const isInvisible = (state: CombatState, enemy: EnemyState) =>
  flag(enemy, "pebble") > 0 && state.turnNumber % 2 === 0;
const isHidden = (state: CombatState, enemy: EnemyState) =>
  flag(enemy, "hides") > 0 &&
  state.enemies.some((e) => alive(e) && e.instanceId !== enemy.instanceId);

/** Damage left to a blow aimed at this enemy alone by the hero or an ally. */
export function getDamageAfterHiding(
  state: CombatState,
  enemy: EnemyState,
  damage: number
): number {
  if (isInvisible(state, enemy)) return 0;
  return isHidden(state, enemy) ? Math.ceil(damage / 2) : damage;
}

/**
 * Gold and potions belong to the run: move what the thieves took, or gave back
 * by falling, after each action.
 */
export function settleThefts(run: RunState): RunState {
  const { combat } = run;
  if (!combat) return run;
  const { goldCarriedOff = 0 } = combat;
  let { usableItems = [] } = run;
  const heldItems = combat.stolenItems ?? [];
  let stolenItems = heldItems;
  let gold = Math.max(0, run.gold - goldCarriedOff);
  const enemies = combat.enemies.map((enemy) => {
    const loot = flag(enemy, "loot");
    const wanted = alive(enemy) ? flag(enemy, "wanted") : 0;
    // An empty purse is not a debt: this raid simply brings nothing.
    if (wanted > loot) {
      const taken = Math.min(gold, wanted - loot);
      gold -= taken;
      return setFlags(enemy, { loot: loot + taken, wanted: loot + taken });
    }
    if (loot > 0 && !alive(enemy)) {
      gold += loot;
      return setFlags(enemy, { loot: 0, wanted: 0 });
    }
    if (flag(enemy, "thirst") === WILL_DRINK && alive(enemy)) {
      if (flag(enemy, "searched")) return enemy;
      const [item, ...others] = usableItems;
      if (item) {
        stolenItems = [...stolenItems, { enemyId: enemy.instanceId, item }];
        usableItems = others;
      }
      return setFlags(enemy, { searched: 1 });
    }
    const held = stolenItems.find((e) => e.enemyId === enemy.instanceId);
    if (held) {
      if (flag(enemy, "thirst") !== HAS_DRUNK)
        usableItems = [held.item, ...usableItems];
      stolenItems = stolenItems.filter((entry) => entry !== held);
    }
    return enemy;
  });
  if (
    goldCarriedOff === 0 &&
    stolenItems === heldItems &&
    enemies.every((enemy, index) => enemy === combat.enemies[index])
  )
    return run;
  return {
    ...run,
    gold,
    usableItems,
    combat: { ...combat, enemies, stolenItems, goldCarriedOff: undefined },
  };
}

/** What the rule adds to the announced action. */
export function getOrdinaryIntentExtras(
  state: CombatState,
  enemy: EnemyState
): EnemyIntentExtraEffect[] {
  const own = (
    rule: Extract<EnemyIntentExtraEffect, { type: "OWN_RULE" }>["rule"],
    value = 0
  ): EnemyIntentExtraEffect => ({
    source: "ability",
    type: "OWN_RULE",
    rule,
    value,
  });
  if (!alive(enemy)) return [];
  if (flag(enemy, "swallows"))
    return getLastPlayedCard(state) ? [own("SWALLOW_CARD")] : [];
  if (flag(enemy, "thirst") === WILL_STEAL) return [own("STEAL_POTION")];
  if (flag(enemy, "thirst") === WILL_DRINK)
    return [
      { source: "ability", type: "HEAL_SELF", value: flag(enemy, "drinkHeal") },
      {
        source: "ability",
        type: "GAIN_STRENGTH_SELF",
        value: flag(enemy, "drinkStrength"),
      },
    ];
  if (willSplit(state, enemy))
    return [
      { source: "ability", type: "SUMMON_ENEMY", enemyId: enemy.definitionId },
    ];
  if (flag(enemy, "eclipse") && isUnhurt(enemy)) return [own("EAT_ENERGY", 1)];
  if (flag(enemy, "goldPerRaid"))
    return [
      own("STEAL_GOLD", flag(enemy, "goldPerRaid")),
      ...(willFlee(enemy) ? [own("FLEE")] : []),
    ];
  return [];
}

export type OrdinaryRuleId =
  | "scroll_serpent"
  | "draugr"
  | "satyr"
  | "satyr_drinks"
  | "scarab_swarm"
  | "star_spawn"
  | "tzitzimitl"
  | "sidhe_raider"
  | "kikimora"
  | "tokoloshe"
  | "tokoloshe_hidden";

/** The rule written on an ordinary enemy, with the numbers it uses right now. */
export function getOrdinaryRule(
  state: CombatState,
  enemy: EnemyState
): { id: OrdinaryRuleId; value: number; max: number } | null {
  if (!alive(enemy)) return null;
  const rule = (id: OrdinaryRuleId, value = 0, max = 0) => ({ id, value, max });
  if (flag(enemy, "swallows"))
    return rule(
      "scroll_serpent",
      (state.swallowedCards ?? []).filter(
        ({ enemyId }) => enemyId === enemy.instanceId
      ).length
    );
  if (flag(enemy, "rise")) return rule("draugr", flag(enemy, "rise"));
  if (flag(enemy, "thirst") && flag(enemy, "thirst") !== HAS_DRUNK)
    return rule(
      flag(enemy, "thirst") === WILL_STEAL ? "satyr" : "satyr_drinks",
      flag(enemy, "drinkHeal"),
      flag(enemy, "drinkStrength")
    );
  if (flag(enemy, "secondSwarm"))
    return rule("scarab_swarm", flag(enemy, "secondSwarm"));
  if (flag(enemy, "gaze")) return rule("star_spawn", flag(enemy, "gaze"));
  if (flag(enemy, "eclipse")) return rule("tzitzimitl");
  if (flag(enemy, "goldPerRaid"))
    return rule(
      "sidhe_raider",
      flag(enemy, "goldPerRaid"),
      flag(enemy, "loot")
    );
  if (isHidden(state, enemy)) return rule("kikimora");
  if (flag(enemy, "pebble"))
    return rule(isInvisible(state, enemy) ? "tokoloshe_hidden" : "tokoloshe");
  return null;
}
