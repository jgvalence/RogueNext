import { describe, expect, it } from "vitest";
import {
  measureCard,
  planNextAction,
  type TurnPlannerData,
} from "../../../scripts/simulation-turn-planner";
import { makeTestCombat } from "@/test/factories/game-state";
import { buildAllyDefsMap, buildCardDefsMap, buildEnemyDefsMap } from "../data";
import { playCard } from "../engine/cards";
import { createRNG } from "../engine/rng";
import type { CardDefinition } from "../schemas/cards";
import type { CombatState } from "../schemas/combat-state";

const cards = buildCardDefsMap();
const enemies = buildEnemyDefsMap();
const data: TurnPlannerData = {
  cards,
  enemies,
  allies: buildAllyDefsMap(),
  powers: [],
  relicIds: [],
};

const custom = (
  id: string,
  effects: CardDefinition["effects"],
  overrides: Partial<CardDefinition> = {}
): CardDefinition => ({
  ...cards.get("strike")!,
  id,
  effects,
  inkedVariant: null,
  ...overrides,
});

function handOf(ids: string[], energy: number): CombatState {
  const state = makeTestCombat();
  state.player.energyCurrent = energy;
  state.player.inkCurrent = 0;
  state.player.inkPerCardChance = 0;
  state.enemies[0]!.currentHp = 200;
  state.enemies[0]!.maxHp = 200;
  state.hand = ids.map((id) => ({
    instanceId: id,
    definitionId: id,
    upgraded: false,
  }));
  return state;
}

/** The order in which the pilot plays its hand. */
function playedOrder(start: CombatState, extra: CardDefinition[]): string[] {
  const turn = {
    ...data,
    cards: new Map([...cards, ...extra.map((c) => [c.id, c] as const)]),
  };
  const order: string[] = [];
  let state = start;
  for (let step = 0; step < 10; step += 1) {
    const action = planNextAction(state, turn);
    if (action?.kind !== "card") break;
    order.push(action.instanceId);
    state = playCard(
      state,
      action.instanceId,
      action.targetId,
      action.useInked,
      turn.cards,
      createRNG("order")
    );
  }
  return order;
}

describe("the pilot that plans its whole turn", () => {
  it("makes the target Vulnerable before its big attack", () => {
    const hex = custom("hex", [
      { type: "APPLY_DEBUFF", value: 1, buff: "VULNERABLE", duration: 1 },
    ]);
    const blow = custom("blow", [{ type: "DAMAGE", value: 20 }], {
      energyCost: 2,
    });
    expect(playedOrder(handOf(["blow", "hex"], 3), [hex, blow])).toEqual([
      "hex",
      "blow",
    ]);
  });

  it("gains Block before striking with it", () => {
    const wall = custom("wall", [{ type: "BLOCK", value: 12 }], {
      type: "SKILL",
      targeting: "SELF",
    });
    const slam = custom("slam", [{ type: "DAMAGE_EQUAL_BLOCK", value: 1 }]);
    expect(playedOrder(handOf(["slam", "wall"], 2), [wall, slam])).toEqual([
      "wall",
      "slam",
    ]);
  });

  it("gains Strength before several small attacks", () => {
    const rage = custom("rage", [{ type: "GAIN_STRENGTH", value: 3 }], {
      type: "SKILL",
      targeting: "SELF",
    });
    const order = playedOrder(handOf(["strike", "rage", "blow"], 3), [
      rage,
      custom("blow", [{ type: "DAMAGE", value: 6 }]),
    ]);
    expect(order[0]).toBe("rage");
    expect(order).toHaveLength(3);
  });

  it("does not read a hidden intent", () => {
    const state = handOf(["strike", "defend"], 1);
    state.difficultyLevel = 3;
    state.turnNumber = 3;
    const boss = {
      ...enemies.get("ink_slime")!,
      isBoss: true,
      abilities: [
        {
          name: "Hit",
          weight: 1,
          target: "PLAYER" as const,
          effects: [{ type: "DAMAGE" as const, value: 20 }],
        },
        {
          name: "Wait",
          weight: 1,
          target: "SELF" as const,
          effects: [{ type: "BLOCK" as const, value: 5 }],
        },
      ],
    };
    const hidden = { ...data, enemies: new Map(enemies).set(boss.id, boss) };
    const other = structuredClone(state);
    other.enemies[0]!.intentIndex = 1;
    expect(planNextAction(state, hidden)).toEqual(
      planNextAction(other, hidden)
    );
  });

  it("leaves the state it plans from untouched", () => {
    const state = handOf(["strike", "defend"], 2);
    const before = structuredClone(state);
    planNextAction(state, data);
    expect(state).toEqual(before);
  });

  it("weighs a card, its upgrade apart, by what it really does", () => {
    const sample = {
      ...handOf([], 3),
      enemies: ["a", "b"].map((instanceId) => ({
        ...makeTestCombat().enemies[0]!,
        instanceId,
      })),
    };
    const strike = measureCard(cards.get("strike")!, sample, data);
    const wide = measureCard(
      custom("wide", [{ type: "DAMAGE", value: 12 }], {
        targeting: "ALL_ENEMIES",
      }),
      sample,
      data
    );
    const stronger = measureCard(
      custom("wide", [{ type: "DAMAGE", value: 18 }], {
        targeting: "ALL_ENEMIES",
      }),
      sample,
      data,
      "A"
    );
    expect(wide).toBeGreaterThan(strike);
    expect(stronger).toBeGreaterThan(wide);
  });
});
