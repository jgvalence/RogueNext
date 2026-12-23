import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { buildAllyDefsMap, buildCardDefsMap } from "@/game/data";
import { recordCharacterDifficultyVictory } from "@/game/engine/difficulty";
import type { RunState } from "@/game/schemas/run-state";
import { makeTestRunState } from "@/test/factories/game-state";
import { RunSetupScreen } from "./RunSetupScreen";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, options?: { defaultValue?: string }) =>
      options?.defaultValue || key,
  }),
}));

const offered = ["quiet_pockets", "tempered_flesh"];

function renderSetup(overrides: Partial<RunState>) {
  const runState = makeTestRunState({
    pendingDifficultyLevels: [0],
    selectedDifficultyLevel: 0,
    pendingRunConditionChoices: offered,
    ...overrides,
  });
  render(
    <RunSetupScreen
      runState={runState}
      cardDefs={buildCardDefsMap()}
      allyDefs={buildAllyDefsMap()}
      onContinue={vi.fn()}
    />
  );
}

function modifierSection(): HTMLElement | null {
  const heading = screen.queryByText("runSetup.sections.runCondition");
  return heading?.closest("section") ?? null;
}

function modifierCardNames(): string[] {
  const section = modifierSection();
  if (!section) return [];
  return within(section)
    .getAllByRole("button")
    .map((button) => button.querySelector("p")?.textContent ?? "");
}

describe("RunSetupScreen difficulty gains", () => {
  it("shows the first-win bonus only where this hero has not won yet", () => {
    renderSetup({
      characterId: "scribe",
      pendingDifficultyLevels: [0, 1, 2],
      difficultyMaxByCharacter: { scribe: 2 },
      startMerchantResourcePool: recordCharacterDifficultyVictory(
        recordCharacterDifficultyVictory({}, "scribe", 0),
        "scribe",
        1
      ),
      firstRunScript: null,
    });
    expect(screen.getAllByText("runSetup.difficultyResources")).toHaveLength(3);
    expect(screen.getAllByText("runSetup.difficultyFirstWin")).toHaveLength(1);
  });
});

describe("RunSetupScreen modifiers", () => {
  it("offers no modifier during the first run", () => {
    renderSetup({ firstRunScript: { enabled: true, step: "FIRST_COMBAT" } });
    expect(modifierSection()).toBeNull();
  });

  it("keeps the modifier order when one is picked", () => {
    renderSetup({ firstRunScript: null });
    fireEvent.click(screen.getByText("runSetup.modeNormal"));

    const before = modifierCardNames();
    expect(before).toHaveLength(1 + offered.length);

    const section = modifierSection()!;
    const lastCard = within(section).getAllByRole("button").at(-1)!;
    fireEvent.click(lastCard);

    expect(within(lastCard).getByText("runSetup.selected")).toBeInTheDocument();
    expect(modifierCardNames()).toEqual(before);
  });
});
