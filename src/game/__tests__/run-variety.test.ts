// @vitest-environment node
import { describe, expect, it } from "vitest";
import { makeTestCombat, makeTestRunState } from "@/test/factories/game-state";
import { GAME_CONSTANTS } from "../constants";
import { allCardDefinitions, buildCardDefsMap } from "../data";
import {
  buildUpgradedCardDefinition,
  getCardUpgrade,
} from "../engine/card-upgrades";
import { playCard } from "../engine/cards";
import { canRelicStillServe } from "../engine/relics";
import { generateCombatRewards } from "../engine/rewards";
import { createRNG } from "../engine/rng";
import { generateFloorMap } from "../engine/run";
import {
  applyEventChoice,
  EVENTS,
  getRoomEvent,
  isEventChoiceAvailable,
  pickVaultRelics,
} from "../engine/run-events";
import { SCRIBE_SCENE_IDS } from "../engine/scribe-memory";
import type { RoomNode } from "../schemas/run-state";

const cards = buildCardDefsMap();
const getCard = (id: string) => cards.get(id)!;

/** Every route of a floor, from the first room to the boss. */
function getRoutes(map: RoomNode[][]): RoomNode[][] {
  const byId = new Map(map.flat().map((node) => [node.nodeId, node]));
  const walk = (route: RoomNode[]): RoomNode[][] => {
    const next = route.at(-1)!.nextNodeIds ?? [];
    return next.length === 0
      ? [route]
      : next.flatMap((id) => walk([...route, byId.get(id)!]));
  };
  return map[0]!.flatMap((start) => walk([start]));
}

describe("the fights of a floor", () => {
  const routes = GAME_CONSTANTS.AVAILABLE_BIOMES.flatMap((biome) =>
    [1, 3].flatMap((floor) =>
      Array.from({ length: 6 }, (_, seed) =>
        getRoutes(
          generateFloorMap(floor, createRNG(`variety-${seed}`), biome, null, 1)
        )
      ).flat()
    )
  );

  it("never brings the same group twice in a row, even after a stop", () => {
    for (const route of routes) {
      const groups = route
        .slice(0, -1)
        .filter(({ type, isElite }) => type === "COMBAT" && !isElite)
        .map(({ enemyIds }) => [...enemyIds!].sort().join("+"));
      const repeats = groups.filter((group, i) => group === groups[i - 1]);
      expect(repeats).toEqual([]);
    }
  });

  it("keeps the guardian of the antechamber for the end", () => {
    let elites = 0;
    for (const route of routes) {
      const guardian = route.find(({ type }) => type === "PRE_BOSS")!;
      for (const room of route) {
        if (room.type !== "COMBAT" || !room.isElite) continue;
        elites += 1;
        expect(room.enemyIds![0]).not.toBe(guardian.enemyIds![0]);
      }
    }
    expect(elites).toBeGreaterThan(0);
  });
});

describe("events", () => {
  const start = makeTestRunState({
    floor: 2,
    currentRoom: 4,
    seenEventIds: [SCRIBE_SCENE_IDS[0]],
    playerCurrentHp: 60,
    playerMaxHp: 80,
    gold: 500,
  });

  it("do not come back while others are left", () => {
    let run = start;
    const met: string[] = [];
    for (let room = 0; room < 8; room += 1) {
      const entered = { ...run, currentRoom: room, pendingEvent: undefined };
      const event = getRoomEvent(entered);
      met.push(event.id);
      const choice = event.choices.findIndex((option) =>
        isEventChoiceAvailable(entered, option)
      );
      run = {
        ...applyEventChoice(
          entered,
          event,
          choice,
          pickVaultRelics(entered)[0]?.id
        ),
        pendingEventPurge: undefined,
        playerCurrentHp: 60,
        gold: 500,
      };
      expect(run.seenEventIds.filter((id) => id === event.id)).toHaveLength(1);
    }
    expect(new Set(met).size).toBe(met.length);
  });

  it("come back rather than leaving a room empty", () => {
    const everything = EVENTS.map(({ id }) => id);
    expect(getRoomEvent({ ...start, seenEventIds: everything })).toBeDefined();
  });

  it("do not offer to drink from the fountain at full HP", () => {
    const { condition } = EVENTS.find(({ id }) => id === "ink_fountain")!;
    expect(condition!(start)).toBe(true);
    expect(condition!({ ...start, playerCurrentHp: 80 })).toBe(false);
  });
});

describe("Omen's Compass", () => {
  const isOffered = (floor: number, isBoss: boolean, isInfinite = false) =>
    generateCombatRewards(
      floor,
      isBoss ? 7 : 3,
      isBoss,
      !isBoss,
      1,
      allCardDefinitions,
      createRNG("compass"),
      "GREEK",
      [],
      undefined,
      [],
      0,
      0,
      undefined,
      0,
      0,
      0,
      ["omens_compass"],
      1,
      isInfinite,
      "scribe",
      [],
      60,
      60,
      0,
      [],
      { holdsRelic: true }
    ).relicChoices.some(({ id }) => id === "omens_compass");

  it("is offered only while a boss still has a reward to give", () => {
    expect(isOffered(1, true)).toBe(true);
    expect(isOffered(2, false)).toBe(true);
    expect(isOffered(2, true)).toBe(false);
    expect(isOffered(3, false)).toBe(false);
    expect(isOffered(3, true, true)).toBe(true);
  });

  it("does not close the way to the other relics", () => {
    expect(canRelicStillServe("phoenix_ash", { floor: 3 })).toBe(true);
    expect(canRelicStillServe("omens_compass", { floor: 4 })).toBe(true);
  });
});

describe("cards that stood out", () => {
  const hit = (inkCurrent: number, upgraded: boolean) => {
    const base = makeTestCombat();
    const enemy = base.enemies[0]!;
    const state = {
      ...base,
      player: { ...base.player, energyCurrent: 3, inkCurrent, strength: 0 },
      enemies: [
        {
          ...enemy,
          currentHp: 200,
          maxHp: 200,
          block: 0,
          buffs: [{ type: "WEAK" as const, stacks: 2, duration: 2 }],
        },
      ],
      hand: [{ instanceId: "claw", definitionId: "bear_claw", upgraded }],
    };
    const next = playCard(
      state,
      "claw",
      enemy.instanceId,
      inkCurrent > 0,
      cards,
      createRNG("claw")
    );
    return 200 - next.enemies[0]!.currentHp;
  };

  it("count the bonus of Bear Claw against a Weak enemy only once", () => {
    expect(hit(0, false)).toBe(16);
    expect(hit(2, false)).toBe(22);
    expect(hit(2, true)).toBe(29);
    const inked = buildUpgradedCardDefinition(getCard("bear_claw"), "A")
      .inkedVariant!.effects;
    expect(
      inked.filter(({ type }) => type === "DAMAGE_IF_TARGET_HAS_DEBUFF")
    ).toHaveLength(1);
  });

  it("make both upgrades of an Energy card worth taking", () => {
    for (const id of [
      "blood_offering",
      "soif_de_puissance",
      "adrenaline_pure",
    ]) {
      const gain = (branch: "A" | "B") =>
        getCardUpgrade(getCard(id), branch)
          .effects.filter(({ type }) =>
            ["GAIN_ENERGY", "EXACT_INK_REWARD"].includes(type)
          )
          .reduce((sum, { value }) => sum + value, 0);
      expect(gain("B"), id).toBeGreaterThan(gain("A"));
    }
    // Where upgrade A gives no more Energy, the bonus stays at 1.
    const scripture = getCardUpgrade(getCard("olympian_scripture"), "B");
    expect(scripture.effects.at(-1)).toMatchObject({
      type: "EXACT_INK_REWARD",
      value: 1,
    });
  });
});
