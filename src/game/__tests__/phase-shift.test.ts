// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { makeTestCombat, makeTestRunState } from "@/test/factories/game-state";
import {
  buildAllyDefsMap,
  buildCardDefsMap,
  buildEnemyDefsMap,
  enemyDefinitions,
} from "../data";
import { getBossPhaseText } from "../data/boss-phase-texts";
import { CENSOR_ID } from "../data/censor";
import { MISBOUND_ID } from "../data/misbound";
import {
  enterBossPhase,
  getBossPhase,
  getComingPhaseHps,
  isBossPhaseDue,
} from "../engine/boss-mechanics/phase-shift";
import { getPhaseTwoHp } from "../engine/boss-mechanics/phase-two";
import { beginFirstTurn, initCombat } from "../engine/combat";
import { executeOneEnemyTurn } from "../engine/enemies";
import { createRNG } from "../engine/rng";
import type { CombatState } from "../schemas/combat-state";

// Cards and creatures added in a fight get random names: count them instead,
// so that two fights can be compared to the last detail.
const ids = vi.hoisted(() => ({ next: 0 }));
vi.mock("nanoid", () => ({ nanoid: () => `new${ids.next++}` }));

const defs = buildEnemyDefsMap();
const cardDefs = buildCardDefsMap();
const bossIds = enemyDefinitions
  .filter(({ isBoss, isScriptedOnly }) => isBoss && !isScriptedOnly)
  .map(({ id }) => id);

/** A real fight against this boss, on the edge of its phase 2. */
function fight(id: string, level: number, intentIndex = 0): CombatState {
  const rng = createRNG(id);
  const deck = Array.from({ length: 10 }, (_, i) => ({
    instanceId: `card${i}`,
    definitionId: i % 2 ? "strike" : "defend",
    upgraded: false,
  }));
  const combat = beginFirstTurn(
    initCombat(
      makeTestRunState({ deck, selectedDifficultyLevel: level }),
      [id],
      defs,
      buildAllyDefsMap(),
      cardDefs,
      rng
    ),
    rng
  );
  return {
    ...combat,
    phase: "ALLIES_ENEMIES_TURN",
    enemies: combat.enemies.map((enemy) =>
      enemy.definitionId === id
        ? {
            ...enemy,
            intentIndex,
            currentHp: getPhaseTwoHp(enemy, combat.difficultyLevel),
          }
        : enemy
    ),
  };
}
const boss = (state: CombatState, id: string) =>
  state.enemies.find((enemy) => enemy.definitionId === id)!;

describe("a boss changes phase before it strikes", () => {
  it.each(bossIds)("tells it apart without changing the fight: %s", (id) => {
    const def = defs.get(id)!;
    for (const level of [0, 2, 5])
      def.abilities.forEach((_, intentIndex) => {
        const start = fight(id, level, intentIndex);
        const { instanceId } = boss(start, id);
        const before = ids.next;
        const strike = (state: CombatState) =>
          executeOneEnemyTurn(
            state,
            boss(state, id),
            def,
            createRNG("strike"),
            defs
          );
        const together = strike(start);
        ids.next = before;
        expect(isBossPhaseDue(start, instanceId)).toBe(true);
        const shifted = enterBossPhase(start, instanceId, defs);
        expect(getBossPhase(boss(shifted, id))).toBe(2);
        expect(shifted.player.currentHp).toBe(start.player.currentHp);
        expect(isBossPhaseDue(shifted, instanceId)).toBe(false);
        expect(enterBossPhase(shifted, instanceId, defs)).toBe(shifted);
        expect(strike(shifted)).toEqual(together);
      });
  });

  it("waits for its next action when it is stunned", () => {
    const start = fight("medusa", 2);
    const medusa = boss(start, "medusa");
    medusa.buffs = [{ type: "STUN", stacks: 1 }];
    expect(isBossPhaseDue(start, medusa.instanceId)).toBe(false);
    expect(enterBossPhase(start, medusa.instanceId, defs)).toBe(start);
  });

  it("marks on the HP bar what is still to come", () => {
    const at = (id: string, mechanicFlags: Record<string, number> = {}) => ({
      ...makeTestCombat().enemies[0]!,
      definitionId: id,
      isBoss: true,
      currentHp: 200,
      maxHp: 300,
      mechanicFlags,
    });
    expect(getComingPhaseHps(at("medusa"), 2)).toEqual([150]);
    expect(getComingPhaseHps(at("medusa"), 5)).toEqual([200]);
    expect(getComingPhaseHps(at("medusa", { medusa_phase2: 1 }))).toEqual([]);
    const censor = (censorPhase: number) =>
      getComingPhaseHps(at(CENSOR_ID, { censorPhase }));
    expect([1, 2, 3].map(censor)).toEqual([[200, 100], [100], []]);
    expect(getComingPhaseHps(at(MISBOUND_ID))).toEqual([]);
    expect(getComingPhaseHps({ ...at("medusa"), isBoss: false })).toEqual([]);
  });

  it("says what changes, for every boss and in both languages", () => {
    const told = [
      ...bossIds.map((id) => getBossPhaseText(id, 2)),
      getBossPhaseText(CENSOR_ID, 2),
      getBossPhaseText(CENSOR_ID, 3),
      getBossPhaseText(MISBOUND_ID, 2),
    ];
    expect(bossIds).toHaveLength(18);
    for (const text of told)
      for (const language of ["fr", "en"] as const) {
        expect(text!.title[language].length).toBeLessThan(34);
        const change = [text!.once, text!.rule]
          .flatMap((part) => part?.[language] ?? [])
          .join(" ");
        expect(change.length).toBeGreaterThan(30);
        expect(change.length).toBeLessThan(150);
      }
  });
});
