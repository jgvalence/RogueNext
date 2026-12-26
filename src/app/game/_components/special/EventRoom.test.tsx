import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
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

function renderRoom(runState: RunState, load: string) {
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
}

function openRoom(runState: RunState, load: string): string {
  renderRoom(runState, load);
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

  it("offers three relics in the vault, the same ones after a reload", () => {
    const runState = makeTestRunState({
      floor: 2,
      currentRoom: 4,
      gold: 200,
      pendingEvent: { floor: 2, room: 4, eventId: "forbidden_vault" },
    });
    const offers = ["first", "second"].map((load) => {
      renderRoom(runState, load);
      fireEvent.click(
        screen
          .getByText("events.forbidden_vault.choices.0.label")
          .closest("button")!
      );
      const relics = within(screen.getByRole("dialog"))
        .getAllByRole("button")
        .filter((button) => /gameCard\.rarity/.test(button.textContent ?? ""))
        .map((button) => button.textContent);
      cleanup();
      return relics;
    });
    expect(offers[0]).toHaveLength(3);
    expect(offers[1]).toEqual(offers[0]);
  });
});
