import { describe, expect, it } from "vitest";
import { buildCardDefsMap, buildEnemyDefsMap } from "../data";
import { playCard } from "../engine/cards";
import { resetChapterGuardianTurnState } from "../engine/chapter-guardian";
import { endPlayerTurn } from "../engine/combat";
import { executeOneEnemyTurn } from "../engine/enemies";
import { getEnemyHitModifier } from "../engine/opening-traits";
import { createRNG } from "../engine/rng";
import type { CombatState } from "../schemas/combat-state";

function makeMinimalCombat(overrides?: Partial<CombatState>): CombatState {
  return {
    floor: 1,
    enemyDamageScale: 1,
    turnNumber: 1,
    phase: "PLAYER_TURN",
    player: {
      currentHp: 80,
      maxHp: 80,
      block: 0,
      energyCurrent: 3,
      energyMax: 3,
      inkCurrent: 0,
      inkMax: 10,
      inkPerCardChance: 100,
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
    enemies: [
      {
        instanceId: "e1",
        definitionId: "ink_slime",
        name: "Ink Slime",
        currentHp: 14,
        maxHp: 14,
        block: 0,
        speed: 2,
        buffs: [],
        intentIndex: 0,
      },
    ],
    drawPile: [],
    hand: [],
    discardPile: [],
    exhaustPile: [],
    pendingHandOverflowExhaust: 0,
    drawDebugHistory: [],
    inkPowerUsedThisTurn: false,
    firstHitReductionUsed: false,
    playerDisruption: {
      extraCardCost: 0,
      drawPenalty: 0,
      drawsToDiscardRemaining: 0,
      freezeNextDrawsRemaining: 0,
      frozenHandCardIds: [],
      disabledInkPowers: [],
    },
    nextPlayerDisruption: {
      extraCardCost: 0,
      drawPenalty: 0,
      drawsToDiscardRemaining: 0,
      freezeNextDrawsRemaining: 0,
      frozenHandCardIds: [],
      disabledInkPowers: [],
    },
    ...overrides,
  };
}

const enemyDefs = buildEnemyDefsMap();
const cardDefs = buildCardDefsMap();

function makeCard(instanceId: string, definitionId: string) {
  return { instanceId, definitionId, upgraded: false };
}

describe("chapter guardian", () => {
  it("caps damage while Martial Binding is active and drops the cap on the breaking attack", () => {
    let state = makeMinimalCombat({
      player: {
        ...makeMinimalCombat().player,
        energyCurrent: 10,
        energyMax: 10,
        strength: 12,
      },
      hand: [
        makeCard("atk-1", "heavy_strike"),
        makeCard("atk-2", "heavy_strike"),
        makeCard("atk-3", "heavy_strike"),
      ],
      enemies: [
        {
          instanceId: "boss-1",
          definitionId: "chapter_guardian",
          name: "Chapter Guardian",
          currentHp: 120,
          maxHp: 145,
          block: 0,
          mechanicFlags: {},
          speed: 5,
          buffs: [],
          intentIndex: 0,
        },
      ],
    });

    state = playCard(
      state,
      "atk-1",
      "boss-1",
      false,
      cardDefs,
      createRNG("guardian-martial-1")
    );
    expect(state.enemies[0]?.currentHp).toBe(100);

    state = playCard(
      state,
      "atk-2",
      "boss-1",
      false,
      cardDefs,
      createRNG("guardian-martial-2")
    );
    expect(state.enemies[0]?.currentHp).toBe(80);

    state = playCard(
      state,
      "atk-3",
      "boss-1",
      false,
      cardDefs,
      createRNG("guardian-martial-3")
    );
    expect(state.enemies[0]?.currentHp).toBe(56);
    expect(
      state.enemies[0]?.mechanicFlags?.chapter_guardian_binding_martial_active
    ).toBe(0);
  });

  it("opens the chapter when the last binding breaks and forces a Rebind turn", () => {
    const def = enemyDefs.get("chapter_guardian");
    expect(def).toBeDefined();
    if (!def) return;

    let state = makeMinimalCombat({
      player: {
        ...makeMinimalCombat().player,
        energyCurrent: 5,
        energyMax: 5,
      },
      hand: [makeCard("atk-open", "heavy_strike")],
      enemies: [
        {
          instanceId: "boss-1",
          definitionId: "chapter_guardian",
          name: "Chapter Guardian",
          currentHp: 100,
          maxHp: 145,
          block: 20,
          mechanicFlags: {
            chapter_guardian_binding_martial_active: 1,
            chapter_guardian_binding_script_active: 0,
            chapter_guardian_binding_ink_active: 0,
            chapter_guardian_turn_attacks: 2,
          },
          speed: 5,
          buffs: [],
          intentIndex: 0,
        },
      ],
    });

    state = playCard(
      state,
      "atk-open",
      "boss-1",
      false,
      cardDefs,
      createRNG("guardian-open-attack")
    );

    expect(state.enemies[0]?.block).toBe(0);
    expect(state.enemies[0]?.currentHp).toBe(82);
    expect(state.enemies[0]?.mechanicFlags?.chapter_guardian_open_chapter).toBe(
      1
    );

    const announced = state.enemies[0]!.intentIndex;
    expect(def.abilities[announced]?.name).toBe("Rebind Chapter");
    const ended = endPlayerTurn(state);
    expect(ended.enemies[0]?.intentIndex).toBe(announced);
    expect(ended.enemies[0]?.mechanicFlags?.chapter_guardian_open_chapter).toBe(
      0
    );
    expect(
      ended.enemies[0]?.mechanicFlags?.chapter_guardian_rebind_pending
    ).toBe(1);

    const rebound = executeOneEnemyTurn(
      ended,
      ended.enemies[0]!,
      def,
      createRNG("guardian-rebind-turn"),
      enemyDefs
    );

    expect(rebound.player.currentHp).toBe(ended.player.currentHp);
    expect(rebound.enemies[0]?.block).toBe(12);
    expect(rebound.enemies[0]?.intentIndex).not.toBe(announced);
    expect(
      rebound.enemies[0]?.mechanicFlags?.chapter_guardian_binding_martial_active
    ).toBe(1);
    expect(
      rebound.enemies[0]?.mechanicFlags?.chapter_guardian_binding_script_active
    ).toBe(1);
    expect(
      rebound.enemies[0]?.mechanicFlags?.chapter_guardian_binding_ink_active
    ).toBe(1);
    expect(
      rebound.enemies[0]?.mechanicFlags?.chapter_guardian_rebind_pending
    ).toBe(0);
  });

  it("punishes the first block gain each turn and breaks Script Binding at 12 block", () => {
    let state = makeMinimalCombat({
      player: {
        ...makeMinimalCombat().player,
        energyCurrent: 5,
        energyMax: 5,
      },
      hand: [makeCard("skill-1", "fortify"), makeCard("skill-2", "fortify")],
      enemies: [
        {
          instanceId: "boss-1",
          definitionId: "chapter_guardian",
          name: "Chapter Guardian",
          currentHp: 145,
          maxHp: 145,
          block: 0,
          mechanicFlags: {},
          speed: 5,
          buffs: [],
          intentIndex: 0,
        },
      ],
    });

    state = playCard(
      state,
      "skill-1",
      null,
      false,
      cardDefs,
      createRNG("guardian-script-1")
    );
    expect(state.player.block).toBe(8);
    expect(state.enemies[0]?.block).toBe(6);

    state = playCard(
      state,
      "skill-2",
      null,
      false,
      cardDefs,
      createRNG("guardian-script-2")
    );
    expect(state.player.block).toBe(16);
    expect(state.enemies[0]?.block).toBe(6);
    expect(
      state.enemies[0]?.mechanicFlags?.chapter_guardian_binding_script_active
    ).toBe(0);
  });

  it("adds a single clog on the first ink spend and breaks Ink Binding at 3 ink", () => {
    let state = makeMinimalCombat({
      player: {
        ...makeMinimalCombat().player,
        energyCurrent: 5,
        energyMax: 5,
        inkCurrent: 4,
        inkMax: 10,
      },
      hand: [
        makeCard("ink-1", "heavy_strike"),
        makeCard("ink-2", "heavy_strike"),
      ],
      enemies: [
        {
          instanceId: "boss-1",
          definitionId: "chapter_guardian",
          name: "Chapter Guardian",
          currentHp: 145,
          maxHp: 145,
          block: 0,
          mechanicFlags: {},
          speed: 5,
          buffs: [],
          intentIndex: 0,
        },
      ],
    });

    state = playCard(
      state,
      "ink-1",
      "boss-1",
      true,
      cardDefs,
      createRNG("guardian-ink-1")
    );
    expect(
      state.discardPile.filter(
        (card) => card.definitionId === "haunting_regret"
      )
    ).toHaveLength(1);

    state = playCard(
      state,
      "ink-2",
      "boss-1",
      true,
      cardDefs,
      createRNG("guardian-ink-2")
    );
    expect(
      state.discardPile.filter(
        (card) => card.definitionId === "haunting_regret"
      )
    ).toHaveLength(1);
    expect(
      state.enemies[0]?.mechanicFlags?.chapter_guardian_binding_ink_active
    ).toBe(0);
  });

  it("Binding Curse adds a single haunting_regret to the draw pile", () => {
    const def = enemyDefs.get("chapter_guardian");
    expect(def).toBeDefined();
    if (!def) return;

    const state = makeMinimalCombat({
      enemies: [
        {
          instanceId: "boss-1",
          definitionId: "chapter_guardian",
          name: "Chapter Guardian",
          currentHp: 145,
          maxHp: 145,
          block: 0,
          mechanicFlags: {},
          speed: 5,
          buffs: [],
          intentIndex: 5,
        },
      ],
    });

    const result = executeOneEnemyTurn(
      state,
      state.enemies[0]!,
      def,
      createRNG("chapter-binding-curse"),
      enemyDefs
    );

    expect(result.hand).toHaveLength(0);
    expect(
      result.drawPile.filter((card) => card.definitionId === "haunting_regret")
    ).toHaveLength(1);
    expect(
      result.discardPile.filter(
        (card) => card.definitionId === "hexed_parchment"
      )
    ).toHaveLength(0);
  });

  const guardianFight = (
    turnNumber: number,
    flags: Record<string, number> = {},
    overrides: Partial<CombatState> = {}
  ) =>
    makeMinimalCombat({
      turnNumber,
      enemies: [
        {
          instanceId: "boss-1",
          definitionId: "chapter_guardian",
          name: "Chapter Guardian",
          currentHp: 145,
          maxHp: 145,
          block: 0,
          mechanicFlags: flags,
          speed: 5,
          buffs: [],
          intentIndex: 0,
        },
      ],
      ...overrides,
    });

  it("hits harder for each binding left intact", () => {
    const bonus = (flags?: Record<string, number>) => {
      const state = guardianFight(1, flags);
      return getEnemyHitModifier(state, state.enemies[0]!);
    };
    expect(bonus()).toBe(6);
    expect(bonus({ chapter_guardian_binding_ink_active: 0 })).toBe(4);
    expect(
      bonus({
        chapter_guardian_binding_ink_active: 0,
        chapter_guardian_binding_martial_active: 0,
        chapter_guardian_binding_script_active: 0,
      })
    ).toBe(0);

    const state = makeMinimalCombat();
    expect(getEnemyHitModifier(state, state.enemies[0]!)).toBe(0);
  });

  it("announces at the start of every third turn that he restores a broken binding", () => {
    const def = enemyDefs.get("chapter_guardian")!;
    const broken = { chapter_guardian_binding_ink_active: 0 };
    const announced = (turnNumber: number, flags?: Record<string, number>) => {
      const state = resetChapterGuardianTurnState(
        guardianFight(turnNumber, flags)
      );
      return def.abilities[state.enemies[0]!.intentIndex]!.name;
    };
    expect(announced(2, broken)).not.toBe("Rebind Chapter");
    expect(announced(3, broken)).toBe("Rebind Chapter");
    expect(announced(4, broken)).not.toBe("Rebind Chapter");
    expect(announced(6, broken)).toBe("Rebind Chapter");
    // Nothing to restore: he keeps the attack he had announced.
    expect(announced(3)).not.toBe("Rebind Chapter");
  });

  it("gives up his attack when a binding breaks on his rebind turn", () => {
    const def = enemyDefs.get("chapter_guardian")!;
    const state = playCard(
      guardianFight(
        3,
        { chapter_guardian_turn_attacks: 2 },
        { hand: [makeCard("atk", "heavy_strike")] }
      ),
      "atk",
      "boss-1",
      false,
      cardDefs,
      createRNG("guardian-third-turn")
    );
    expect(def.abilities[state.enemies[0]!.intentIndex]!.name).toBe(
      "Rebind Chapter"
    );
    const ended = endPlayerTurn(state);
    const rebound = executeOneEnemyTurn(
      ended,
      ended.enemies[0]!,
      def,
      createRNG("guardian-third-turn-rebind"),
      enemyDefs
    );
    expect(rebound.player.currentHp).toBe(ended.player.currentHp);
    expect(rebound.enemies[0]!.mechanicFlags).toMatchObject({
      chapter_guardian_binding_martial_active: 1,
      chapter_guardian_rebind_pending: 0,
    });
  });

  it("can still be opened on his rebind turn", () => {
    const state = playCard(
      guardianFight(
        3,
        {
          chapter_guardian_binding_ink_active: 0,
          chapter_guardian_binding_script_active: 0,
          chapter_guardian_rebind_pending: 1,
          chapter_guardian_turn_attacks: 2,
        },
        { hand: [makeCard("atk", "heavy_strike")] }
      ),
      "atk",
      "boss-1",
      false,
      cardDefs,
      createRNG("guardian-open-third-turn")
    );
    expect(state.enemies[0]!.mechanicFlags).toMatchObject({
      chapter_guardian_open_chapter: 1,
      chapter_guardian_rebind_pending: 0,
    });
  });
});
