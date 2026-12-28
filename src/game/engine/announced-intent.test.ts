import { describe, expect, it } from "vitest";
import { buildAllyDefsMap, buildCardDefsMap, buildEnemyDefsMap } from "../data";
import type { CombatState } from "../schemas/combat-state";
import type { EnemyAbility } from "../schemas/entities";
import type { RunState } from "../schemas/run-state";
import { initCombat } from "./combat";
import { executeEnemiesTurn, executeOneEnemyTurn } from "./enemies";
import { createRNG } from "./rng";

const cardDefs = buildCardDefsMap();
const enemyDefs = buildEnemyDefsMap();
const allyDefs = buildAllyDefsMap();
const supports = [...enemyDefs.values()].filter(
  (def) => def.role === "SUPPORT" && !def.isBoss && !def.isScriptedOnly
);

const threatens = (ability: EnemyAbility) =>
  ability.effects.some(({ type }) =>
    ["DAMAGE", "DAMAGE_PER_TARGET_BLOCK", "DRAIN_INK", "APPLY_DEBUFF"].includes(
      type
    )
  );

function fight(enemyIds: string[], seed = "announced"): CombatState {
  const run = {
    runId: "test",
    seed,
    floor: 1,
    currentRoom: 0,
    difficultyLevel: 1,
    deck: [{ instanceId: "c", definitionId: "strike", upgraded: false }],
    map: [],
    relicIds: [],
    allyIds: [],
    playerMaxHp: 500,
    playerCurrentHp: 500,
  } as unknown as RunState;
  return initCombat(
    run,
    enemyIds,
    enemyDefs,
    allyDefs,
    cardDefs,
    createRNG(seed)
  );
}

const announced = (state: CombatState, index = 0) => {
  const enemy = state.enemies[index]!;
  return enemyDefs.get(enemy.definitionId)!.abilities[enemy.intentIndex]!;
};

describe("what an enemy announces is what it plays", () => {
  it.each(supports.map((def) => [def.id, def] as const))(
    "%s alone only announces attacks",
    (id, def) => {
      if (!def.abilities.some(threatens)) return;
      for (const seed of ["a", "b", "c"]) {
        let state = fight([id], seed);
        const rng = createRNG(seed);
        for (let turn = 0; turn < 6; turn += 1) {
          expect(threatens(announced(state))).toBe(true);
          state = executeEnemiesTurn(state, enemyDefs, rng);
        }
      }
    }
  );

  it("keeps an announced guard when the last ally dies during the turn", () => {
    const state = fight(["druid_apprentice", "ink_slime"]);
    const def = enemyDefs.get("druid_apprentice")!;
    const guard = def.abilities.findIndex((ability) => !threatens(ability));
    expect(guard).toBeGreaterThanOrEqual(0);
    const alone: CombatState = {
      ...state,
      enemies: state.enemies.map((enemy, index) =>
        index === 0
          ? { ...enemy, intentIndex: guard }
          : { ...enemy, currentHp: 0 }
      ),
    };
    const after = executeOneEnemyTurn(
      alone,
      alone.enemies[0]!,
      def,
      createRNG("guard"),
      enemyDefs
    );
    expect(after.player.currentHp).toBe(alone.player.currentHp);
    // And the next intent is an attack again.
    expect(threatens(announced(after))).toBe(true);
  });

  it("still lets a support enemy help its allies", () => {
    const rng = createRNG("group");
    let state = fight(["druid_apprentice", "ink_slime"]);
    let helped = 0;
    for (let turn = 0; turn < 12; turn += 1) {
      if (!threatens(announced(state))) helped += 1;
      state = executeEnemiesTurn(state, enemyDefs, rng);
    }
    expect(helped).toBeGreaterThan(0);
  });
});
