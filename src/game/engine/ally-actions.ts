import { nanoid } from "nanoid";
import { allyDefinitions } from "../data/allies";
import type { CombatState } from "../schemas/combat-state";
import type {
  AllyDefinition,
  AllyState,
  EnemyAbility,
} from "../schemas/entities";
import { getTurnBonus } from "./creature-effects";
import { drawCards } from "./deck";
import {
  applyBlockToTarget,
  resolveEffects,
  type EffectTarget,
} from "./effects";
import { gainInk } from "./ink-gain";
import { getLastingPower, takePowerUses } from "./lasting-powers";
import type { RNG } from "./rng";
import { addTurnCounter } from "./turn-counters";

const FAMILIAR_ID = "ink_familiar";
/** Road companion: most times allies bring Ink in one turn. */
const INK_ACTIONS_PER_TURN = 2;
/** Last page: cards drawn for the ally, HP and Energy lost without one. */
const FAREWELL_DRAW = 3;
const FAREWELL_HP = 6;
export const FAREWELL_ENERGY_WITHOUT_ALLY = 2;

export function getLivingAllies({
  allies,
}: Pick<CombatState, "allies">): AllyState[] {
  return allies.filter((ally) => ally.currentHp > 0);
}

/** Allies of the run, wherever a card sent them: those it called stay out. */
export function getRunAllies({
  allies,
  alliesAway = [],
}: Pick<CombatState, "allies" | "alliesAway">): AllyState[] {
  return [...allies, ...alliesAway].filter((ally) => !ally.isSummoned);
}

/** Allies of the run that fell in this fight. */
export function countFallenAllies(
  state: Pick<CombatState, "allies" | "alliesAway">
): number {
  return getRunAllies(state).filter((ally) => ally.currentHp <= 0).length;
}

function pickLowestHpEnemy(state: CombatState): string | null {
  const living = state.enemies.filter((enemy) => enemy.currentHp > 0);
  living.sort((a, b) => a.currentHp - b.currentHp);
  return living[0]?.instanceId ?? null;
}

function getAbilityTarget(
  state: CombatState,
  ally: AllyState,
  ability: EnemyAbility
): EffectTarget {
  switch (ability.target) {
    case "SELF":
      return { type: "ally", instanceId: ally.instanceId };
    case "ALL_ENEMIES":
      return "all_enemies";
    case "LOWEST_HP_ENEMY": {
      const instanceId = pickLowestHpEnemy(state);
      return instanceId ? { type: "enemy", instanceId } : "all_enemies";
    }
    default:
      return "player";
  }
}

/** What Road companion gives each time an ally acts. */
function rewardAllyAction(state: CombatState, allyId: string): CombatState {
  let current = state;
  const block = getLastingPower(state, "BLOCK_ON_ALLY_ACTION");
  if (block > 0)
    current = applyBlockToTarget(
      current,
      { type: "ally", instanceId: allyId },
      block,
      0,
      "player"
    );
  const armor = getLastingPower(state, "HERO_BLOCK_ON_ALLY_ACTION");
  if (armor > 0)
    current = applyBlockToTarget(current, "player", armor, 0, "player");
  const ink = getLastingPower(state, "INK_ON_ALLY_ACTION");
  if (ink <= 0) return current;
  const { state: counted, uses } = takePowerUses(
    current,
    "INK_ON_ALLY_ACTION",
    1,
    INK_ACTIONS_PER_TURN
  );
  return uses > 0 ? gainInk(counted, ink) : counted;
}

/** One ally does what it announced, then prepares its next action. */
export function makeAllyAct(
  state: CombatState,
  allyId: string,
  def: AllyDefinition | undefined,
  rng: RNG
): CombatState {
  const ally = state.allies.find(({ instanceId }) => instanceId === allyId);
  const ability = ally && def?.abilities[ally.intentIndex];
  if (!def || !ally || !ability || ally.currentHp <= 0) return state;
  const acted = resolveEffects(
    state,
    ability.effects,
    {
      source: { type: "ally", instanceId: allyId },
      target: getAbilityTarget(state, ally, ability),
    },
    rng
  );
  const intentIndex = (ally.intentIndex + 1) % def.abilities.length;
  return rewardAllyAction(
    {
      ...acted,
      allies: acted.allies.map((entry) =>
        entry.instanceId === allyId ? { ...entry, intentIndex } : entry
      ),
    },
    allyId
  );
}

/** The fastest ally acts at once; without one the hero gets Block instead. */
export function callAllyToAct(
  state: CombatState,
  blockWithoutAlly: number,
  rng: RNG
): CombatState {
  const [ally] = getLivingAllies(state).sort((a, b) => b.speed - a.speed);
  if (!ally)
    return blockWithoutAlly > 0
      ? applyBlockToTarget(state, "player", blockWithoutAlly, 0, "player")
      : state;
  return makeAllyAct(
    state,
    ally.instanceId,
    allyDefinitions.find(({ id }) => id === ally.definitionId),
    rng
  );
}

/** The ally who takes the next blow for the hero: the sturdiest one. */
export function getGuardian(state: CombatState): AllyState | undefined {
  if (getTurnBonus(state, "ALLY_GUARD") <= 0) return undefined;
  return getLivingAllies(state).sort((a, b) => b.currentHp - a.currentHp)[0];
}

export function spendGuard(state: CombatState): CombatState {
  return addTurnCounter(state, "ALLY_GUARD", -1);
}

/** A Familiar for this fight, or HP for the ally who misses the most. */
export function callFamiliar(state: CombatState, hp: number): CombatState {
  const missing = (ally: AllyState) => ally.maxHp - ally.currentHp;
  const [hurt] = getLivingAllies(state).sort((a, b) => missing(b) - missing(a));
  if (hurt)
    return {
      ...state,
      allies: state.allies.map((ally) =>
        ally.instanceId === hurt.instanceId
          ? { ...ally, currentHp: Math.min(ally.maxHp, ally.currentHp + hp) }
          : ally
      ),
    };
  const def = allyDefinitions.find(({ id }) => id === FAMILIAR_ID)!;
  const familiar: AllyState = {
    instanceId: nanoid(),
    definitionId: def.id,
    name: def.name,
    currentHp: hp,
    maxHp: hp,
    block: 0,
    speed: def.speed,
    buffs: [],
    intentIndex: 0,
    isSummoned: true,
  };
  return {
    ...state,
    // In front: the board shows three allies, and the fallen ones can wait.
    allies: [familiar, ...state.allies.filter((ally) => !ally.isSummoned)],
  };
}

/** Last page: an ally leaves the fight, and what it carried stays here. */
export function sendAllyAway(
  state: CombatState,
  energy: number,
  rng: RNG
): CombatState {
  const gain = (current: CombatState, amount: number): CombatState => ({
    ...current,
    player: {
      ...current.player,
      energyCurrent: current.player.energyCurrent + Math.max(0, amount),
    },
  });
  // A Familiar called for this fight goes first, then the most wounded ally.
  const [leaving] = getLivingAllies(state).sort(
    (a, b) =>
      Number(b.isSummoned ?? false) - Number(a.isSummoned ?? false) ||
      a.currentHp - b.currentHp
  );
  if (!leaving) {
    const paid = {
      ...state,
      player: {
        ...state.player,
        currentHp: state.player.currentHp - FAREWELL_HP,
      },
    };
    return gain(paid, energy - FAREWELL_ENERGY_WITHOUT_ALLY);
  }
  const rest: CombatState = {
    ...state,
    allies: state.allies.filter(
      ({ instanceId }) => instanceId !== leaving.instanceId
    ),
    alliesAway: leaving.isSummoned
      ? state.alliesAway
      : [...(state.alliesAway ?? []), leaving],
  };
  return drawCards(
    gain(rest, energy),
    FAREWELL_DRAW,
    rng,
    "PLAYER",
    "ALLY_FAREWELL"
  );
}
