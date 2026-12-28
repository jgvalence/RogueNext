import { beforeAll, describe, expect, it } from "vitest";
import { buildAllyDefsMap, buildEnemyDefsMap } from "@/game/data";
import {
  executeOneEnemyTurn,
  resolveEnemyAbilityTarget,
} from "@/game/engine/enemies";
import { createRNG } from "@/game/engine/rng";
import type { CombatState } from "@/game/schemas/combat-state";
import type { BuffInstance, EnemyDefinition } from "@/game/schemas/entities";
import { i18n } from "@/lib/i18n";
import { makeTestCombat } from "@/test/factories/game-state";
import { buildEnemyIntentChips } from "./combat-view-helpers";

const enemyDefs = buildEnemyDefsMap();
const twoAllies = [...buildAllyDefsMap().values()].slice(0, 2).map((def) => ({
  instanceId: def.id,
  definitionId: def.id,
  name: def.name,
  currentHp: 300,
  maxHp: 300,
  block: 0,
  speed: def.speed,
  buffs: [],
  intentIndex: 0,
}));

function scene(
  def: EnemyDefinition,
  intentIndex: number,
  overrides: Partial<CombatState> = {},
  buffs: BuffInstance[] = []
): CombatState {
  const combat = makeTestCombat({
    turnNumber: 3,
    enemies: [
      {
        instanceId: "foe",
        definitionId: def.id,
        name: def.name,
        isBoss: def.isBoss,
        isElite: def.isElite,
        currentHp: def.maxHp,
        maxHp: def.maxHp,
        block: 0,
        speed: def.speed,
        buffs: [],
        intentIndex,
      },
    ],
    ...overrides,
  });
  combat.player = { ...combat.player, currentHp: 900, maxHp: 900, buffs };
  return combat;
}

function read(combat: CombatState, isFullyBlocked = false) {
  const enemy = combat.enemies[0]!;
  const ability = enemyDefs.get(enemy.definitionId)!.abilities[
    enemy.intentIndex
  ]!;
  return buildEnemyIntentChips(
    combat,
    enemy,
    resolveEnemyAbilityTarget(combat, enemy, ability),
    ability,
    false,
    i18n.t.bind(i18n),
    isFullyBlocked
  );
}

/** "DÉG 21", what allies add to it, and the blow of Tezcatlipoca's mirror. */
const announced = (combat: CombatState) =>
  read(combat).reduce((sum, { label }) => {
    const hit = /^DÉG (\d+)|^(?:Reflet|Pour vos alliés) : \+(\d+) dégâts/.exec(
      label
    );
    return sum + Number(hit?.[1] ?? hit?.[2] ?? 0);
  }, 0);

function dealt(combat: CombatState) {
  const after = executeOneEnemyTurn(
    combat,
    combat.enemies[0]!,
    enemyDefs.get(combat.enemies[0]!.definitionId)!,
    createRNG("announced"),
    enemyDefs
  );
  return (
    combat.player.currentHp +
    combat.player.block -
    after.player.currentHp -
    after.player.block
  );
}

const softened = {
  relicModifiers: { playerVulnerableDamageMultiplier: 1.25 },
} as Partial<CombatState>;

describe("announced damage", () => {
  beforeAll(async () => {
    await i18n.changeLanguage("fr");
  });

  it.each([
    ["alone", 1, {}, []],
    ["with the scale of a difficulty", 1.13, {}, []],
    ["while bleeding", 1.13, {}, [{ type: "BLEED", stacks: 3, duration: 3 }]],
    ["while Vulnerable", 1.07, {}, [{ type: "VULNERABLE", stacks: 1 }]],
    ["with a relic", 1.07, softened, [{ type: "VULNERABLE", stacks: 1 }]],
    ["with two allies", 1.13, { allies: twoAllies }, []],
    ["at half HP, when a boss changes phase", 1, {}, []],
    ["with Strength", 1.07, {}, [], [{ type: "STRENGTH", stacks: 4 }]],
    [
      "against the Griot's Refrain",
      1.07,
      { openingTrait: "GRIOT_REFRAIN_ACTIVE" },
      [],
      [{ type: "BLEED", stacks: 5, duration: 3 }],
    ],
  ] as Array<
    [string, number, Partial<CombatState>, BuffInstance[], BuffInstance[]?]
  >)(
    "is what every enemy ability deals, %s",
    (name, enemyDamageScale, overrides, buffs, enemyBuffs = []) => {
      const gaps: string[] = [];
      for (const def of enemyDefs.values())
        def.abilities.forEach((ability, index) => {
          const combat = scene(
            def,
            index,
            { enemyDamageScale, ...overrides },
            buffs
          );
          combat.enemies[0]!.buffs = enemyBuffs;
          if (name.startsWith("at half HP"))
            combat.enemies[0]!.currentHp = Math.floor(def.maxHp / 2);
          // An attack on an ally has its own number, not the hero's.
          if (
            resolveEnemyAbilityTarget(combat, combat.enemies[0]!, ability) !==
            "player"
          )
            return;
          const [shown, real] = [announced(combat), dealt(combat)];
          if (shown !== real)
            gaps.push(`${def.id} / ${ability.name}: ${shown} for ${real}`);
        });
      expect(gaps).toEqual([]);
    }
  );

  it.each([10, 27, 60])(
    "counts the Block that an attack breaks, with %i Block",
    (block) => {
      const gaps: string[] = [];
      for (const def of enemyDefs.values())
        def.abilities.forEach((ability, index) => {
          if (
            !ability.effects.some(
              ({ type }) => type === "DAMAGE_PER_TARGET_BLOCK"
            )
          )
            return;
          const combat = scene(def, index, { enemyDamageScale: 1.386 });
          combat.player.block = block;
          const [shown, real] = [announced(combat), dealt(combat)];
          if (shown !== real)
            gaps.push(`${def.id} / ${ability.name}: ${shown} for ${real}`);
        });
      expect(gaps).toEqual([]);
    }
  );
});

describe("announced side effects", () => {
  const troll = (index: number) => scene(enemyDefs.get("valkyrie")!, index);

  it("tells the turns that the hero will really feel", () => {
    const def = enemyDefs.get("valkyrie")!;
    const index = def.abilities.findIndex((ability) =>
      ability.effects.some((effect) => effect.buff === "WEAK")
    );
    const labels = read(troll(index)).map(({ label }) => label);
    expect(labels).toContain("Faible 1 tour");
    expect(labels.join()).not.toMatch(/applique \d+ Faible/i);
    const after = executeOneEnemyTurn(
      troll(index),
      troll(index).enemies[0]!,
      def,
      createRNG("weak"),
      enemyDefs
    );
    // One of the two turns is spent when the round ends.
    expect(
      after.player.buffs.find((buff) => buff.type === "WEAK")?.duration
    ).toBe(2);
  });

  it("strikes out what a fully blocked attack will not apply", () => {
    const def = enemyDefs.get("star_spawn")!;
    const index = def.abilities.findIndex(({ effects }) =>
      effects.some((effect) => effect.type === "FREEZE_HAND_CARDS")
    );
    const combat = scene(def, index);
    expect(read(combat).some(({ cancelled }) => cancelled)).toBe(false);
    const [hit, ...rest] = read(combat, true);
    expect(hit!.cancelled).toBe(false);
    expect(rest.some(({ cancelled }) => cancelled)).toBe(true);
  });
});
