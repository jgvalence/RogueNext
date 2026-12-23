import { render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { describe, expect, it, vi } from "vitest";
import { buildCardDefsMap } from "@/game/data";
import { histoireDefinitions } from "@/game/data/histoires";
import { i18n } from "@/lib/i18n";
import { RunOutcomeScreen } from "./RunOutcomeScreen";

async function show(
  locale: "fr" | "en",
  props: Partial<Parameters<typeof RunOutcomeScreen>[0]>
) {
  await i18n.changeLanguage(locale);
  render(
    <I18nextProvider i18n={i18n}>
      <RunOutcomeScreen
        status="DEFEAT"
        floor={2}
        currentRoom={5}
        totalRooms={16}
        gold={40}
        deckSize={14}
        relicCount={3}
        difficultyLevel={2}
        earnedResourcesSummary={[]}
        earnedResourceMultiplier={1}
        newlyUnlockedCards={[]}
        newlyUnlockedRelics={[]}
        onBackToLibrary={vi.fn()}
        {...props}
      />
    </I18nextProvider>
  );
}

const cause = {
  enemyIds: ["ink_slime"],
  turn: 3,
  entryHp: 20,
  maxHp: 80,
  hints: [
    { kind: "LOW_ENTRY_HP" as const, percent: 25 },
    { kind: "UNUSED_ITEMS" as const, count: 2 },
  ],
};

describe("run outcome screen", () => {
  it("says what ended the run and what was left unused", async () => {
    await show("fr", { defeatCause: cause });
    expect(
      screen.getByText(/Combat perdu au tour 3 face à : .+\. Vous aviez 20\/80/)
    ).toBeInTheDocument();
    expect(screen.getByText(/Avec 25 % de vos PV/)).toBeInTheDocument();
    expect(screen.getByText(/2 objets à utiliser/)).toBeInTheDocument();
  });

  it.each([
    ["fr", 1, /de quoi débloquer « .+ »\.$/],
    ["fr", 2, /» ou 1 autre histoire\.$/],
    ["fr", 4, /l’une des 3 autres histoires/],
    ["en", 4, /one of 3 other stories/],
  ] as const)(
    "points to the Library in %s (%i)",
    async (locale, count, text) => {
      await show(locale, {
        affordableStories: histoireDefinitions.slice(0, count),
      });
      expect(screen.getByText(text)).toBeInTheDocument();
    }
  );

  it("adds nothing when there is nothing to say", async () => {
    await show("fr", { defeatCause: null });
    expect(screen.queryByText(/Combat perdu/)).toBeNull();
    expect(screen.queryByText(/de quoi débloquer/)).toBeNull();
  });

  it("says what an unlocked card does", async () => {
    await show("fr", {
      newlyUnlockedCards: [buildCardDefsMap().get("strike")!],
    });
    expect(screen.getByText(/^Inflige \d+ dégâts/)).toBeInTheDocument();
  });
});
