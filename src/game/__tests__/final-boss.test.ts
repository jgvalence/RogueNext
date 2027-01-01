import { describe, expect, it } from "vitest";
import { makeTestRunState } from "@/test/factories/game-state";
import { buildAllyDefsMap, buildCardDefsMap, buildEnemyDefsMap } from "../data";
import { getBuffStacks } from "../engine/buffs";
import { playCard } from "../engine/cards";
import {
  endPlayerTurn,
  executeAlliesEnemiesTurn,
  initCombat,
  startPlayerTurn,
} from "../engine/combat";
import {
  getDifficultyFloorRamp,
  getDifficultyModifiers,
  getExpeditionStrength,
} from "../engine/difficulty";
import { executeOneEnemyTurn } from "../engine/enemies";
import { getEnemyIntentActiveDamageBonusTotal } from "../engine/enemy-intent-preview";
import {
  getFinalBossChallenge,
  getFinalBossCounterDamage,
} from "../engine/final-boss";
import { computeIncomingDamage } from "../engine/incoming-damage";
import { SHORT_FLOOR } from "../engine/floor-format";
import { spendInk } from "../engine/ink";
import { gainInk } from "../engine/ink-gain";
import { createRNG } from "../engine/rng";
import { INFINITE_RUN_CONDITION_ID } from "../engine/run-conditions";
import { RunStateSchema, type RunState } from "../schemas/run-state";

const defs = buildEnemyDefsMap();
const allies = buildAllyDefsMap();
const cards = buildCardDefsMap();
// The Censor comes after the finale, with a rule of his own.
const bosses = [...defs.values()].filter((e) => e.isBoss && !e.isScriptedOnly);

function open(id: string, overrides: Partial<RunState> = {}) {
  const base = makeTestRunState();
  const run = {
    ...base,
    floor: 3,
    currentRoom: base.map.length - 1,
    selectedDifficultyLevel: 5,
    ...overrides,
  };
  return initCombat(run, [id], defs, allies, cards, createRNG("final-boss"));
}

describe("final boss opening", () => {
  it.each([
    [3, 1],
    [4, 1.15],
    [5, 1.25],
  ])(
    "scales the campaign finale in D%i without increasing escort HP",
    (level, multiplier) => {
      const options = { selectedDifficultyLevel: level };
      const finale = open("the_archivist", options);
      const earlier = open("the_archivist", { ...options, currentRoom: 0 });
      const infinite = open("the_archivist", {
        ...options,
        selectedRunConditionId: INFINITE_RUN_CONDITION_ID,
      });
      expect(finale.enemyDamageScale).toBeCloseTo(
        earlier.enemyDamageScale! * multiplier
      );
      expect(infinite.enemyDamageScale).toBe(earlier.enemyDamageScale);
      const boss = finale.enemies.find((e) => e.isBoss)!;
      const base = defs.get(boss.definitionId)!.maxHp;
      // Third 8-room floor: +9% HP per floor, then what this difficulty adds.
      const tuned = SHORT_FLOOR.tuningByDifficulty[level]!;
      const floorScale =
        1.18 *
        tuned.boss!.hp[2] *
        getDifficultyModifiers(level).enemyHpMultiplier *
        getExpeditionStrength(level).enemyHpMultiplier *
        getDifficultyFloorRamp(level, 3).enemyHpMultiplier;
      expect(boss.maxHp).toBe(Math.round(base * floorScale * multiplier));
      expect(boss.currentHp).toBe(boss.maxHp);
      expect(infinite.enemies[0]!.maxHp).toBe(earlier.enemies[0]!.maxHp);
      const escortHp = (combat: typeof finale) =>
        combat.enemies
          .filter((enemy) => !enemy.isBoss)
          .map((enemy) => enemy.maxHp);
      expect(escortHp(finale)).toHaveLength(2);
      expect(escortHp(finale)).toEqual(escortHp(earlier));
      // Only a boss fight deals 20% less damage.
      const share = (0.8 * tuned.boss!.damage[2]) / tuned.normal!.damage[2];
      expect(open("ink_slime", options).enemyDamageScale! * share).toBeCloseTo(
        earlier.enemyDamageScale!
      );
    }
  );

  it.each(bosses)("announces and schedules a real move for $id", (def) => {
    const rng = createRNG("boss-turn");
    const combat = open(def.id);
    const opening = getFinalBossChallenge(combat);
    expect(opening).toBeTruthy();
    expect(opening!.prevented).toBe(true);
    const after = executeAlliesEnemiesTurn(
      endPlayerTurn(combat),
      defs,
      allies,
      rng
    );
    const next = startPlayerTurn(after, rng);
    const boss = next.enemies.find((e) => e.definitionId === def.id)!;
    expect(def.abilities[boss.intentIndex]!.name).toBe(opening!.move);
    // Baba Yaga can already gain Strength from her own opening punishment.
    const before = after.enemies.find((e) => e.instanceId === boss.instanceId)!;
    expect(getBuffStacks(boss.buffs, "STRENGTH")).toBe(
      getBuffStacks(before.buffs, "STRENGTH")
    );
    expect(getFinalBossChallenge(next)?.prevented).toBe(true);
  });

  it("only changes high difficulty campaign finales", () => {
    for (const overrides of [
      { floor: 2 },
      { currentRoom: 0 },
      { selectedDifficultyLevel: 2 },
      { selectedRunConditionId: INFINITE_RUN_CONDITION_ID },
    ]) {
      expect(open("fenrir", overrides).finalBossChallenge).toBeUndefined();
    }
    expect(open("ink_slime").finalBossChallenge).toBeUndefined();
  });

  it.each([
    [3, 4],
    [4, 6],
    [5, 8],
  ] as const)(
    "locks the decision across a save and grants Strength once in D%i",
    (level, bonus) => {
      const first = open("fenrir", { selectedDifficultyLevel: level });
      first.player.energyCurrent = 0;
      const run = makeTestRunState({ combat: endPlayerTurn(first) });
      const restored = RunStateSchema.parse(
        JSON.parse(JSON.stringify(run))
      ).combat!;
      restored.player.energyCurrent = 1;
      const second = startPlayerTurn(restored, createRNG("after-save"));
      expect(getFinalBossChallenge(second)?.prevented).toBe(false);
      expect(getBuffStacks(second.enemies[0]!.buffs, "STRENGTH")).toBe(bonus);
      const third = startPlayerTurn(endPlayerTurn(second), createRNG("third"));
      expect(third.finalBossChallenge).toBeUndefined();
      expect(getBuffStacks(third.enemies[0]!.buffs, "STRENGTH")).toBe(bonus);
    }
  );

  it("checks the last card played, including a change on the final energy", () => {
    const combat = open("fenrir");
    combat.player.energyCurrent = 2;
    combat.hand = [
      { definitionId: "defend", instanceId: "d", upgraded: false },
      { definitionId: "strike", instanceId: "s", upgraded: false },
    ];
    const rng = createRNG("card-order");
    const target = combat.enemies[0]!.instanceId;
    const defend = (state: typeof combat) =>
      playCard(state, "d", null, false, cards, rng);
    const strike = (state: typeof combat) =>
      playCard(state, "s", target, false, cards, rng);
    expect(getFinalBossChallenge(strike(defend(combat)))?.prevented).toBe(
      false
    );
    expect(getFinalBossChallenge(defend(strike(combat)))?.prevented).toBe(true);
  });

  it("accepts an attack or an energy reserve against Hel", () => {
    const combat = open("hel_queen");
    combat.player.energyCurrent = 1;
    expect(getFinalBossChallenge(combat)?.prevented).toBe(true);
    combat.player.energyCurrent = 0;
    expect(getFinalBossChallenge(combat)?.prevented).toBe(false);
    combat.lastPlayedCardType = "ATTACK";
    expect(getFinalBossChallenge(combat)?.prevented).toBe(true);
  });

  it("counts two separate Ink payments, not Ink on hand", () => {
    const combat = gainInk(open("ra_avatar"), 3);
    combat.player.energyCurrent = 0;
    const once = spendInk(combat, 1)!;
    expect(getFinalBossChallenge(once)?.prevented).toBe(false);
    expect(getFinalBossChallenge(spendInk(once, 1)!)?.prevented).toBe(true);
  });
});

describe("final boss counter", () => {
  it.each([
    [3, 0, 0],
    [4, 24, 12],
    [5, 80, 80],
  ])(
    "caps the block in D%i and does not add permanent Strength",
    (difficulty, limit, bonus) => {
      const state = open("fenrir", { selectedDifficultyLevel: difficulty });
      state.enemies[0]!.currentHp -= 90;
      state.enemies[0]!.block = 3;
      expect(getFinalBossChallenge(state)?.counterGuard).toBe(limit);
      const second = startPlayerTurn(endPlayerTurn(state), createRNG("second"));
      const boss = second.enemies[0]!;
      expect(boss.block).toBe(3 + limit);
      expect(getFinalBossCounterDamage(second, boss)).toBe(bonus);
      expect(getBuffStacks(boss.buffs, "STRENGTH")).toBe(0);
      const third = startPlayerTurn(endPlayerTurn(second), createRNG("third"));
      expect(getFinalBossCounterDamage(third, boss)).toBe(0);
    }
  );

  it.each([
    [17, 17],
    [6, 6],
    [0, 0],
  ])(
    "locks the bonus from %i remaining Block before the enemy reset",
    (remaining, bonus) => {
      const rng = createRNG("counter");
      const first = open("fenrir");
      first.enemies[0]!.block = 0;
      first.enemies[0]!.currentHp -= 17;
      first.enemyDamageScale = 1;
      const second = startPlayerTurn(endPlayerTurn(first), rng);
      expect(second.enemies[0]!.block).toBe(17);
      second.enemies[0]!.block = remaining;
      expect(getFinalBossChallenge(second)?.counterDamage).toBe(bonus);
      const preview = computeIncomingDamage(second, defs).player;
      // Fenrir's Hunt is a separate hit: it must not receive the counter bonus
      // again. This fixture has no armor or scaling.
      const boss = second.enemies[0]!;
      const move = defs.get(boss.definitionId)!.abilities[boss.intentIndex]!;
      const hunt = getEnemyIntentActiveDamageBonusTotal(second, boss, move);
      expect(hunt).toBe(6);
      expect(preview.total).toBe(24 + bonus + hunt);
      const saved = makeTestRunState({ combat: endPlayerTurn(second) });
      const restored = RunStateSchema.parse(
        JSON.parse(JSON.stringify(saved))
      ).combat!;
      const after = executeAlliesEnemiesTurn(restored, defs, allies, rng);
      expect(second.player.currentHp - after.player.currentHp).toBe(
        preview.hpLoss
      );
    }
  );

  it("does not grant a counter against a setup turn or on a legacy turn 2", () => {
    const state = open("fenrir");
    const next = startPlayerTurn(endPlayerTurn(state), createRNG("setup"));
    expect(next.enemies[0]!.block).toBe(state.enemies[0]!.block);
    expect(next.finalBossChallenge?.counterGuard).toBe(0);
    next.enemies[0]!.block = 12;
    delete next.finalBossChallenge!.counterGuard;
    expect(getFinalBossChallenge(next)?.counterDamage).toBe(0);
  });
});

describe("enemy Strength", () => {
  it("applies Strength to every hit before block and matches incoming damage", () => {
    const combat = open("hydra_aspect");
    combat.enemyDamageScale = 1;
    combat.player.block = 9;
    const enemy = combat.enemies[0]!;
    // The preview sums all attackers. Isolate Triple Fang from the heads.
    combat.enemies = [enemy];
    enemy.buffs = [{ type: "STRENGTH", stacks: 4 }];
    const preview = computeIncomingDamage(combat, defs).player;
    expect(preview).toEqual({ total: 30, hpLoss: 21 });
    const after = executeOneEnemyTurn(
      combat,
      enemy,
      defs.get(enemy.definitionId)!,
      createRNG("hit")
    );
    expect(combat.player.currentHp - after.player.currentHp).toBe(
      preview.hpLoss
    );
  });

  it("includes the pending Library phase boost in the hit and its preview", () => {
    const combat = open("chapter_guardian");
    combat.enemyDamageScale = 1;
    const enemy = combat.enemies[0]!;
    enemy.currentHp = Math.floor(enemy.maxHp / 2);
    const preview = computeIncomingDamage(combat, defs).player;
    // 18 written, 2 Strength on its way, 6 from his 3 bindings.
    expect(preview.total).toBe(26);
    const after = executeOneEnemyTurn(
      combat,
      enemy,
      defs.get(enemy.definitionId)!,
      createRNG("phase")
    );
    expect(combat.player.currentHp - after.player.currentHp).toBe(
      preview.hpLoss
    );
  });

  it("does not multiply a flat extra hit by Strength", () => {
    const combat = open("the_archivist");
    combat.enemyDamageScale = 1;
    const enemy = combat.enemies[0]!;
    const def = defs.get(enemy.definitionId)!;
    enemy.intentIndex = def.abilities.findIndex(
      (a) => a.name === "Void Library"
    );
    enemy.buffs = [{ type: "STRENGTH", stacks: 4 }];
    const after = executeOneEnemyTurn(combat, enemy, def, createRNG("bonus"));
    expect(combat.player.currentHp - after.player.currentHp).toBe(7 + 4 + 6);
  });
});
