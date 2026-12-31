import { describe, expect, it } from "vitest";
import type { CombatState } from "../schemas/combat-state";
import type {
  EnemyAbility,
  EnemyDefinition,
  EnemyState,
} from "../schemas/entities";
import { getBuffStacks } from "./buffs";
import { executeOneEnemyTurn, finalizeEnemyRound } from "./enemies";
import { computeIncomingDamage } from "./incoming-damage";
import { buildAllyDefsMap, buildCardDefsMap, buildEnemyDefsMap } from "../data";
import { initCombat } from "./combat";
import { getExpeditionStrength } from "./difficulty";
import { makeTestRunState } from "@/test/factories/game-state";
import { getEnemyIntentActiveDamageBonusTotal } from "./enemy-intent-preview";
import {
  canRewriteAnAttack,
  getAnnouncedAbility,
  getRewriteOptions,
  getRewritesLeft,
  hasRewritten,
  markRewrite,
  withoutRewrite,
} from "./intent-rewrite";
import { addInkRage } from "./ink-rage";
import { rewriteIntent } from "./rewrite-action";
import { applyRelicsOnCombatStart } from "./relics";
import { advanceFloor, createNewRun } from "./run";
import { createRNG } from "./rng";

const strike: EnemyAbility = {
  name: "Strike",
  weight: 1,
  effects: [
    { type: "DAMAGE", value: 12 },
    { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 1 },
    { type: "BLOCK", value: 3 },
    { type: "DRAIN_INK", value: 1 },
  ],
};
const makeDef = (extra: Partial<EnemyDefinition> = {}) =>
  ({
    id: "golem",
    name: "Golem",
    maxHp: 50,
    speed: 1,
    abilities: [strike],
    isBoss: false,
    isElite: false,
    biome: "LIBRARY",
    role: "HYBRID",
    tier: 1,
    ...extra,
  }) as EnemyDefinition;
const makeEnemy = (instanceId: string): EnemyState => ({
  instanceId,
  definitionId: "golem",
  name: "Golem",
  currentHp: 50,
  maxHp: 50,
  block: 0,
  speed: 1,
  buffs: [],
  intentIndex: 0,
});
const makeCombat = (extra: Partial<CombatState> = {}) =>
  ({
    rewritingEnabled: true,
    phase: "PLAYER_TURN",
    floor: 1,
    turnNumber: 1,
    enemyDamageScale: 1,
    player: {
      currentHp: 60,
      maxHp: 60,
      block: 0,
      energyCurrent: 3,
      energyMax: 3,
      inkCurrent: 5,
      inkMax: 5,
      inkPerCardChance: 0,
      inkPerCardValue: 1,
      regenPerTurn: 0,
      firstHitDamageReductionPercent: 0,
      drawCount: 5,
      speed: 0,
      strength: 0,
      focus: 0,
      buffs: [],
    },
    allies: [],
    enemies: [makeEnemy("a"), makeEnemy("b")],
    hand: [],
    drawPile: [],
    discardPile: [],
    exhaustPile: [],
    ...extra,
  }) as unknown as CombatState;

const defs = (extra: Partial<EnemyDefinition> = {}) =>
  new Map([["golem", makeDef(extra)]]);
const act = (state: CombatState, id: string, map = defs()) =>
  executeOneEnemyTurn(
    state,
    state.enemies.find((e) => e.instanceId === id)!,
    map.get("golem")!,
    createRNG("rewrite"),
    map
  );
const enemy = (state: CombatState, id: string) =>
  state.enemies.find((e) => e.instanceId === id)!;

const initRelics = (id: string): Partial<CombatState> => ({
  relicFlags: applyRelicsOnCombatStart(makeCombat(), [id]).relicFlags,
});

describe("rewriting an announced attack", () => {
  it("does nothing in a run without rewriting", () => {
    const state = makeCombat({ rewritingEnabled: undefined });
    expect(getRewriteOptions(state, state.enemies[0]!, makeDef())).toEqual([]);
    expect(rewriteIntent(state, defs(), "a", "NUMBER")).toBe(state);
  });

  it("halves the number, in the forecast and in the real turn", () => {
    const state = makeCombat({ enemies: [makeEnemy("a")] });
    const next = rewriteIntent(state, defs(), "a", "NUMBER");
    expect(next.player.inkCurrent).toBe(2);
    expect(computeIncomingDamage(state, defs()).player.total).toBe(12);
    expect(computeIncomingDamage(next, defs()).player.total).toBe(6);
    expect(act(next, "a").player.currentHp).toBe(54);
  });

  it("weakens the blow and opens the enemy for two turns", () => {
    const state = makeCombat({ enemies: [makeEnemy("a")] });
    const rewritten = rewriteIntent(state, defs(), "a", "VERB");
    expect(rewritten.player.inkCurrent).toBe(2);
    const stacks = (s: CombatState, buff: "WEAK" | "VULNERABLE") =>
      getBuffStacks(enemy(s, "a").buffs, buff);
    expect(withoutRewrite(enemy(rewritten, "a")).buffs).not.toContainEqual(
      expect.objectContaining({ type: "WEAK" })
    );
    // At once: this turn's cards and the forecast already count it.
    expect(stacks(rewritten, "VULNERABLE")).toBe(1);
    expect(computeIncomingDamage(rewritten, defs()).player.total).toBe(9);
    const next = act(rewritten, "a");
    expect(next.player.currentHp).toBe(51);
    expect(next.player.buffs.some((b) => b.type === "WEAK")).toBe(true);
    const nextTurn = finalizeEnemyRound(next);
    expect(stacks(nextTurn, "WEAK")).toBe(0);
    expect(stacks(nextTurn, "VULNERABLE")).toBe(1);
    expect(stacks(finalizeEnemyRound(nextTurn), "VULNERABLE")).toBe(0);
  });

  it("sends the whole blow to the other enemy", () => {
    const rewritten = rewriteIntent(makeCombat(), defs(), "a", "TARGET", "b");
    const next = act(rewritten, "a");
    expect(next.player.currentHp).toBe(60);
    expect(next.player.buffs).toEqual([]);
    // Neither the Ink drain nor the attack still reaches the player.
    expect(next.player.inkCurrent).toBe(1);
    expect(enemy(next, "b").currentHp).toBe(38);
    expect(enemy(next, "b").buffs[0]?.type).toBe("WEAK");
    expect(enemy(next, "a").block).toBe(3);
    expect(enemy(next, "b").block).toBe(0);
  });

  it("never sends the blow back to the player when the victim is dead", () => {
    const rewritten = rewriteIntent(makeCombat(), defs(), "a", "TARGET", "b");
    const next = act(
      {
        ...rewritten,
        enemies: rewritten.enemies.map((e) =>
          e.instanceId === "b" ? { ...e, currentHp: 0 } : e
        ),
      },
      "a"
    );
    expect(next.player.currentHp).toBe(60);
    expect(enemy(next, "b").currentHp).toBe(0);
  });

  it("Blank Margin allows a second attack, never the same one twice", () => {
    const flags = initRelics("blank_margin");
    const first = rewriteIntent(makeCombat(flags), defs(), "a", "NUMBER");
    expect(getRewritesLeft(first)).toBe(1);
    const ready = { ...first, player: { ...first.player, inkCurrent: 5 } };
    expect(rewriteIntent(ready, defs(), "a", "VERB")).toBe(ready);
    const second = rewriteIntent(ready, defs(), "b", "NUMBER");
    expect(second).not.toBe(ready);
    expect(getRewritesLeft(second)).toBe(0);
    // Nor a third time, even once the first attack is over.
    const later = act(
      { ...second, player: { ...second.player, inkCurrent: 5 } },
      "a"
    );
    expect(canRewriteAnAttack(later, defs())).toBe(false);
  });

  it("the Opening Glyph allows one more attack against a boss only", () => {
    const start = (isBoss: boolean, ...relicIds: string[]) =>
      applyRelicsOnCombatStart(
        makeCombat({
          enemies: makeCombat().enemies.map((e) => ({ ...e, isBoss })),
        }),
        relicIds,
        createRNG("glyph")
      );
    expect(getRewritesLeft(start(false, "scribe_opening_glyph"))).toBe(1);
    expect(getRewritesLeft(start(true, "scribe_opening_glyph"))).toBe(2);
    // It adds up with Blank Margin, and each one is spent once.
    let combat = start(true, "scribe_opening_glyph", "blank_margin");
    for (const left of [3, 2, 1]) {
      expect(getRewritesLeft(combat)).toBe(left);
      expect(hasRewritten(combat)).toBe(left < 3);
      combat = markRewrite(combat, "a", "NUMBER");
    }
    expect(getRewritesLeft(combat)).toBe(0);
  });

  it("sets off the Rage of Ages, like any other Ink", () => {
    const next = rewriteIntent(
      addInkRage(makeCombat(), 1),
      defs(),
      "a",
      "NUMBER"
    );
    expect(next.player.strength).toBe(1);
  });

  it("the Corrector's Blotter gives Block for each rewriting", () => {
    const state = makeCombat(initRelics("correctors_blotter"));
    const next = rewriteIntent(state, defs(), "a", "VERB");
    expect(next.player.block - state.player.block).toBe(8);
    const refused = rewriteIntent(next, defs(), "b", "NUMBER");
    expect(refused.player.block).toBe(8);
  });

  it("starts with every run, and on the second floor of the guided first one", () => {
    const start = (script?: Parameters<typeof createNewRun>[18]) => {
      const args = ["r", "r", [], createRNG("r")] as Parameters<
        typeof createNewRun
      >;
      args[18] = script;
      return createNewRun(...args);
    };
    const usual = start();
    const guided = start({ enabled: true, step: "FIRST_COMBAT" });
    expect(usual.rewriting).toBeDefined();
    expect(guided.rewriting).toBeUndefined();
    for (const id of ["blank_margin", "correctors_blotter"]) {
      expect(usual.unlockedRelicIds).toContain(id);
      expect(guided.unlockedRelicIds).not.toContain(id);
    }
    const nextFloor = (floor: number) =>
      advanceFloor(
        { ...guided, floor, currentRoom: 15 },
        "GREEK",
        createRNG("floor")
      );
    const second = nextFloor(1);
    expect(second.floor).toBe(2);
    expect(second.rewriting).toEqual(usual.rewriting);
    // A run from before rewriting existed keeps its own rules.
    const legacy = { ...usual, rewriting: undefined, currentRoom: 15 };
    expect(
      advanceFloor(legacy, "GREEK", createRNG("floor")).rewriting
    ).toBeUndefined();
    // Later floors keep what was already counted.
    const counted = { fights: 4, fightsWithRewrite: 2, words: { NUMBER: 2 } };
    expect(
      advanceFloor(
        { ...second, currentRoom: 15, rewriting: counted },
        "VIKING",
        createRNG("floor")
      ).rewriting
    ).toEqual(counted);
  });

  it("lasts one attack and works once per fight", () => {
    const first = rewriteIntent(makeCombat(), defs(), "a", "NUMBER");
    expect(rewriteIntent(first, defs(), "b", "NUMBER")).toBe(first);
    const next = act(first, "a");
    expect(enemy(next, "a").rewrite).toBeUndefined();
    expect(computeIncomingDamage(next, defs()).player.total).toBeGreaterThan(
      18
    );
    expect(getRewriteOptions(next, enemy(next, "a"), makeDef())).toEqual([]);
  });

  it("never sends the attack of a boss to somebody else", () => {
    const state = makeCombat();
    const map = defs({ isBoss: true });
    expect(rewriteIntent(state, map, "a", "TARGET", "b")).toBe(state);
    expect(rewriteIntent(state, map, "a", "VERB")).not.toBe(state);
    expect(rewriteIntent(state, map, "a", "NUMBER")).not.toBe(state);
  });

  it("halves the extra strike of a boss too, on the hero or on an ally", () => {
    const shubDefs = buildEnemyDefsMap();
    const shub = { ...makeEnemy("s"), definitionId: "shub_spawn" };
    const base = makeCombat({ enemies: [shub] });
    base.player = {
      ...base.player,
      buffs: [{ type: "POISON", stacks: 2 }],
    };
    const loss = (state: CombatState) =>
      60 -
      executeOneEnemyTurn(
        state,
        state.enemies[0]!,
        shubDefs.get("shub_spawn")!,
        createRNG("shub"),
        shubDefs
      ).player.currentHp;
    // Dark Young Stomp: 18, plus 6 because the hero is poisoned.
    expect(loss(base)).toBe(24);
    const rewritten = rewriteIntent(base, shubDefs, "s", "NUMBER");
    expect(loss(rewritten)).toBe(12);
    const ability = getAnnouncedAbility(
      rewritten.enemies[0]!,
      shubDefs.get("shub_spawn")
    )!;
    for (const strikesAlly of [false, true])
      expect(
        getEnemyIntentActiveDamageBonusTotal(
          rewritten,
          rewritten.enemies[0]!,
          ability,
          strikesAlly
        )
      ).toBe(3);
  });

  it("asks for enough Ink and for a living target", () => {
    const poor = makeCombat();
    poor.player = { ...poor.player, inkCurrent: 1 };
    expect(rewriteIntent(poor, defs(), "a", "VERB")).toBe(poor);
    const alone = makeCombat({ enemies: [makeEnemy("a")] });
    expect(rewriteIntent(alone, defs(), "a", "TARGET", "a")).toBe(alone);
  });

  it("makes enemies tougher from difficulty 1, never at difficulty 0", () => {
    const start = (level: number, on: boolean, guided = false, wins = 0) => {
      const combat = initCombat(
        {
          ...makeTestRunState(),
          // Past the two rooms that the guided run sets by hand.
          currentRoom: 3,
          selectedDifficultyLevel: level,
          winsByDifficultySnapshot: { "0": wins },
          rewriting: on
            ? { fights: 0, fightsWithRewrite: 0, words: {} }
            : undefined,
          firstRunScript: guided
            ? { enabled: true, step: "FORCED_ELITE" }
            : null,
        },
        ["shub_spawn"],
        buildEnemyDefsMap(),
        buildAllyDefsMap(),
        buildCardDefsMap(),
        createRNG("tough")
      );
      return {
        damage: combat.enemyDamageScale ?? 1,
        hp: combat.enemies[0]!.maxHp,
      };
    };
    expect(start(0, true, true)).toEqual(start(0, false));
    // A win opens difficulty 1 and changes nothing here.
    for (const wins of [0, 1, 5])
      expect(start(0, true, false, wins)).toEqual(start(0, false));
    for (const level of [1, 2, 3, 4, 5]) {
      const strength = getExpeditionStrength(level);
      const usual = start(level, false);
      const tough = start(level, true);
      expect(tough.damage / usual.damage).toBeCloseTo(
        strength.enemyDamageMultiplier
      );
      expect(
        Math.abs(tough.hp - usual.hp * strength.enemyHpMultiplier)
      ).toBeLessThan(1.2);
      expect(tough.hp).toBeGreaterThan(usual.hp);
    }
  });
});
