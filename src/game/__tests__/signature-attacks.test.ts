import { describe, expect, it } from "vitest";
import { makeTestCombat, makeTestRunState } from "@/test/factories/game-state";
import { getEnemyAbilityText } from "@/lib/i18n/enemy-ability-text-resources";
import {
  buildAllyDefsMap,
  buildCardDefsMap,
  buildEnemyDefsMap,
  enemyDefinitions,
} from "../data";
import { MISBOUND_ID } from "../data/misbound";
import { getBuffStacks } from "../engine/buffs";
import { initCombat } from "../engine/combat";
import { getCounterplayStrike } from "../engine/counterplay";
import { executeOneEnemyTurn } from "../engine/enemies";
import { createRNG } from "../engine/rng";

const SHARED = [
  "Dominion Sweep",
  "Ally Reckoning",
  "Predator Formation",
  "Split Assault",
];
const damageOf = (effects: { type: string; value: number }[]) =>
  effects.reduce((sum, e) => sum + (e.type === "DAMAGE" ? e.value : 0), 0);

describe("attacks of their own", () => {
  it("leaves no attack shared by every boss or by most elites", () => {
    const left = enemyDefinitions.flatMap((def) =>
      def.abilities
        .filter(({ name }) => SHARED.includes(name))
        .map(({ name }) => `${def.id}: ${name}`)
    );
    expect(left).toEqual([]);
  });

  it("never gives one enemy two different attacks of the same name", () => {
    for (const def of enemyDefinitions) {
      const byName = new Map<string, string>();
      for (const { name, effects } of def.abilities) {
        const seen = byName.get(name);
        if (seen)
          expect([def.id, name, seen]).toContain(JSON.stringify(effects));
        byName.set(name, JSON.stringify(effects));
      }
    }
  });

  it("gives each boss two attacks that no other enemy has", () => {
    const owners = new Map<string, Set<string>>();
    // The Misbound wears the bosses: he alone may borrow their attacks.
    for (const def of enemyDefinitions.filter(({ id }) => id !== MISBOUND_ID))
      for (const { name } of def.abilities)
        owners.set(name, (owners.get(name) ?? new Set()).add(def.id));
    // The Censor hits harder, and answers allies too: see censor.test.ts.
    for (const boss of enemyDefinitions.filter(
      (def) => def.isBoss && !def.isScriptedOnly
    )) {
      const own = boss.abilities.filter(({ name }) => {
        const strike = getCounterplayStrike(name, 2);
        return strike !== null && owners.get(name)!.size === 1;
      });
      expect([boss.id, own.length]).toEqual([boss.id, 2]);
      for (const { effects } of own) {
        const damage = damageOf(effects as { type: string; value: number }[]);
        expect(damage).toBeGreaterThanOrEqual(9);
        expect(damage).toBeLessThanOrEqual(19);
      }
    }
  });

  it("still answers allies as before, and only when there are some", () => {
    const guardian = enemyDefinitions.find(
      ({ id }) => id === "chapter_guardian"
    )!;
    const names = guardian.abilities.map(({ name }) => name);
    expect(names).toEqual(
      expect.arrayContaining(["Forced Binding", "Torn Page"])
    );
    expect(getCounterplayStrike("Forced Binding", 1)).toMatchObject({
      target: "all_allies",
      effects: [{ value: 8 }],
    });
    expect(getCounterplayStrike("Torn Page", 2)).toMatchObject({
      target: "player",
      effects: [{ value: 6 }, { buff: "VULNERABLE" }],
    });
    expect(getCounterplayStrike("Torn Page", 0)).toBeNull();
  });

  it("names every attack in French too", () => {
    for (const def of enemyDefinitions)
      for (const { name } of def.abilities)
        if (getCounterplayStrike(name, 1))
          expect([name, getEnemyAbilityText("fr", name)]).toEqual([
            name,
            expect.any(String),
          ]);
  });
});

describe("an attack that also serves the enemy", () => {
  const defs = buildEnemyDefsMap();
  /** Plays that attack once, from an enemy missing 20 HP. */
  const play = (id: string, name: string) => {
    const def = defs.get(id)!;
    const combat = initCombat(
      makeTestRunState(),
      [id],
      defs,
      buildAllyDefsMap(),
      buildCardDefsMap(),
      createRNG("own")
    );
    const enemy = {
      ...combat.enemies[0]!,
      block: 0,
      currentHp: combat.enemies[0]!.maxHp - 20,
      intentIndex: def.abilities.findIndex((ability) => ability.name === name),
    };
    const start = {
      ...combat,
      player: { ...makeTestCombat().player, currentHp: 50, maxHp: 80 },
      enemies: [enemy],
    };
    const end = executeOneEnemyTurn(start, enemy, def, createRNG("own"), defs);
    return {
      healed: end.enemies[0]!.currentHp - enemy.currentHp,
      block: end.enemies[0]!.block,
      lost: 50 - end.player.currentHp,
      thorns: getBuffStacks(end.enemies[0]!.buffs, "THORNS"),
      heroThorns: getBuffStacks(end.player.buffs, "THORNS"),
    };
  };

  it("heals the enemy, not the hero", () => {
    expect(play("shub_spawn", "Black Milk")).toMatchObject({ healed: 8 });
    expect(play("dagda_shadow", "Great Ladle")).toMatchObject({ healed: 6 });
    // This one announced its healing long before, and never gave it.
    expect(play("dagda_shadow", "Ancient Feast")).toMatchObject({
      healed: 6,
      block: 14,
      lost: 0,
    });
    expect(play("shub_spawn", "Black Milk").lost).toBeGreaterThan(0);
  });

  it("leaves its Thorns to the enemy that strikes, not to the hero", () => {
    for (const [id, name] of [
      ["wadjet_guardian", "Cobra Retaliation"],
      ["briar_beast", "Thorned Slam"],
    ] as const)
      expect(play(id, name), id).toMatchObject({ thorns: 2, heroThorns: 0 });
  });

  it("shields the enemy that strikes", () => {
    // 5 written, 6 with the extra HP of the Draugr on this floor.
    expect(play("draugr", "Barrow Iron")).toMatchObject({ block: 6 });
    expect(play("ra_avatar", "Solar Barque")).toMatchObject({ block: 10 });
  });
});
