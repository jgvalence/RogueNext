import { cleanup, fireEvent, render, screen } from "@testing-library/react";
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
        realm="GREEK"
        floor={2}
        currentRoom={5}
        totalRooms={16}
        gold={40}
        deckSize={14}
        relicCount={3}
        difficultyLevel={2}
        durationMs={1_680_000}
        fightsWon={17}
        currentHp={31}
        maxHp={68}
        earnedResourcesSummary={[]}
        earnedResourceMultiplier={1}
        newlyUnlockedCards={[]}
        newlyUnlockedRelics={[]}
        onBackToLibrary={vi.fn()}
        onNewRun={vi.fn()}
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
    { kind: "LOW_ENTRY_HP" as const, percent: 25, foughtElite: true },
    { kind: "UNUSED_ITEMS" as const, count: 2 },
  ],
};

describe("run outcome screen", () => {
  it("shows the last realm of a victory, and of a victory only", async () => {
    const scene = () =>
      document.querySelector("img[data-victory-scene]")?.getAttribute("src");
    await show("fr", { status: "VICTORY", realm: "EGYPTIAN" });
    expect(scene()).toBe("/images/scenes/egyptian-v2.webp");
    expect(
      screen.getByText("Dernier royaume traversé : Les Sables éternels")
    ).toBeInTheDocument();
    cleanup();
    await show("fr", { status: "DEFEAT", realm: "EGYPTIAN" });
    expect(scene()).toBeUndefined();
  });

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
        storyOutlook: {
          affordable: histoireDefinitions.slice(0, count),
          next: null,
        },
      });
      expect(screen.getByText(text)).toBeInTheDocument();
    }
  );

  it("always names a goal, near or within reach by exchange", async () => {
    const story = histoireDefinitions[0]!;
    const next = { story, missing: { resource: "PAGES", amount: 7 } };
    await show("fr", { storyOutlook: { affordable: [], next } });
    expect(
      screen.getByText(
        "Prochaine histoire : encore 7 Pages pour « Encyclopédie du Savoir »."
      )
    ).toBeInTheDocument();
    cleanup();
    await show("fr", {
      storyOutlook: { affordable: [], next: { story, missing: null } },
    });
    expect(
      screen.getByText(/en échangeant des ressources/)
    ).toBeInTheDocument();
  });

  it("recalls how to beat the boss that won", async () => {
    await show("fr", {
      defeatCause: { ...cause, enemyIds: ["hydra_aspect"], hints: [] },
    });
    const reminder = document.querySelector("[data-boss-reminder]");
    expect(reminder).toHaveTextContent(/^Pour battre Aspect de l'Hydre :/);
    expect(reminder).toHaveTextContent(/cautériser/);
    cleanup();
    await show("fr", { defeatCause: cause });
    expect(document.querySelector("[data-boss-reminder]")).toBeNull();
  });

  it("blames an elite only when one was fought", async () => {
    await show("fr", { defeatCause: cause });
    expect(screen.getByText(/route sans élite/)).toBeInTheDocument();
    expect(screen.getByText("PV avant le combat")).toBeInTheDocument();
    cleanup();
    await show("fr", {
      defeatCause: {
        ...cause,
        hints: [{ kind: "LOW_ENTRY_HP", percent: 25, foughtElite: false }],
      },
    });
    expect(screen.queryByText(/route sans élite/)).toBeNull();
    expect(screen.getByText(/soin chez le marchand/)).toBeInTheDocument();
  });

  it("sums the run up and offers another one", async () => {
    const onNewRun = vi.fn();
    await show("fr", { status: "VICTORY", onNewRun });
    for (const text of ["00:28:00", "17", "31/68"]) {
      expect(screen.getByText(text)).toBeInTheDocument();
    }
    fireEvent.click(screen.getByRole("link", { name: "Nouvelle expédition" }));
    expect(onNewRun).toHaveBeenCalledOnce();
  });

  it("keeps the way out in sight, without hiding an open door", async () => {
    const scrollIntoView = vi.fn();
    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
      configurable: true,
      value: scrollIntoView,
    });
    const bar = () => document.querySelector("[data-outcome-actions]")!;
    await show("fr", { status: "VICTORY" });
    expect(bar().className).toContain("sticky");
    expect(screen.queryByRole("button", { name: "Voir la porte" })).toBeNull();
    cleanup();
    await show("fr", {
      status: "VICTORY",
      door: "la porte",
      hasDoorNews: true,
    });
    fireEvent.click(screen.getByRole("button", { name: "Voir la porte" }));
    expect(scrollIntoView.mock.contexts[0]).toHaveTextContent("la porte");
  });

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
