import { getCounterplayStrike } from "./counterplay";
import type { CombatState } from "../schemas/combat-state";
import type { Effect } from "../schemas/effects";
import type {
  EnemyAbility,
  EnemyDefinition,
  EnemyState,
  RewriteWord,
} from "../schemas/entities";
import { shouldHideEnemyIntent } from "./difficulty";
import { applyEliteStrike } from "./elite-rules";
import { strengthenAbilityBlock } from "./enemy-block";
import {
  getEnemyIntentAbilityExtraEffects,
  getEnemyIntentDamageBonuses,
} from "./enemy-intent-preview";
import { applyBuff, getBuffStacks } from "./buffs";
import { EXTRA_REWRITE_FLAGS } from "./relics";

/**
 * Rewriting an announced attack with Ink.
 *
 * An attack reads as a sentence: "the Golem DEALS 12 to YOU". Ink changes one
 * of its three words, once per fight, plus once per relic that allows it. It
 * needs `rewritingEnabled`, set at combat start when the run has `rewriting`.
 */
export const REWRITE_COSTS: Record<RewriteWord, number> = {
  NUMBER: 3,
  VERB: 3,
  TARGET: 4,
};

/** How many attacks can still be rewritten in this fight. */
export function getRewritesLeft(state: CombatState): number {
  if (state.rewriteUsed) return 0;
  return 1 + EXTRA_REWRITE_FLAGS.filter((f) => state.relicFlags?.[f]).length;
}

/** An attack was already rewritten in this fight. */
export function hasRewritten(state: CombatState): boolean {
  return (
    Boolean(state.rewriteUsed) ||
    EXTRA_REWRITE_FLAGS.some((flag) => state.relicFlags?.[flag] === false)
  );
}

/** Why a word cannot be changed, in the order the player is told about it. */
export type RewriteObstacle = "ENGRAVED" | "NO_TARGET" | "INK";

export interface RewriteOption {
  word: RewriteWord;
  cost: number;
  /** Enemies the attack can be turned against (TARGET only). */
  targetIds: string[];
  obstacle: RewriteObstacle | null;
}

const ATTACK_EFFECTS = new Set<Effect["type"]>([
  "DAMAGE",
  "DAMAGE_PER_TARGET_BLOCK",
]);
/** What follows the attack when it is turned against another enemy. */
const REDIRECTED_EFFECTS = new Set<Effect["type"]>([
  ...ATTACK_EFFECTS,
  "APPLY_DEBUFF",
]);
/** What the attacker keeps doing for itself whoever it hits. */
const SELF_EFFECTS = new Set<Effect["type"]>([
  "BLOCK",
  "HEAL",
  "APPLY_BUFF",
  "BLOCK_PER_CURRENT_INK",
  "BLOCK_PER_EXHAUSTED_CARD",
  "BLOCK_PER_DEBUFF",
  "APPLY_BUFF_PER_DEBUFF",
  "APPLY_BUFF_PER_EXHAUSTED_CARD",
]);

export function isRedirectedEffect(effect: Effect): boolean {
  return REDIRECTED_EFFECTS.has(effect.type);
}

function getActiveRewrite(enemy: EnemyState) {
  // A phase change can replace the announced action: the old words are gone.
  return enemy.rewrite?.intentIndex === enemy.intentIndex
    ? enemy.rewrite
    : undefined;
}

/** The verb was changed: the enemy stumbles while striking. */
export function stumbles(enemy: EnemyState): boolean {
  return getActiveRewrite(enemy)?.word === "VERB";
}

/**
 * The blow still lands, but Weak, and the enemy opens itself to the player's
 * cards: this turn and the next one. Applied at once, so that every preview
 * already counts it.
 */
function stumble(enemy: EnemyState): EnemyState {
  return {
    ...enemy,
    buffs: applyBuff(applyBuff(enemy.buffs, "WEAK", 1, 1), "VULNERABLE", 1, 2),
  };
}

/** The enemy as it read before the player changed its sentence. */
export function withoutRewrite(enemy: EnemyState): EnemyState {
  const before = { ...enemy, rewrite: undefined };
  if (!stumbles(enemy)) return before;
  return {
    ...before,
    buffs: enemy.buffs.flatMap((buff) => {
      if (buff.type !== "WEAK") return [buff];
      return buff.stacks > 1 ? [{ ...buff, stacks: buff.stacks - 1 }] : [];
    }),
  };
}

function rewriteEffects(effects: Effect[], word: RewriteWord): Effect[] {
  switch (word) {
    case "NUMBER":
      return effects.map((effect) =>
        ATTACK_EFFECTS.has(effect.type)
          ? { ...effect, value: Math.ceil(effect.value / 2) }
          : effect
      );
    case "VERB":
      return effects;
    case "TARGET":
      return effects.filter(
        (effect) => isRedirectedEffect(effect) || SELF_EFFECTS.has(effect.type)
      );
  }
}

/**
 * The action as it now reads: the definition, with the Block of a tougher enemy
 * and the omen of an elite, plus the player's rewriting.
 */
export function readAbility(
  enemy: EnemyState,
  def: EnemyDefinition,
  definedAbility: EnemyAbility
): EnemyAbility {
  const ability = applyEliteStrike(
    enemy,
    strengthenAbilityBlock(enemy, def, definedAbility)
  );
  const rewrite = getActiveRewrite(enemy);
  if (!rewrite) return ability;
  return { ...ability, effects: rewriteEffects(ability.effects, rewrite.word) };
}

export function getAnnouncedAbility(
  enemy: EnemyState,
  def: EnemyDefinition | undefined
): EnemyAbility | undefined {
  const ability = def?.abilities[enemy.intentIndex];
  return def && ability && readAbility(enemy, def, ability);
}

function getOtherLivingEnemyIds(
  state: CombatState,
  enemy: EnemyState
): string[] {
  return state.enemies
    .filter((e) => e.instanceId !== enemy.instanceId && e.currentHp > 0)
    .map((e) => e.instanceId);
}

/** The enemy who now receives the attack, or null when its target is intact. */
export function getRedirectedTarget(
  state: CombatState,
  enemy: EnemyState
): { type: "enemy"; instanceId: string } | null {
  const rewrite = getActiveRewrite(enemy);
  if (rewrite?.word !== "TARGET" || !rewrite.targetId) return null;
  const others = getOtherLivingEnemyIds(state, enemy);
  // If the chosen victim died first, the blow lands on whoever is left. With
  // nobody left it strikes the empty place: it never comes back to the player.
  const instanceId = others.includes(rewrite.targetId)
    ? rewrite.targetId
    : (others[0] ?? rewrite.targetId);
  return { type: "enemy", instanceId };
}

/** An announced attack whose sentence the player is able to read. */
export function hasLegibleAttack(
  state: CombatState,
  enemy: EnemyState,
  def: EnemyDefinition | undefined
): boolean {
  return Boolean(
    enemy.currentHp > 0 &&
    getBuffStacks(enemy.buffs, "STUN") === 0 &&
    def?.abilities[enemy.intentIndex]?.effects.some((effect) =>
      ATTACK_EFFECTS.has(effect.type)
    ) &&
    !shouldHideEnemyIntent(
      state.difficultyLevel ?? 0,
      state.turnNumber,
      enemy,
      { playerHand: state.hand }
    )
  );
}

/** What Ink can change in this enemy's sentence, or [] when nothing can be. */
export function getRewriteOptions(
  state: CombatState,
  enemy: EnemyState,
  def: EnemyDefinition | undefined
): RewriteOption[] {
  const ability = def?.abilities[enemy.intentIndex];
  if (
    !state.rewritingEnabled ||
    getRewritesLeft(state) === 0 ||
    // One word per attack: a second rewriting goes to another one.
    getActiveRewrite(enemy) ||
    !ability ||
    !hasLegibleAttack(state, enemy, def)
  )
    return [];

  // The attack of a boss, or one doing more than its sentence says, can be
  // weakened but never sent to somebody else.
  const engraved =
    Boolean(def?.isBoss) ||
    // A second blow comes with it as soon as the hero has an ally.
    getCounterplayStrike(ability.name, 1) !== null ||
    getEnemyIntentAbilityExtraEffects(state, enemy, ability).length > 0 ||
    getEnemyIntentDamageBonuses(state, enemy, ability).length > 0;
  const targetIds = getOtherLivingEnemyIds(state, enemy);
  const inkLocked =
    state.playerDisruption?.disabledInkPowers?.includes("ALL") ?? false;

  return (["NUMBER", "VERB", "TARGET"] as const).map((word) => {
    const cost = REWRITE_COSTS[word];
    const isEngraved = word === "TARGET" && engraved;
    let obstacle: RewriteObstacle | null = null;
    if (isEngraved) obstacle = "ENGRAVED";
    else if (word === "TARGET" && targetIds.length === 0)
      obstacle = "NO_TARGET";
    else if (inkLocked || state.player.inkCurrent < cost) obstacle = "INK";
    return {
      word,
      cost,
      targetIds: word === "TARGET" ? targetIds : [],
      obstacle,
    };
  });
}

/** True when the player can pay for at least one change right now. */
export function canRewriteAnAttack(
  state: CombatState,
  enemyDefs: Map<string, EnemyDefinition>
): boolean {
  return state.enemies.some((enemy) =>
    getRewriteOptions(state, enemy, enemyDefs.get(enemy.definitionId)).some(
      (option) => !option.obstacle
    )
  );
}

/** Why no attack can be rewritten right now, or null when one can. */
export type RewriteBlocker = "DONE" | "NO_ATTACK" | "INK_LOCKED" | "INK";

export function getRewriteBlocker(
  state: CombatState,
  enemyDefs: Map<string, EnemyDefinition>
): RewriteBlocker | null {
  if (getRewritesLeft(state) === 0) return "DONE";
  const options = state.enemies.flatMap((enemy) =>
    getRewriteOptions(state, enemy, enemyDefs.get(enemy.definitionId))
  );
  if (options.length === 0) return "NO_ATTACK";
  if (options.some(({ obstacle }) => !obstacle)) return null;
  return state.playerDisruption?.disabledInkPowers?.includes("ALL")
    ? "INK_LOCKED"
    : "INK";
}

/** Put the new word on the page. Paying for it is `rewriteIntent`'s job. */
export function markRewrite(
  state: CombatState,
  enemyInstanceId: string,
  word: RewriteWord,
  targetId?: string
): CombatState {
  const extra = EXTRA_REWRITE_FLAGS.find((flag) => state.relicFlags?.[flag]);
  return {
    ...state,
    ...(extra
      ? { relicFlags: { ...state.relicFlags, [extra]: false } }
      : { rewriteUsed: true }),
    enemies: state.enemies.map((enemy) =>
      enemy.instanceId === enemyInstanceId
        ? {
            ...(word === "VERB" ? stumble(enemy) : enemy),
            rewrite: {
              word,
              intentIndex: enemy.intentIndex,
              ...(word === "TARGET" && targetId ? { targetId } : {}),
            },
          }
        : enemy
    ),
  };
}
