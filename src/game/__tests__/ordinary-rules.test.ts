// @vitest-environment node
import { describe, expect, it } from "vitest";
import { makeTestCombat, makeTestRunState } from "@/test/factories/game-state";
import { buildAllyDefsMap, buildCardDefsMap, buildEnemyDefsMap } from "../data";
import { getBuffStacks } from "../engine/buffs";
import { playCard } from "../engine/cards";
import {
  beginFirstTurn,
  checkCombatEnd,
  initCombat,
  startPlayerTurn,
} from "../engine/combat";
import { executeOneEnemyTurn } from "../engine/enemies";
import { getEnemyIntentRuleExtras } from "../engine/enemy-intent-preview";
import {
  getDamageAfterHiding,
  getGazeDamage,
  getOrdinaryRule,
  settleThefts,
} from "../engine/ordinary-rules";
import { createRNG } from "../engine/rng";
import type { CombatState } from "../schemas/combat-state";
import type { RunState } from "../schemas/run-state";

const enemyDefs = buildEnemyDefsMap(),
  cardDefs = buildCardDefsMap();

function fight(ids: string[], level: number): CombatState {
  const deck = Array.from({ length: 12 }, (_, i) => ({
    instanceId: `s${i}`,
    definitionId: "strike",
    upgraded: false,
  }));
  const rng = createRNG("ordinary");
  const start = initCombat(
    makeTestRunState({ floor: 1, selectedDifficultyLevel: level, deck }),
    ids,
    enemyDefs,
    buildAllyDefsMap(),
    cardDefs,
    rng
  );
  const combat = beginFirstTurn(start, rng);
  return {
    ...combat,
    enemyDamageScale: 1,
    openingTrait: undefined,
    player: {
      ...makeTestCombat().player,
      currentHp: 60,
      maxHp: 60,
      block: 0,
      inkCurrent: 0,
      inkMax: 5,
      energyCurrent: 9,
    },
    allies: [],
    enemies: combat.enemies
      .slice(0, ids.length)
      .map((e) => ({ ...e, block: 0, buffs: [] })),
  };
}
const act = (state: CombatState, index = 0) =>
  executeOneEnemyTurn(
    state,
    state.enemies[index]!,
    enemyDefs.get(state.enemies[index]!.definitionId)!,
    createRNG("act"),
    enemyDefs
  );
const play = (
  state: CombatState,
  definitionId: string,
  id = "played",
  target = 0
) =>
  playCard(
    {
      ...state,
      hand: [
        ...state.hand.filter((c) => c.instanceId !== id),
        { instanceId: id, definitionId, upgraded: false },
      ],
    },
    id,
    state.enemies[target]!.instanceId,
    false,
    cardDefs,
    createRNG("play")
  );
const withHp = (state: CombatState, currentHp: number): CombatState => ({
  ...state,
  enemies: state.enemies.map((e, i) => (i === 0 ? { ...e, currentHp } : e)),
});
const rule = (state: CombatState, index = 0) =>
  getOrdinaryRule(state, state.enemies[index]!);
const announced = (state: CombatState) =>
  getEnemyIntentRuleExtras(state, state.enemies[0]!).map((extra) =>
    extra.type === "OWN_RULE" ? extra.rule : extra.type
  );
const potion = { instanceId: "p1", definitionId: "healing_potion" };
const inRun = (combat: CombatState, run: Partial<RunState> = {}): RunState =>
  ({
    ...makeTestRunState(),
    gold: 50,
    usableItems: [],
    ...run,
    combat,
  }) as RunState;

const RULED = [
  "scroll_serpent",
  "draugr",
  "satyr",
  "scarab_swarm",
  "star_spawn",
  "tzitzimitl",
  "sidhe_raider",
  "kikimora",
  "tokoloshe",
];

describe("rules of the ordinary enemies", () => {
  it.each(RULED)(
    "%s plays by its rule from D1 on, never beside a boss",
    (id) => {
      const ids = [id, "draugr"];
      expect(rule(fight(ids, 1))).not.toBeNull();
      expect(rule(fight(ids, 0))).toBeNull();
      expect(rule(fight([id, "fenrir"], 2))).toBeNull();
      // A fight saved before the rules has no numbers: it goes on without them.
      const old = fight(ids, 2);
      const bare = {
        ...old,
        gazedCardId: undefined,
        enemies: old.enemies.map((e) => ({ ...e, mechanicFlags: {} })),
      };
      expect(rule(bare)).toBeNull();
      expect(announced(bare)).toEqual([]);
      expect(act(bare).enemies).toHaveLength(2);
    }
  );

  it("the Scroll Serpent swallows the last card and gives it back", () => {
    const start = fight(["scroll_serpent"], 1);
    expect(announced(start)).toEqual([]);
    const played = play(play(start, "defend", "c1"), "defend", "c2");
    expect(announced(played)).toEqual(["SWALLOW_CARD"]);
    const fed = act(played);
    expect(fed.discardPile.map((c) => c.instanceId)).toEqual(["c1"]);
    expect(rule(fed)!.value).toBe(1);
    // It already ate the card of this turn.
    expect(act(fed).swallowedCards).toHaveLength(1);
    const freed = play(withHp({ ...fed, phase: "PLAYER_TURN" }, 1), "strike");
    expect(freed.swallowedCards).toEqual([]);
    expect(freed.hand.map((c) => c.instanceId)).toContain("c2");
  });

  it("the Draugr rises once and the fight goes on", () => {
    for (const [level, percent] of [
      [1, 0.25],
      [2, 0.3],
    ] as const) {
      const start = withHp(fight(["draugr"], level), 1);
      const hp = Math.ceil(start.enemies[0]!.maxHp * percent);
      expect(rule(start)!.value).toBe(hp);
      const risen = checkCombatEnd(play(start, "strike"));
      expect(risen.enemies[0]!.currentHp).toBe(hp);
      expect(risen.phase).not.toBe("COMBAT_WON");
      expect(rule(risen)).toBeNull();
      const dead = checkCombatEnd(play(withHp(risen, 1), "strike"));
      expect(dead.phase).toBe("COMBAT_WON");
    }
  });

  it("the Satyr steals a potion, then drinks", () => {
    const start = fight(["satyr"], 2);
    expect(announced(start)).toEqual(["STEAL_POTION"]);
    const robbed = settleThefts(
      inRun(act(withHp(start, 3)), { usableItems: [potion] })
    );
    expect(robbed.usableItems).toEqual([]);
    expect(settleThefts(robbed)).toBe(robbed);
    expect(announced(robbed.combat!)).toEqual([
      "HEAL_SELF",
      "GAIN_STRENGTH_SELF",
    ]);
    // Defeated in time, it gives the potion back.
    const saved = settleThefts({
      ...robbed,
      combat: play(robbed.combat!, "strike"),
    });
    expect(saved.usableItems).toEqual([potion]);
    expect(settleThefts(saved).usableItems).toEqual([potion]);
    // Otherwise the potion is gone.
    const drunk = settleThefts({ ...robbed, combat: act(robbed.combat!) });
    const satyr = drunk.combat!.enemies[0]!;
    expect(satyr.currentHp).toBe(3 + Math.ceil(satyr.maxHp / 2));
    expect(getBuffStacks(satyr.buffs, "STRENGTH")).toBe(3);
    const late = settleThefts({
      ...drunk,
      combat: play(withHp(drunk.combat!, 1), "strike"),
    });
    expect(late.usableItems).toEqual([]);
    expect(rule(drunk.combat!)).toBeNull();
    // Without a potion to steal, it drinks its own flask.
    const poor = settleThefts(inRun(act(start)));
    expect(announced(poor.combat!)).toContain("HEAL_SELF");
  });

  it("a second swarm comes once if the first was left alone", () => {
    const start = fight(["scarab_swarm"], 1);
    expect(announced(start)).toEqual(["SUMMON_ENEMY"]);
    const two = act(start);
    expect(two.enemies).toHaveLength(2);
    expect(two.enemies[1]!.currentHp).toBe(
      Math.ceil(start.enemies[0]!.maxHp / 2)
    );
    expect(new Set(two.enemies.map((e) => e.instanceId)).size).toBe(2);
    expect(act(act(two), 1).enemies).toHaveLength(2);
    const hurt = play(start, "strike");
    expect(announced(hurt)).toEqual([]);
    expect(act(hurt).enemies).toHaveLength(1);
  });

  it("the card the Star Spawn stares at costs HP", () => {
    const start = fight(["star_spawn"], 2);
    const seen = start.gazedCardId!;
    expect(start.hand.map((c) => c.instanceId)).toContain(seen);
    expect(getGazeDamage(start, seen)).toBe(5);
    const other = start.hand.find((c) => c.instanceId !== seen)!.instanceId;
    expect(play(start, "strike", other).player.currentHp).toBe(60);
    const paid = play(start, "strike", seen);
    expect(paid.player.currentHp).toBe(55);
    expect(getGazeDamage(paid, seen)).toBe(0);
    // Never the last HP, and nothing if the card defeats her.
    const weak = { ...start, player: { ...start.player, currentHp: 3 } };
    expect(play(weak, "strike", seen).player.currentHp).toBe(1);
    expect(play(withHp(start, 1), "strike", seen).player.currentHp).toBe(60);
    const next = startPlayerTurn(act(paid), createRNG("turn"));
    expect(next.hand.map((c) => c.instanceId)).toContain(next.gazedCardId);
  });

  it("the Tzitzimitl left unhurt eats 1 Energy", () => {
    const start = fight(["tzitzimitl"], 1);
    expect(announced(start)).toEqual(["EAT_ENERGY"]);
    const energy = (state: CombatState) =>
      startPlayerTurn(act(state), createRNG("turn")).player.energyCurrent;
    expect(announced(play(start, "strike"))).toEqual([]);
    expect(energy(start)).toBe(energy(play(start, "strike")) - 1);
  });

  it("the Sidhe Raider flees with the gold unless defeated", () => {
    let run = inRun(fight(["sidhe_raider"], 2));
    const raid = () =>
      (run = settleThefts({ ...run, combat: act(run.combat!) }));
    expect(raid().gold).toBe(38);
    expect(raid().gold).toBe(26);
    expect(rule(run.combat!)!.max).toBe(24);
    expect(announced(run.combat!)).toEqual(["STEAL_GOLD", "FLEE"]);
    const caught = settleThefts({
      ...run,
      combat: play(withHp(run.combat!, 1), "strike"),
    });
    expect(caught.gold).toBe(50);
    expect(settleThefts(caught).gold).toBe(50);
    expect(raid().gold).toBe(14);
    expect(run.combat!.enemies).toEqual([]);
    expect(checkCombatEnd(run.combat!).phase).toBe("COMBAT_WON");
    // It cannot take more than the bag holds.
    const poor = settleThefts(
      inRun(act(fight(["sidhe_raider"], 2)), { gold: 5 })
    );
    expect(poor.gold).toBe(0);
    expect(rule(poor.combat!)!.max).toBe(5);
  });

  it("each of two thieves keeps its own loot", () => {
    // The purse is empty for the second one: it takes nothing later either.
    const raided = settleThefts(
      inRun(act(act(fight(["sidhe_raider", "sidhe_raider"], 2)), 1), {
        gold: 10,
      })
    );
    expect(raided.gold).toBe(0);
    const freed = settleThefts({
      ...raided,
      combat: play(withHp(raided.combat!, 1), "strike"),
    });
    expect(freed.gold).toBe(10);
    expect(settleThefts(freed).gold).toBe(10);
    const other = { ...potion, instanceId: "other" };
    const robbed = settleThefts(
      inRun(act(act(fight(["satyr", "satyr"], 2)), 1), {
        usableItems: [potion, other],
      })
    );
    expect(robbed.usableItems).toEqual([]);
    const saved = settleThefts({
      ...robbed,
      combat: play(withHp(robbed.combat!, 1), "strike"),
    });
    expect(saved.usableItems).toEqual([potion]);
  });

  it("hidden enemies fear blows on everyone only", () => {
    const pair = fight(["kikimora", "draugr"], 1);
    const lost = (state: CombatState, card: string) =>
      state.enemies[0]!.currentHp - play(state, card).enemies[0]!.currentHp;
    const alone = { ...pair, enemies: pair.enemies.slice(0, 1) };
    const full = lost(alone, "strike");
    expect(full).toBeGreaterThan(1);
    expect(lost(pair, "strike")).toBe(Math.ceil(full / 2));
    expect(rule(alone)).toBeNull();
    const even = { ...fight(["tokoloshe", "draugr"], 1), turnNumber: 2 };
    expect(rule(even)!.id).toBe("tokoloshe_hidden");
    expect(getDamageAfterHiding(even, even.enemies[0]!, 9)).toBe(0);
    expect(lost(even, "strike")).toBe(0);
    expect(lost({ ...even, turnNumber: 3 }, "strike")).toBe(full);
    const area = [...cardDefs.values()].find(
      ({ type, targeting, effects, energyCost, onRandomDiscardEffects }) =>
        type === "ATTACK" &&
        targeting === "ALL_ENEMIES" &&
        energyCost <= 2 &&
        !onRandomDiscardEffects &&
        effects[0]?.type === "DAMAGE"
    )!;
    expect(lost(even, area.id)).toBe(lost({ ...even, turnNumber: 3 }, area.id));
    expect(lost(even, area.id)).toBeGreaterThan(0);
  });
});
