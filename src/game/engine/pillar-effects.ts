import type { CombatState } from "../schemas/combat-state";
import type { Effect } from "../schemas/effects";
import type { BiomeType, EffectType } from "../schemas/enums";
import type { EnemyState } from "../schemas/entities";
import { buildCardDefsMap } from "../data";
import { applyBuff, getBuffStacks } from "./buffs";
import { drawCards } from "./deck";
import {
  applyBlockToTarget,
  applyDamageToTarget,
  damageAllEnemies,
  forceDiscardRandom,
  poisonAllEnemies,
  type EffectContext,
} from "./effects";
import { gainInk } from "./ink-gain";
import {
  countLastingPowerCopies,
  getLastingPower,
  takePowerUses,
} from "./lasting-powers";
import type { RNG } from "./rng";
import { isClogCardDefinitionId } from "./status-cards";
import {
  addTurnCounter,
  getFightCounter,
  getTurnCounter,
  setFightCounter,
  setTurnCounter,
} from "./turn-counters";

/*
 * What the cards a deck is built around do on the spot, when no other card does
 * it. What they do for the rest of the fight is in `lasting-powers.ts`.
 */

export const PILLAR_EFFECTS = [
  "DISTILL_POISON",
  "DISTILL_LESS",
  "DAMAGE_PER_BORROWED_ENERGY",
  "POISON_PER_EXHAUSTED_CARD",
  "BURN_CLOGS",
  "BURN_CLOGS_IN_DISCARD",
  "DAMAGE_PER_THORNS",
  "DAMAGE_PER_REALM",
] as const satisfies readonly EffectType[];
export type PillarEffect = (typeof PILLAR_EFFECTS)[number];

export function isPillarEffect(type: EffectType): type is PillarEffect {
  return (PILLAR_EFFECTS as readonly EffectType[]).includes(type);
}

type Counters = Pick<CombatState, "relicCounters">;

/** Energy borrowed this turn, a debt the Fool's passive erased included. */
const BORROWED = "energy_borrowed";
const REALM = "realm_played:";
const ALLY_SAVED = "storyteller_ally_saved";
const DISTILLED_FROM = "distilled_from";
/** One Ink for this much Poison taken out by the Alembic. */
const POISON_PER_INK = 4;

export const registerBorrowedEnergy = (state: CombatState, amount: number) =>
  addTurnCounter(state, BORROWED, Math.max(0, amount));
export const getBorrowedEnergy = (state: Counters) =>
  getTurnCounter(state, BORROWED);

export function registerRealmPlayed(
  state: CombatState,
  biome: BiomeType
): CombatState {
  return getFightCounter(state, REALM + biome) > 0
    ? state
    : setFightCounter(state, REALM + biome, 1);
}

/** Realms of the cards played this fight, in the order they were reached. */
export const getRealmsPlayed = (state: Counters): BiomeType[] =>
  Object.entries(state.relicCounters ?? {})
    .filter(([key, value]) => key.startsWith(REALM) && value > 0)
    .map(([key]) => key.slice(REALM.length) as BiomeType);

export const countRealmsPlayed = (state: Counters): number =>
  getRealmsPlayed(state).length;

const updateEnemies = (
  state: CombatState,
  update: (enemy: EnemyState) => EnemyState
): CombatState => ({
  ...state,
  enemies: state.enemies.map((enemy) =>
    enemy.currentHp > 0 ? update(enemy) : enemy
  ),
});

function distill(
  state: CombatState,
  instanceId: string,
  limit: number
): CombatState {
  const enemy = state.enemies.find((entry) => entry.instanceId === instanceId);
  const poison = getBuffStacks(enemy?.buffs ?? [], "POISON");
  const taken = Math.floor(poison / 2);
  const drained = setTurnCounter(
    updateEnemies(state, (entry) =>
      entry.instanceId === instanceId
        ? {
            ...entry,
            buffs: entry.buffs
              .map((buff) =>
                buff.type === "POISON"
                  ? { ...buff, stacks: buff.stacks - taken }
                  : buff
              )
              .filter(({ stacks }) => stacks > 0),
          }
        : entry
    ),
    DISTILLED_FROM,
    poison
  );
  if (taken <= 0) return drained;
  return gainInk(
    applyBlockToTarget(drained, "player", Math.min(limit, taken), 0, "player"),
    Math.floor(taken / POISON_PER_INK)
  );
}

function burnClogs(
  state: CombatState,
  pile: "hand" | "discardPile",
  damage: number,
  limit = Infinity
): CombatState {
  const burnt = state[pile]
    .filter(({ definitionId }) => isClogCardDefinitionId(definitionId))
    .slice(0, limit);
  if (burnt.length === 0) return state;
  const gone = new Set(burnt.map(({ instanceId }) => instanceId));
  const cleared: CombatState = {
    ...state,
    [pile]: state[pile].filter(({ instanceId }) => !gone.has(instanceId)),
    exhaustPile: [...state.exhaustPile, ...burnt],
  };
  return applyDamageToTarget(
    cleared,
    "all_enemies",
    burnt.length * damage,
    "player"
  );
}

export function resolvePillarEffect(
  state: CombatState,
  effect: Effect & { type: PillarEffect },
  ctx: EffectContext
): CombatState {
  const strike = (damage: number) =>
    damage > 0
      ? applyDamageToTarget(state, ctx.target, damage, ctx.source)
      : state;
  const targetId =
    typeof ctx.target === "object" && ctx.target.type === "enemy"
      ? ctx.target.instanceId
      : null;

  switch (effect.type) {
    case "DISTILL_POISON":
      return targetId ? distill(state, targetId, effect.value) : state;

    // The Alembic has just taken half: it gives back all but a third.
    case "DISTILL_LESS": {
      const poison = getTurnCounter(state, DISTILLED_FROM);
      const returned = Math.floor(poison / 2) - Math.floor(poison / 3);
      return returned > 0
        ? updateEnemies(state, (enemy) =>
            enemy.instanceId === targetId
              ? { ...enemy, buffs: applyBuff(enemy.buffs, "POISON", returned) }
              : enemy
          )
        : state;
    }

    case "DAMAGE_PER_BORROWED_ENERGY":
      return strike(
        effect.value *
          Math.min(effect.limit ?? Infinity, getBorrowedEnergy(state))
      );

    case "POISON_PER_EXHAUSTED_CARD": {
      const poison = effect.value * state.exhaustPile.length;
      return poison > 0 ? poisonAllEnemies(state, poison) : state;
    }

    case "BURN_CLOGS":
      return burnClogs(state, "hand", effect.value);

    case "BURN_CLOGS_IN_DISCARD":
      return burnClogs(state, "discardPile", effect.value, effect.limit);

    case "DAMAGE_PER_THORNS":
      return strike(effect.value * getBuffStacks(state.player.buffs, "THORNS"));

    // The card itself is counted before its effects.
    case "DAMAGE_PER_REALM":
      return strike(effect.value * countRealmsPlayed(state));
  }
}

const countUpgraded = (state: CombatState) =>
  new Map(
    [
      state.hand,
      state.drawPile,
      state.discardPile,
      state.exhaustPile,
      state.archivedCards ?? [],
    ]
      .flat()
      .map(({ instanceId, upgraded }) => [instanceId, upgraded])
  );

/** Scriptorium: every card upgraded between two states, whoever upgraded it. */
export function triggerUpgradePowers(
  before: CombatState,
  after: CombatState
): CombatState {
  const damage = getLastingPower(before, "DAMAGE_ON_UPGRADE");
  if (damage <= 0) return after;
  const wasUpgraded = countUpgraded(before);
  const upgrades = [...countUpgraded(after)].filter(
    ([instanceId, upgraded]) =>
      upgraded && wasUpgraded.get(instanceId) === false
  ).length;
  let current = after;
  for (let i = 0; i < upgrades; i += 1)
    current = damageAllEnemies(current, damage);
  return current;
}

/** Herbarium: HP a card gives back strike too, even when none was missing. */
export function strikeWithHealing(
  state: CombatState,
  healed: number
): CombatState {
  const limit = getLastingPower(state, "DAMAGE_ON_HEAL");
  const { state: counted, uses } = takePowerUses(
    state,
    "DAMAGE_ON_HEAL",
    healed * countLastingPowerCopies(state, "DAMAGE_ON_HEAL"),
    limit
  );
  return uses > 0 ? damageAllEnemies(counted, uses) : state;
}

/** Blood drum: the wounds open at once, as they do at the end of the turn. */
export function beatBloodDrum(state: CombatState): CombatState {
  const drums = getLastingPower(state, "BLEED_ON_REFRAIN");
  const { state: counted, uses } = takePowerUses(
    state,
    "BLEED_ON_REFRAIN",
    1,
    drums
  );
  if (uses <= 0) return state;
  const added = getLastingPower(state, "BLEED_BEFORE_REFRAIN");
  const multiplier = state.relicModifiers?.enemyBleedDamageMultiplier ?? 1;
  return updateEnemies(counted, (enemy) => {
    const buffs =
      added > 0 ? applyBuff(enemy.buffs, "BLEED", added) : enemy.buffs;
    const damage = Math.round(getBuffStacks(buffs, "BLEED") * multiplier);
    return {
      ...enemy,
      buffs,
      currentHp: Math.max(0, enemy.currentHp - damage),
    };
  });
}

/** Tottering pile: once the hand of the turn is drawn, one more goes round. */
export function cycleTotteringPile(state: CombatState, rng: RNG): CombatState {
  const count = getLastingPower(state, "CYCLE_EACH_TURN");
  if (count <= 0) return state;
  return forceDiscardRandom(
    drawCards(state, count, rng, "PLAYER", "POWER:CYCLE_EACH_TURN"),
    count,
    rng,
    { source: "player", target: "player", cardDefs: buildCardDefsMap() }
  );
}

/** Lectern: the first costly card of a turn is read with more than it cost. */
export function rewardCostlyCard(
  before: CombatState,
  after: CombatState,
  rng: RNG
): CombatState {
  const draw = getLastingPower(before, "COSTLY_CARD_REWARD");
  const { state: counted, uses } = takePowerUses(
    after,
    "COSTLY_CARD_REWARD",
    draw > 0 ? 1 : 0,
    1
  );
  if (uses <= 0) return after;
  return drawCards(
    {
      ...counted,
      player: {
        ...counted.player,
        energyCurrent: counted.player.energyCurrent + 1,
      },
    },
    draw,
    rng,
    "PLAYER",
    "POWER:COSTLY_CARD_REWARD"
  );
}

/** Storyteller's table: once per fight, the ally about to fall stays up. */
export function keepAllyStanding(
  before: CombatState,
  after: CombatState
): CombatState {
  if (
    before.allies === after.allies ||
    getLastingPower(after, "HERO_BLOCK_ON_ALLY_ACTION") <= 0 ||
    getFightCounter(after, ALLY_SAVED) > 0
  )
    return after;
  const fallen = after.allies.find(
    (ally) =>
      ally.currentHp <= 0 &&
      before.allies.some(
        ({ instanceId, currentHp }) =>
          instanceId === ally.instanceId && currentHp > 0
      )
  );
  if (!fallen) return after;
  return setFightCounter(
    {
      ...after,
      allies: after.allies.map((ally) =>
        ally === fallen ? { ...ally, currentHp: 1 } : ally
      ),
    },
    ALLY_SAVED,
    1
  );
}
