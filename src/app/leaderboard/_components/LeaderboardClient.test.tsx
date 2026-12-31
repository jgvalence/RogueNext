import { render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { i18n } from "@/lib/i18n";
import { LeaderboardClient } from "./LeaderboardClient";

vi.mock("next/navigation", () => ({
  usePathname: () => "/leaderboard",
  useRouter: () => ({ replace: vi.fn(), refresh: vi.fn() }),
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

  it("says where the former times are when 8-room floors have none", () => {
    renderEmpty("victory_time", 8);
    expect(
      screen.getByText(
        "Aucun temps de victoire pour ce choix. Les anciens records se trouvent sous « 16 salles (ancien format) »."
      )
    ).toBeInTheDocument();
  });

  it("does not repeat it on the former format, nor on the progression list", () => {
    renderEmpty("victory_time", 16);
    expect(
      screen.getByText("Aucun temps de victoire pour ce choix.")
    ).toBeInTheDocument();

    renderEmpty("progression", 8);
    expect(
      screen.getByText(
        "Aucune statistique d'expédition disponible pour le moment."
      )
    ).toBeInTheDocument();
  });
});

describe("LeaderboardClient, Infinite mode", () => {
  it("tells the difficulty of a floor, when it is known", async () => {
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
      totalRuns: 3,
      wonRuns: 1,
      winRate: 0.3,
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
              bestInfiniteFloor: 5,
              infiniteDifficulty: 4,
            },
            {
              ...entry,
              userId: "b",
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
    vi.unstubAllGlobals();
  });
});
