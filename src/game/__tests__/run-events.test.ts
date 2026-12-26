import { describe, expect, it } from "vitest";
import {
  applyEventChoice,
  EVENTS,
  getRoomEvent,
  isEventChoiceAvailable,
  type GameEvent,
} from "@/game/engine/run-events";
import { makeTestRunState } from "@/test/factories/game-state";
import { RunStateSchema } from "../schemas/run-state";
import { removeCardFromRunDeck } from "../engine/run";
import { SCRIBE_SCENE_IDS } from "../engine/scribe-memory";
import { deriveInitialPhase } from "@/app/game/_services/run-phase";
import { fr } from "@/lib/i18n/messages/fr";
import { en } from "@/lib/i18n/messages/en";

describe("event max HP rewards", () => {
  const initial = makeTestRunState({
    playerMaxHp: 80,
    playerCurrentHp: 60,
    gold: 100,
  });

  it("matches the advertised gain and HP cost in both languages", () => {
    let checked = 0;
    for (const event of EVENTS) {
      const french = fr.events[event.id as keyof typeof fr.events];
      const english = en.events[event.id as keyof typeof en.events];
      for (const [index, choice] of event.choices.entries()) {
        const frText = french?.choices[index]?.description ?? "";
        const enText = english?.choices[index]?.description ?? "";
        if (!frText.includes("PV max") && !enText.includes("max HP")) continue;
        const result = applyEventChoice(initial, event, index);
        const gain = result.playerMaxHp - initial.playerMaxHp;
        const cost = initial.playerCurrentHp - result.playerCurrentHp;
        expect(gain, choice.label).toBeGreaterThan(0);
        expect(frText, choice.label).toContain(`${gain} PV max`);
        expect(enText, choice.label).toContain(`${gain} max HP`);
        if (cost > 0) {
          expect(frText.toLowerCase(), choice.label).toContain(
            `perdez ${cost} pv`
          );
          expect(enText.toLowerCase(), choice.label).toContain(
            `lose ${cost} hp`
          );
        } else {
          expect(-cost, choice.label).toBe(gain);
        }
        checked++;
      }
    }
    expect(checked).toBe(39);
  });

  it("trades immediate health for a larger maximum without killing the player", () => {
    const event = EVENTS.find((e) => e.id === "ancient_sarcophagus")!;
    expect(applyEventChoice(initial, event, 0)).toMatchObject({
      playerMaxHp: 88,
      playerCurrentHp: 68,
    });
    expect(applyEventChoice(initial, event, 1)).toMatchObject({
      playerMaxHp: 98,
      playerCurrentHp: 45,
    });
    const wounded = { ...initial, playerCurrentHp: 6 };
    expect(applyEventChoice(wounded, event, 1).playerCurrentHp).toBe(1);
  });

  it("keeps the gold and curse costs of larger rewards", () => {
    const oracle = EVENTS.find((e) => e.id === "oracle_of_delphi")!;
    expect(applyEventChoice(initial, oracle, 1)).toMatchObject({
      gold: 70,
      playerMaxHp: 98,
      playerCurrentHp: 78,
    });
    const gate = EVENTS.find((e) => e.id === "dreaming_gate")!;
    const cursed = applyEventChoice(initial, gate, 0);
    expect(cursed.playerMaxHp).toBe(100);
    expect(
      cursed.deck.slice(initial.deck.length).map((card) => card.definitionId)
    ).toEqual(["hexed_parchment", "hexed_parchment"]);
  });
});

describe("event of the current room", () => {
  // The Scribe has been met: the next events are drawn at random.
  const state = makeTestRunState({
    floor: 2,
    currentRoom: 4,
    seenEventIds: [SCRIBE_SCENE_IDS[0]],
  });
  const drawn = getRoomEvent(state).id;

  it("keeps the event recorded when the room was entered", () => {
    expect(drawn).not.toBe("arcane_library");
    const entered = {
      ...state,
      pendingEvent: { floor: 2, room: 4, eventId: "arcane_library" },
    };
    expect(getRoomEvent(entered).id).toBe("arcane_library");
  });

  it("ignores the event of another room and one that no longer exists", () => {
    for (const pendingEvent of [
      { floor: 1, room: 4, eventId: "arcane_library" },
      { floor: 2, room: 3, eventId: "arcane_library" },
      { floor: 2, room: 4, eventId: "removed_event" },
    ])
      expect(getRoomEvent({ ...state, pendingEvent }).id).toBe(drawn);
  });

  it("still draws different events from one room to the next", () => {
    const ids = Array.from(
      { length: 12 },
      (_, currentRoom) => getRoomEvent({ ...state, currentRoom }).id
    );
    expect(new Set(ids).size).toBeGreaterThan(4);
  });

  it("always finds the sealed reliquary in its room of the first floor", () => {
    expect(getRoomEvent({ ...state, floor: 1, currentRoom: 2 }).id).toBe(
      "sealed_reliquary"
    );
  });
});

describe("run events", () => {
  it("resumes an event purge after its cost without applying the event twice", () => {
    const initial = makeTestRunState({ currentRoom: 4, playerCurrentHp: 60 });
    const event: GameEvent = {
      id: "purge",
      title: "purge",
      description: "purge",
      choices: [
        {
          label: "purge",
          description: "purge",
          requiresPurge: true,
          apply: (s) => ({ ...s, playerCurrentHp: s.playerCurrentHp - 10 }),
        },
      ],
    };
    const paid = applyEventChoice(initial, event, 0);
    const restored = RunStateSchema.parse(JSON.parse(JSON.stringify(paid)));
    expect(restored.pendingEventPurge).toBe(true);
    expect(deriveInitialPhase(restored)).toBe("SPECIAL");
    expect(applyEventChoice(restored, event, 0)).toBe(restored);
    const finished = removeCardFromRunDeck(
      restored,
      restored.deck[0]!.instanceId
    );
    expect(finished.pendingEventPurge).toBe(false);
    expect(finished.deck.length).toBe(initial.deck.length - 1);
    expect(finished.playerCurrentHp).toBe(50);
  });
  it("keeps the last deck card when an event requires a purge", () => {
    const run = makeTestRunState({
      deck: [{ instanceId: "last", definitionId: "strike", upgraded: false }],
    });
    expect(
      isEventChoiceAvailable(run, {
        label: "purge",
        description: "purge",
        requiresPurge: true,
        apply: (s) => s,
      })
    ).toBe(false);
  });
  const paidEvent: GameEvent = {
    id: "paid-event",
    title: "paid-event.title",
    description: "paid-event.description",
    once: true,
    choices: [
      {
        label: "paid-event.choices.0.label",
        description: "paid-event.choices.0.description",
        goldCost: 30,
        apply: (state) => ({
          ...state,
          gold: state.gold - 30,
          playerMaxHp: state.playerMaxHp + 20,
          playerCurrentHp: state.playerCurrentHp + 20,
          currentRoom: state.currentRoom + 1,
        }),
      },
    ],
  };

  it("blocks unaffordable paid choices before they consume the room", () => {
    const run = makeTestRunState({
      gold: 20,
      currentRoom: 4,
      playerMaxHp: 70,
      playerCurrentHp: 55,
      seenEventIds: [],
    });

    expect(isEventChoiceAvailable(run, paidEvent.choices[0]!)).toBe(false);

    const result = applyEventChoice(run, paidEvent, 0);

    expect(result).toBe(run);
    expect(result.currentRoom).toBe(4);
    expect(result.gold).toBe(20);
    expect(result.playerMaxHp).toBe(70);
    expect(result.playerCurrentHp).toBe(55);
    expect(result.seenEventIds).toEqual([]);
  });

  it("applies paid choices normally when the player can afford them", () => {
    const run = makeTestRunState({
      gold: 50,
      currentRoom: 4,
      playerMaxHp: 70,
      playerCurrentHp: 55,
      seenEventIds: [],
    });

    expect(isEventChoiceAvailable(run, paidEvent.choices[0]!)).toBe(true);

    const result = applyEventChoice(run, paidEvent, 0);

    expect(result).not.toBe(run);
    expect(result.currentRoom).toBe(5);
    expect(result.gold).toBe(20);
    expect(result.playerMaxHp).toBe(90);
    expect(result.playerCurrentHp).toBe(75);
    expect(result.seenEventIds).toEqual(["paid-event"]);
    expect(applyEventChoice(result, paidEvent, 0)).toBe(result);
  });
});
