import { describe, expect, it } from "vitest";
import { buildAllyDefsMap, buildEnemyDefsMap } from "@/game/data";
import { relicDefinitions } from "@/game/data/relics";
import { makeTestCombat } from "@/test/factories/game-state";
import type { CombatState } from "../schemas/combat-state";
import { endPlayerTurn, executeAlliesEnemiesTurn } from "../engine/combat";
import { forecastEnemyTurn } from "../engine/enemy-turn-forecast";
import { getEnemyTurnOrder } from "../engine/enemies";
import { initializeHydraCombat, registerHydraDamage } from "../engine/hydra";
import { createRNG } from "../engine/rng";

const enemyDefs = buildEnemyDefsMap();
const allyDefs = buildAllyDefsMap();

function scene(
  enemies: Array<[definitionId: string, intentIndex: number]>,
  allyCount = 0
): CombatState {
  const combat = makeTestCombat({
    turnNumber: 4,
    enemies: enemies.map(([definitionId, intentIndex], i) => {
      const def = enemyDefs.get(definitionId)!;
      return {
        instanceId: `e${i + 1}`,
        definitionId,
        name: def.name,
        isBoss: def.isBoss,
        isElite: def.isElite,
        currentHp: def.maxHp,
        maxHp: def.maxHp,
        block: 0,
        speed: def.speed,
        buffs: [],
        intentIndex,
      };
    }),
    allies: [...allyDefs.values()].slice(0, allyCount).map((def, i) => ({
      instanceId: `a${i + 1}`,
      definitionId: def.id,
      name: def.name,
      currentHp: def.maxHp,
      maxHp: def.maxHp,
      block: 0,
      speed: def.speed,
      buffs: [],
      intentIndex: 0,
    })),
    hand: ["strike", "strike", "defend", "defend"].map((definitionId, i) => ({
      instanceId: `h${i}`,
      definitionId,
      upgraded: false,
    })),
  });
  combat.player = { ...combat.player, currentHp: 200, maxHp: 200, block: 3 };
  return combat;
}

const forecast = (combat: CombatState, relicIds: string[] = []) =>
  forecastEnemyTurn({ combat, relicIds, enemyDefs, allyDefs });

/** HP really lost by the hero and allies once the turn has been played. */
function played(combat: CombatState, relicIds: string[], seed: string) {
  const after = executeAlliesEnemiesTurn(
    endPlayerTurn(combat, relicIds),
    enemyDefs,
    allyDefs,
    createRNG(seed),
    // As the game does: a head that grows back tonight only strikes tomorrow.
    getEnemyTurnOrder(combat)
  );
  return [
    combat.player.currentHp - after.player.currentHp,
    ...combat.allies.map((ally, i) =>
      Math.max(0, ally.currentHp - Math.max(0, after.allies[i]!.currentHp))
    ),
  ];
}
it("tells the Block still to come before enemies act", () => {
  const combat = scene([["ink_slime", 0]]);
  expect(forecast(combat).playerBlockGain).toBe(0);
  // Margin Tabs: 5 Block with at least three cards left in hand.
  const tabs = ["bibliothecaire_margin_tabs"];
  expect(forecast(combat, tabs).playerBlockGain).toBe(5);
  expect(
    forecast({ ...combat, hand: combat.hand.slice(0, 2) }, tabs).playerBlockGain
  ).toBe(0);
});

const announced = (combat: CombatState, relicIds: string[] = []) => {
  const { player, allies } = forecast(combat, relicIds);
  return [
    player.hpLoss,
    // A fallen ally still shows the whole blow: count the HP it had to lose.
    ...combat.allies.map((ally) =>
      Math.min(ally.currentHp, allies[ally.instanceId]!.hpLoss)
    ),
  ];
};

const intent = (enemyId: string, name: string) =>
  enemyDefs.get(enemyId)!.abilities.findIndex((a) => a.name === name);

describe("forecastEnemyTurn", () => {
  it("matches the played turn for every enemy ability, whatever the seed", () => {
    const gaps: string[] = [];
    for (const def of enemyDefs.values())
      def.abilities.forEach((ability, index) => {
        for (const allies of [0, 2]) {
          const combat = scene([[def.id, index]], allies);
          const expected = announced(combat).join();
          for (const seed of ["one", "two"])
            if (played(combat, [], seed).join() !== expected)
              gaps.push(`${def.id} / ${ability.name} / ${allies}`);
        }
      });
    expect(gaps).toEqual([]);
  });

  it("matches the played turn for every relic", () => {
    const combat = scene([["ink_slime", 0]]);
    for (const { id } of relicDefinitions)
      expect([id, ...announced(combat, [id])]).toEqual([
        id,
        ...played(combat, [id], "one"),
      ]);
  });

  it("still answers when the only blow is a mirror echo the Armor stops", () => {
    // Night Mantle: the boss takes Armor, only the echo can hurt.
    const combat = scene([["tezcatlipoca_echo", 3]]);
    combat.enemies[0]!.mechanicFlags = {
      tezcatlipoca_echo_slot_1_family: 1,
      tezcatlipoca_echo_slot_1_value: 8,
    };
    combat.player.block = 20;
    expect(forecast(combat).player).toEqual({ total: 8, hpLoss: 0 });
    combat.player.block = 0;
    expect(forecast(combat).player).toEqual({ total: 8, hpLoss: 8 });
  });

  it("counts Poison that hurts on the turn it is applied", () => {
    const { player } = forecast(
      scene([["scroll_serpent", intent("scroll_serpent", "Venomous Bite")]])
    );
    expect(player.hpLoss).toBe(8);
  });

  it("names the attackers that the Armor stops entirely", () => {
    const venom = enemyDefs
      .get("gorgon")!
      .abilities.findIndex(({ effects }) =>
        effects.some((effect) => effect.type === "APPLY_DEBUFF")
      );
    const combat = scene([["gorgon", venom]]);
    expect(forecast(combat).blockedAttackerIds).toEqual([]);
    combat.player.block = 60;
    expect(forecast(combat).blockedAttackerIds).toEqual(["e1"]);
  });

  it("does not count a Hydra head that grows back as the turn ends", () => {
    const combat = initializeHydraCombat(scene([["hydra_aspect", 0]]));
    const cut = combat.enemies.find((e) => e.definitionId !== "hydra_aspect")!;
    const beheaded = registerHydraDamage(
      {
        ...combat,
        enemies: combat.enemies.map((enemy) =>
          enemy === cut ? { ...enemy, currentHp: 0 } : enemy
        ),
      },
      cut.instanceId,
      "player"
    );
    const standing = getEnemyTurnOrder(beheaded);
    const ended = endPlayerTurn(beheaded);
    expect(getEnemyTurnOrder(ended).length).toBeGreaterThan(standing.length);
    const after = executeAlliesEnemiesTurn(
      ended,
      enemyDefs,
      allyDefs,
      createRNG("hydra"),
      standing
    );
    expect(forecast(beheaded).player.hpLoss).toBe(
      beheaded.player.currentHp - after.player.currentHp
    );
  });

  it("counts Block granted by a relic at the end of the turn", () => {
    const combat = scene([["ink_slime", 0]]);
    expect(forecast(combat, ["guard_czar_medal"]).player.hpLoss).toBeLessThan(
      forecast(combat).player.hpLoss
    );
  });

  it("leaves a hidden attack out and leaves the combat untouched", () => {
    const attack = intent("tome_colossus", "Titan Crush");
    const combat = scene([
      ["tome_colossus", attack],
      ["tome_colossus", attack],
    ]);
    const before = structuredClone(combat);
    const result = forecastEnemyTurn({
      combat,
      relicIds: [],
      enemyDefs,
      allyDefs,
      isIntentHidden: (enemy) => enemy.instanceId === "e2",
    });
    expect(result.player).toEqual(
      forecast(scene([["tome_colossus", attack]])).player
    );
    expect(result.hasHiddenIntent).toBe(true);
    expect(combat).toEqual(before);
  });
});

it("announces the whole blow to an ally that falls before the end of it", () => {
  const combat = scene([["osiris_judgment", 0]], 1);
  const strike = (currentHp: number) =>
    forecast({
      ...combat,
      // A lone ally draws the blow every third turn.
      turnNumber: 3,
      allies: combat.allies.map((ally) => ({
        ...ally,
        currentHp,
        maxHp: 90,
        speed: 0,
      })),
      enemies: combat.enemies.map((enemy) => ({
        ...enemy,
        mechanicFlags: {
          osiris_judgment_turn_damage: 21,
          osiris_judgment_turn_block: 2,
        },
      })),
    }).allies.a1!;

  // 15 printed, then the verdict: the first hit alone kills the frail one.
  expect(strike(90).hpLoss).toBeGreaterThan(15);
  expect(strike(5).hpLoss).toBe(strike(90).hpLoss);
});
