import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { i18n } from "@/lib/i18n";
import { histoireDefinitions } from "@/game/data/histoires";
import type { MetaProgress } from "@/game/schemas/meta";
import { LibraryClient } from "./LibraryClient";

const unlockStoryAction = vi.hoisted(() => vi.fn());
vi.mock("@/server/actions/progression", () => ({
  unlockStoryAction,
  dismissLibraryIntroTutorialAction: vi.fn(),
}));

const CODEX = "Le Codex Infini";
const MANUAL = "Manuel de Révision";

function show(overrides: Partial<MetaProgress> = {}) {
  const progression = {
    totalRuns: 2,
    wonRuns: 2,
    unlockedStoryIds: [
      "encyclopedie_du_savoir",
      "traite_de_lenergie",
      "grimoire_des_index",
    ],
    resources: { PAGES: 30, LAURIERS: 14, __LIBRARY_INTRO_SEEN: 1 },
    ...overrides,
  } as unknown as MetaProgress;
  render(
    <I18nextProvider i18n={i18n}>
      <LibraryClient
        initialProgression={progression}
        histoires={histoireDefinitions}
      />
    </I18nextProvider>
  );
}
// By title: a locked tile also names the stories to restore first.
const tile = (name: string) =>
  screen
    .getByText(name, { selector: ".story-tome-title" })
    .closest<HTMLElement>("button")!;

describe("LibraryClient", () => {
  beforeEach(async () => {
    sessionStorage.clear();
    unlockStoryAction.mockReset();
    await i18n.changeLanguage("fr");
  });

  it("says how much is missing and comes back from a prerequisite", async () => {
    show();
    fireEvent.click(tile(CODEX));
    let sheet = await screen.findByRole("dialog");
    // Without waiting for the animation, which never ends here: until the
    // sheet has the focus, Escape does nothing.
    await waitFor(() =>
      expect(sheet).toContainElement(document.activeElement as HTMLElement)
    );
    expect(
      within(sheet).getByText(/Il vous manque 54 Pages/)
    ).toBeInTheDocument();

    fireEvent.click(
      within(sheet).getByRole("button", { name: new RegExp(MANUAL) })
    );
    sheet = await screen.findByRole("dialog");
    expect(
      within(sheet).getByRole("heading", { name: MANUAL })
    ).toBeInTheDocument();

    fireEvent.click(
      within(sheet).getByRole("button", {
        name: new RegExp(`Retour.*${CODEX}`),
      })
    );
    sheet = await screen.findByRole("dialog");
    expect(
      within(sheet).getByRole("heading", { name: CODEX })
    ).toBeInTheDocument();
  });

  it("puts the focus back on the first story opened", async () => {
    show();
    fireEvent.click(tile(CODEX));
    fireEvent.click(
      within(await screen.findByRole("dialog")).getByRole("button", {
        name: new RegExp(MANUAL),
      })
    );
    fireEvent.click(
      within(await screen.findByRole("dialog")).getByRole("button", {
        name: "Close",
      })
    );
    await waitFor(() => expect(tile(CODEX)).toHaveFocus());
  });

  it("returns to the story after unlocking its prerequisite", async () => {
    const manual = histoireDefinitions.find(
      (h) => h.id === "manuel_de_revision"
    )!;
    unlockStoryAction.mockResolvedValue({
      success: true,
      data: {
        resources: { PAGES: 4, LAURIERS: 14 },
        unlockedStoryIds: [
          "encyclopedie_du_savoir",
          "traite_de_lenergie",
          "grimoire_des_index",
          manual.id,
        ],
      },
    });
    show();
    fireEvent.click(tile(CODEX));
    fireEvent.click(
      within(await screen.findByRole("dialog")).getByRole("button", {
        name: new RegExp(MANUAL),
      })
    );
    fireEvent.click(await screen.findByRole("button", { name: "Débloquer" }));
    expect(
      await screen.findByText(/Il vous manque 80 Pages/)
    ).toBeInTheDocument();
    expect(unlockStoryAction).toHaveBeenCalledTimes(1);
  });

  it("offers to pay with other realms' resources, and says the price", async () => {
    unlockStoryAction.mockResolvedValue({
      success: true,
      data: { resources: {}, unlockedStoryIds: ["encyclopedie_du_savoir"] },
    });
    show({
      unlockedStoryIds: [],
      resources: { PAGES: 7, LAURIERS: 14, __LIBRARY_INTRO_SEEN: 1 },
    });
    fireEvent.click(tile("Encyclopédie du Savoir"));
    const sheet = await screen.findByRole("dialog");
    const button = within(sheet).getByRole("button", { name: /échang/i });
    expect(sheet).toHaveTextContent(/8 Lauriers/);
    fireEvent.click(button);
    await waitFor(() =>
      expect(unlockStoryAction).toHaveBeenCalledWith({
        storyId: "encyclopedie_du_savoir",
        exchange: true,
      })
    );
  });

  it("offers no exchange that would fall short", async () => {
    show({
      unlockedStoryIds: [],
      resources: { PAGES: 7, LAURIERS: 7, __LIBRARY_INTRO_SEEN: 1 },
    });
    fireEvent.click(tile("Encyclopédie du Savoir"));
    const sheet = await screen.findByRole("dialog");
    expect(within(sheet).queryByRole("button", { name: /échang/i })).toBeNull();
    expect(
      within(sheet).getByText(/Il vous manque 4 Pages/)
    ).toBeInTheDocument();
  });

  it("remembers the chapter for the next visit", () => {
    show();
    fireEvent.click(screen.getByRole("button", { name: /Égypte/ }));
    expect(sessionStorage.getItem("panlibrarium:menu:library-chapter")).toBe(
      "EGYPTIAN"
    );
  });
});
