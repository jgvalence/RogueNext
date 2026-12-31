import { describe, expect, it } from "vitest";
import { makeTestCombat } from "@/test/factories/game-state";
import { buildEnemyDefsMap, enemyDefinitions } from "../data";
import { maybeTriggerBossPhase } from "../engine/boss-mechanics";
import {
  closePhaseGate,
  getPhaseTwoHp,
  hasEnteredPhaseTwo,
  hasPhaseGate,
} from "../engine/boss-mechanics/phase-two";
import { startPlayerTurn } from "../engine/combat";
import { applyDamage } from "../engine/damage";
import { getEnemyIntentPendingPhaseExtraEffects } from "../engine/enemy-intent-preview";
import { createRNG } from "../engine/rng";

const defs = buildEnemyDefsMap();
// The Censor has three phases of his own: see censor.test.ts.
const bosses = enemyDefinitions.filter(
  ({ isBoss, isScriptedOnly }) => isBoss && !isScriptedOnly
);

const fight = (id: string, currentHp: number, difficultyLevel?: number) => {
  const def = defs.get(id)!;
  const combat = makeTestCombat({ difficultyLevel });
  combat.enemies = [
    {
      ...combat.enemies[0]!,
      definitionId: id,
      name: def.name,
      currentHp,
      maxHp: def.maxHp,
      isBoss: true,
      mechanicFlags: {},
    },
  ];
  return combat;
};
const enters = (id: string, hp: number, level?: number) => {
  const combat = fight(id, hp, level);
  return hasEnteredPhaseTwo(
    maybeTriggerBossPhase(combat, combat.enemies[0]!, defs).enemies[0]!
  );
};

describe("the start of phase 2", () => {
  it("is half the HP, and two thirds in D5", () => {
    expect(getPhaseTwoHp({ maxHp: 151 })).toBe(75);
    expect(getPhaseTwoHp({ maxHp: 151 }, 4)).toBe(75);
    expect(getPhaseTwoHp({ maxHp: 151 }, 5)).toBe(100);
  });

  it.each(bosses.map(({ id }) => id))("holds for %s", (id) => {
    const { maxHp } = defs.get(id)!;
    const [half, twoThirds] = [
      Math.floor(maxHp / 2),
      Math.floor((maxHp * 2) / 3),
    ];
    for (const level of [undefined, 0, 4]) {
      expect(enters(id, half, level)).toBe(true);
      expect(enters(id, half + 1, level)).toBe(false);
    }
    expect(enters(id, twoThirds, 5)).toBe(true);
    expect(enters(id, twoThirds + 1, 5)).toBe(false);
  });

  it("is announced at the same HP as it happens", () => {
    const announced = (hp: number, level: number) => {
      const combat = fight("chapter_guardian", hp, level);
      return getEnemyIntentPendingPhaseExtraEffects(combat, combat.enemies[0]!)
        .length;
    };
    const { maxHp } = defs.get("chapter_guardian")!;
    const twoThirds = Math.floor((maxHp * 2) / 3);
    expect(announced(twoThirds, 4)).toBe(0);
    expect(announced(twoThirds, 5)).toBeGreaterThan(0);
    expect(announced(twoThirds + 1, 5)).toBe(0);
  });

  it("holds the blows on the bosses that fell too fast", () => {
    for (const { id } of bosses) {
      const [enemy] = fight(id, defs.get(id)!.maxHp).enemies;
      const gate = getPhaseTwoHp(enemy!, 2);
      const gated = closePhaseGate(enemy!, 2);
      const isGated = [
        "baba_yaga_hut",
        "cernunnos_shade",
        "dagda_shadow",
        "hydra_aspect",
        "medusa",
      ].includes(id);
      expect(hasPhaseGate(gated)).toBe(isGated);
      expect(hasPhaseGate(closePhaseGate(enemy!, 0))).toBe(false);
      expect(applyDamage(gated, 999).currentHp).toBe(
        isGated ? gate : enemy!.maxHp - 999
      );
      if (!isGated) continue;
      // Its action opens the gate, and the next blows count again.
      const combat = { ...fight(id, gate, 2) };
      combat.enemies = [{ ...gated, currentHp: gate }];
      const [entered] = maybeTriggerBossPhase(
        combat,
        combat.enemies[0]!,
        defs
      ).enemies;
      expect(hasEnteredPhaseTwo(entered!)).toBe(true);
      expect(hasPhaseGate(entered!)).toBe(false);
      expect(applyDamage(entered!, gate).currentHp).toBeLessThanOrEqual(0);
      // So does a gate that Poison reached after its action.
      const after = (currentHp: number) =>
        startPlayerTurn(
          { ...combat, enemies: [{ ...gated, currentHp }] },
          createRNG("gate")
        ).enemies[0]!;
      expect(hasPhaseGate(after(gate + 1))).toBe(true);
      expect(hasPhaseGate(after(gate - 5))).toBe(false);
    }
  });
});
