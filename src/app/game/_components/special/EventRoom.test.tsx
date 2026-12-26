import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { buildCardDefsMap } from "@/game/data";
import { createRNG } from "@/game/engine/rng";
import { SCRIBE_SCENE_IDS } from "@/game/engine/scribe-memory";
import type { RunState } from "@/game/schemas/run-state";
import { makeTestRunState } from "@/test/factories/game-state";
import { EventRoom } from "./SpecialRoomView";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

afterEach(cleanup);

function openRoom(runState: RunState, load: string): string {
  render(
    <EventRoom
      rng={createRNG(load)}
      difficultyLevel={0}
      forcedEvent={null}
      runState={runState}
      gold={runState.gold}
      playerCurrentHp={runState.playerCurrentHp}
      playerMaxHp={runState.playerMaxHp}
      deck={runState.deck}
      cardDefs={buildCardDefsMap()}
      onEventChoice={vi.fn()}
      onPickCardReward={vi.fn()}
      onPurgeCard={vi.fn()}
      onEventContinue={vi.fn()}
    />
  );
  const title = screen.getByRole("heading", { level: 2 }).textContent ?? "";
  cleanup();
  return title;
}

describe("EventRoom", () => {
  it("shows the event recorded for this room after every reload", () => {
    const runState = makeTestRunState({
      floor: 2,
      currentRoom: 4,
      pendingEvent: { floor: 2, room: 4, eventId: "arcane_library" },
    });
    for (const load of ["first", "second", "third"])
      expect(openRoom(runState, load)).toBe("events.arcane_library.title");
  });

  it("shows one single event for a save made before it was recorded", () => {
    const runState = makeTestRunState({
      floor: 2,
      currentRoom: 4,
      // Once the Scribe has been met, events are drawn at random.
      seenEventIds: [SCRIBE_SCENE_IDS[0]],
    });
    const titles = ["first", "second", "third", "fourth", "fifth"].map((load) =>
      openRoom(runState, load)
    );
    expect(new Set(titles).size).toBe(1);
  });
});
