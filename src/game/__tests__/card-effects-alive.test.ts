// @vitest-environment node
import { describe, expect, it } from "vitest";
import { makeTestCombat } from "@/test/factories/game-state";
import { allCardDefinitions, allyDefinitions, buildCardDefsMap } from "../data";
import {
  buildUpgradedCardDefinition,
  getCardUpgradeBranches,
} from "../engine/card-upgrades";
import { playCard } from "../engine/cards";
import { registerBorrowedEnergy } from "../engine/pillar-effects";
import { createRNG } from "../engine/rng";
import type { CardDefinition } from "../schemas/cards";
import type { CombatState } from "../schemas/combat-state";
import type { Effect } from "../schemas/effects";

const cardDefs = buildCardDefsMap();
const base = makeTestCombat();
const enemy = base.enemies[0]!;
const card = (definitionId: string, index: number, upgraded = false) => ({
  instanceId: `${definitionId}-${index}`,
  definitionId,
  upgraded,
});

/** Situations where a well-behaved effect has at least one reason to act. */
const situations: CombatState[] = [];
for (const inkCurrent of [0, 3])
  for (const lastPlayedCardType of ["ATTACK", "SKILL"] as const)
    for (const energyCurrent of [0, 2])
      for (const drawSize of [8, 2, 1])
        situations.push({
          ...base,
          player: {
            ...base.player,
            inkCurrent,
            inkPerCardChance: 0,
            currentHp: 20,
            energyCurrent,
            block: 10,
          },
          lastPlayedCardType,
          lastPlayedCardDefinitionId: "strike",
          // An Attack was played this turn, and the third enemy just died.
          relicCounters: { turn_drawn_count: 3, power_turn_attacks: 1 },
          enemies: ["e1", "e2", "fallen"].map((instanceId, index) => ({
            ...enemy,
            instanceId,
            currentHp: instanceId === "fallen" ? 0 : 400,
            maxHp: 400,
            block: 5,
            buffs:
              index === 0
                ? (["WEAK", "VULNERABLE", "POISON", "BLEED"] as const).map(
                    (type) => ({
                      type,
                      stacks: type === "POISON" ? 8 : 3,
                      duration: 3,
                    })
                  )
                : [],
          })),
          exhaustPile: [card("strike", 1), card("defend", 2)],
          discardPile: [
            card("strike", 3),
            card("dazed", 4),
            card("defend", 5),
            card("strike", 6),
          ],
          drawPile: Array.from({ length: drawSize }, (_, i) =>
            card("strike", 10 + i)
          ),
          hand: [card("strike", 7), card("defend", 8), card("defend", 9, true)],
        });

// Some cards only strike without Block.
situations.push({
  ...situations[0]!,
  player: { ...situations[0]!.player, block: 0 },
});

// Some cards only burn a Status or strike with borrowed Energy.
situations.push({
  ...situations[0]!,
  hand: [card("dazed", 20), ...situations[0]!.hand],
  relicCounters: registerBorrowedEnergy(situations[0]!, 2).relicCounters,
});

// The Sphinx answers the type of the card it draws.
for (const next of ["defend", "ancient_grove"])
  situations.push({ ...situations[0]!, drawPile: [card(next, 30)] });

// Cards that make an ally act need one on the board.
const [allyDef] = allyDefinitions;
situations.push({
  ...situations[0]!,
  allies: [
    {
      instanceId: "ally",
      definitionId: allyDef!.id,
      name: allyDef!.name,
      currentHp: allyDef!.maxHp,
      maxHp: allyDef!.maxHp,
      block: 0,
      speed: allyDef!.speed,
      buffs: [],
      intentIndex: 0,
    },
  ],
});

/** Instance ids are drawn at random and say nothing about the result. */
const summary = (state: CombatState) =>
  JSON.stringify(state, (key, value) =>
    key === "instanceId" || key === "id" ? undefined : value
  );

/** Effects that change nothing in any situation when removed from the card. */
function findDeadEffects(
  definition: CardDefinition,
  effects: Effect[],
  inked: boolean
): string[] {
  const targeting =
    (inked ? definition.inkedVariant?.targeting : undefined) ??
    definition.targeting;
  const play = (situation: CombatState, played: Effect[]) => {
    const defs = new Map(cardDefs);
    defs.set(definition.id, {
      ...definition,
      ...(inked
        ? { inkedVariant: { ...definition.inkedVariant!, effects: played } }
        : { effects: played }),
    });
    return summary(
      playCard(
        {
          ...situation,
          player: {
            ...situation.player,
            energyCurrent:
              situation.player.energyCurrent + definition.energyCost,
            inkCurrent:
              situation.player.inkCurrent +
              (inked ? definition.inkedVariant!.inkMarkCost : 0),
          },
          hand: [...situation.hand, card(definition.id, 99)],
          // Cards that grow with each play need an earlier play to show it.
          relicCounters: {
            ...situation.relicCounters,
            [`card_play_count:${definition.id}`]: 2,
          },
        },
        `${definition.id}-99`,
        targeting === "SINGLE_ENEMY" ? "e1" : null,
        inked,
        defs,
        createRNG("alive")
      )
    );
  };
  return effects.flatMap((effect, index) => {
    // A Power leaves play anyway, and spending the Ink is already part of the
    // damage that uses it: these two only repeat the rule in the card text.
    if (effect.type === "EXHAUST" && definition.type === "POWER") return [];
    if (effect.type === "DRAIN_INK") return [];
    const without = effects.filter((_, other) => other !== index);
    return situations.some(
      (situation) => play(situation, effects) !== play(situation, without)
    )
      ? []
      : [effect.type];
  });
}

describe("every card effect does something", () => {
  const playable = allCardDefinitions.filter(
    (definition) => definition.type !== "STATUS" && definition.type !== "CURSE"
  );

  it("on the plain card and on both upgrades", () => {
    const dead = playable.flatMap((definition) => {
      const [a, b] = getCardUpgradeBranches(definition);
      return [
        { name: definition.id, effects: definition.effects },
        { name: `${definition.id}:A`, effects: a.effects },
        { name: `${definition.id}:B`, effects: b.effects },
      ].flatMap(({ name, effects }) =>
        findDeadEffects(definition, effects, false).map(
          (type) => `${name} ${type}`
        )
      );
    });
    expect(dead).toEqual([]);
  });

  it("on the inked card and on both of its upgrades", () => {
    const dead = playable
      .filter((definition) => definition.inkedVariant)
      .flatMap((definition) =>
        [
          { name: definition.id, variant: definition.inkedVariant! },
          ...(["A", "B"] as const).map((branch) => ({
            name: `${definition.id}:${branch}`,
            variant: buildUpgradedCardDefinition(definition, branch)
              .inkedVariant!,
          })),
        ].flatMap(({ name, variant }) =>
          findDeadEffects(definition, variant.effects, true).map(
            (type) => `${name} ${type}`
          )
        )
      );
    expect(dead).toEqual([]);
  });

  it("protects the hero as well when the inked Archive Seal covers everyone", () => {
    const seal = cardDefs.get("fortify")!;
    const before = {
      ...situations[0]!,
      hand: [card("fortify", 99)],
      player: {
        ...situations[0]!.player,
        block: 0,
        energyCurrent: 1,
        inkCurrent: seal.inkedVariant!.inkMarkCost,
      },
    };
    const after = playCard(
      before,
      "fortify-99",
      null,
      true,
      cardDefs,
      createRNG("seal")
    );
    expect(after.player.inkCurrent).toBe(0);
    expect(after.player.block).toBe(seal.inkedVariant!.effects[0]!.value);
  });
});
