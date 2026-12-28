import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { buildAllyDefsMap, buildCardDefsMap } from "@/game/data";
import { recordCharacterDifficultyVictory } from "@/game/engine/difficulty";
import { computeMetaBonuses } from "@/game/engine/meta";
import { i18n } from "@/lib/i18n";
import { localizeAllyName } from "@/lib/i18n/entity-text";
import type { RunState } from "@/game/schemas/run-state";
import { makeTestRunState } from "@/test/factories/game-state";
import { RunSetupScreen, type RunSetupDraft } from "./RunSetupScreen";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, options?: { defaultValue?: string }) =>
      options?.defaultValue || key,
  }),
}));

const offered = ["quiet_pockets", "tempered_flesh"];

function renderSetup(overrides: Partial<RunState>) {
  const onContinue = vi.fn<(draft: RunSetupDraft) => void>();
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
      onContinue={onContinue}
    />
  );
  return { onContinue };
}

function launchButton(): HTMLElement {
  return screen.getByText("runSetup.continue").closest("button")!;
}

const levelName = (level: number) => `runDifficulty.levels.${level}.name`;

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

describe("RunSetupScreen default choices", () => {
  it("is ready to launch when a single difficulty is unlocked", () => {
    const { onContinue } = renderSetup({
      selectedDifficultyLevel: null,
      selectedRunConditionId: null,
      firstRunScript: null,
    });
    fireEvent.click(launchButton());
    expect(onContinue).toHaveBeenCalledWith(
      expect.objectContaining({
        difficultyLevel: 0,
        modeConditionId: "vanilla_run",
        normalConditionId: "vanilla_run",
      })
    );
  });

  it("asks for a difficulty when several are unlocked", () => {
    const { onContinue } = renderSetup({
      pendingDifficultyLevels: [0, 1],
      selectedDifficultyLevel: null,
      firstRunScript: null,
    });
    expect(launchButton()).toBeDisabled();
    expect(screen.getByText("runSetup.missingDifficulty")).toBeInTheDocument();

    fireEvent.click(screen.getByText(levelName(1)));
    fireEvent.click(launchButton());
    expect(onContinue).toHaveBeenCalledWith(
      expect.objectContaining({ difficultyLevel: 1 })
    );
  });

  it("drops a level the newly picked hero cannot play", () => {
    const { onContinue } = renderSetup({
      characterId: "scribe",
      pendingDifficultyLevels: [0, 1, 2],
      selectedDifficultyLevel: 2,
      difficultyMaxByCharacter: { scribe: 2, bibliothecaire: 0 },
      firstRunScript: null,
    });
    fireEvent.click(screen.getByText("characters.bibliothecaire.name"));
    fireEvent.click(launchButton());
    expect(onContinue).toHaveBeenCalledWith(
      expect.objectContaining({
        characterId: "bibliothecaire",
        difficultyLevel: 0,
      })
    );
  });

  it("folds the locked levels away until they are asked for", () => {
    renderSetup({ firstRunScript: null });
    expect(screen.queryByText(levelName(5))).toBeNull();
    fireEvent.click(screen.getByText("runSetup.lockedLevels"));
    expect(screen.getByText(levelName(5))).toBeInTheDocument();
  });

  it("says that the story card is still to be chosen", () => {
    renderSetup({
      firstRunScript: null,
      metaBonuses: {
        ...computeMetaBonuses([]),
        startingUncommonCardChoice: true,
      },
    });
    expect(launchButton()).toBeDisabled();
    expect(
      screen.getByText("runSetup.missingStartingCard")
    ).toBeInTheDocument();
  });
});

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

    const before = modifierCardNames();
    expect(before).toHaveLength(1 + offered.length);

    const section = modifierSection()!;
    const lastCard = within(section).getAllByRole("button").at(-1)!;
    fireEvent.click(lastCard);

    expect(within(lastCard).getByText("runSetup.selected")).toBeInTheDocument();
    expect(modifierCardNames()).toEqual(before);
  });
});

describe("RunSetupScreen starting offers", () => {
  it("names an ally in the player's language and says that wounds stay", async () => {
    await i18n.changeLanguage("fr");
    renderSetup({
      seed: "ally-offer",
      allyIds: [],
      metaBonuses: { ...computeMetaBonuses([]), allySlots: 1 },
      startMerchantResourcePool: { PAGES: 90, RUNES: 90, GLYPHES: 90 },
    });
    const rule = screen.getByText("ally.stats. ally.persistence");
    const offer = rule.closest("button") ?? rule.parentElement!;
    const names = [...buildAllyDefsMap().values()];
    expect(
      names.some((ally) =>
        offer.textContent!.includes(localizeAllyName(ally.id, ally.name))
      )
    ).toBe(true);
    expect(offer.textContent).not.toMatch(/SPD|\bHP\b/);
  });
});
