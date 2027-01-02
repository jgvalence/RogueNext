import { fireEvent, render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { i18n } from "@/lib/i18n";
import { LeaderboardClient } from "./LeaderboardClient";

const replace = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({
  usePathname: () => "/leaderboard",
  useRouter: () => ({ replace, refresh: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

function renderEmpty(
  sortMode: "progression" | "victory_time",
  floorLength: 8 | 16
) {
  render(
    <I18nextProvider i18n={i18n}>
      <LeaderboardClient
        entries={[]}
        currentUserId={null}
        loadError={null}
        entryLimit={50}
        sortMode={sortMode}
        timeDifficulty={null}
        floorLength={floorLength}
      />
    </I18nextProvider>
  );
}

describe("LeaderboardClient without any entry", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("fr");
  });

  const hint =
    "Les victoires d’avant le 27 décembre 2026 se trouvent sous « Ancien classement ».";

  it("says where the former results are when the current ranking is empty", () => {
    renderEmpty("victory_time", 8);
    expect(
      screen.getByText(`Aucun temps de victoire pour ce choix. ${hint}`)
    ).toBeInTheDocument();
    renderEmpty("progression", 8);
    expect(
      screen.getByText(`Aucune victoire pour le moment. ${hint}`)
    ).toBeInTheDocument();
  });

  it("does not repeat it on the former ranking", () => {
    renderEmpty("victory_time", 16);
    expect(
      screen.getByText("Aucun temps de victoire pour ce choix.")
    ).toBeInTheDocument();
    renderEmpty("progression", 16);
    expect(
      screen.getByText("Aucune victoire pour le moment.")
    ).toBeInTheDocument();
  });

  it("opens the former ranking without leaving the chosen order", () => {
    renderEmpty("progression", 8);
    fireEvent.click(screen.getByRole("tab", { name: "Ancien classement" }));
    expect(replace).toHaveBeenLastCalledWith("/leaderboard?rooms=16", {
      scroll: false,
    });
  });
});

describe("LeaderboardClient, entries", () => {
  it("tells the difficulty of a floor and of the best wins", async () => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
    }));
    await i18n.changeLanguage("fr");
    const entry = {
      rank: 1,
      playerName: null,
      playerTag: "ABC",
      censorDifficulty: null,
      highestDifficulty: 4,
      bestTimeAtHighestDifficultyMs: null,
      bestTimesByDifficulty: [],
    };
    render(
      <I18nextProvider i18n={i18n}>
        <LeaderboardClient
          entries={[
            {
              ...entry,
              userId: "a",
              wonRuns: 51,
              winsAtHighestDifficulty: 1,
              bestInfiniteFloor: 5,
              infiniteDifficulty: 4,
            },
            {
              ...entry,
              userId: "b",
              wonRuns: 7,
              winsAtHighestDifficulty: 7,
              bestInfiniteFloor: 6,
              infiniteDifficulty: null,
            },
          ]}
          currentUserId={null}
          loadError={null}
          entryLimit={50}
          sortMode="progression"
          timeDifficulty={null}
          floorLength={8}
        />
      </I18nextProvider>
    );
    expect(screen.getAllByText("D4 · étage 5").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Étage 6").length).toBeGreaterThan(0);
    expect(screen.getAllByText("51 (dont 1 en D4)").length).toBeGreaterThan(0);
    expect(screen.getAllByText("7").length).toBeGreaterThan(0);
    vi.unstubAllGlobals();
  });
});
