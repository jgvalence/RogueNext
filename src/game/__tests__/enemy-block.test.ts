import { describe, expect, it } from "vitest";
import {
  buildAllyDefsMap,
  buildCardDefsMap,
  buildEnemyDefsMap,
} from "@/game/data";
import { initCombat } from "@/game/engine/combat";
import { executeOneEnemyTurn } from "@/game/engine/enemies";
import { getAnnouncedAbility } from "@/game/engine/intent-rewrite";
import { createRNG } from "@/game/engine/rng";
import { makeTestRunState } from "@/test/factories/game-state";

const enemyDefs = buildEnemyDefsMap();
const golem = enemyDefs.get("paper_golem")!;
const shield = golem.abilities.findIndex(({ effects }) =>
  effects.some(({ type }) => type === "BLOCK")
);

/** A Paper Golem about to raise its shield, with this share of its base HP. */
function golemWith(hpShare: number) {
  const combat = initCombat(
    makeTestRunState({ floor: 1, selectedDifficultyLevel: 0 }),
    [golem.id],
    enemyDefs,
    buildAllyDefsMap(),
    buildCardDefsMap(),
    createRNG("enemy-block")
  );
  const maxHp = Math.round(golem.maxHp * hpShare);
  const enemy = {
    ...combat.enemies[0]!,
    maxHp,
    currentHp: maxHp,
    block: 0,
    intentIndex: shield,
  };
  return { combat: { ...combat, enemies: [enemy] }, enemy };
}

function announcedBlock(hpShare: number) {
  return getAnnouncedAbility(golemWith(hpShare).enemy, golem)!.effects.find(
    ({ type }) => type === "BLOCK"
  )!.value;
}

describe("the Block of an enemy follows half of the rise of its HP", () => {
  const written = golem.abilities[shield]!.effects.find(
    ({ type }) => type === "BLOCK"
  )!.value;

  it("moves half as fast as the HP", () => {
    expect(announcedBlock(1)).toBe(written);
    expect(announcedBlock(1.5)).toBe(Math.round(written * 1.25));
    expect(announcedBlock(2)).toBe(Math.round(written * 1.5));
  });

  it("never goes under the written Block", () => {
    expect(announcedBlock(0.5)).toBe(written);
  });

  it.each([0.5, 1, 1.84])(
    "gives the announced Block when the action is played, with %d times its HP",
    (hpShare) => {
      const { combat, enemy } = golemWith(hpShare);
      const after = executeOneEnemyTurn(
        combat,
        enemy,
        golem,
        createRNG("turn"),
        enemyDefs
      );
      expect(after.enemies[0]!.block).toBe(announcedBlock(hpShare));
    }
  );

  it("leaves the other effects and the definition alone", () => {
    const before = structuredClone(golem.abilities[shield]);
    const announced = getAnnouncedAbility(golemWith(2).enemy, golem)!;
    expect(golem.abilities[shield]).toEqual(before);
    expect(announced.effects.filter(({ type }) => type !== "BLOCK")).toEqual(
      before!.effects.filter(({ type }) => type !== "BLOCK")
    );
  });
});
