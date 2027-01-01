// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import type { RunState } from "@/game/schemas/run-state";
import { i18n } from "@/lib/i18n";
import { makeTestRunState } from "@/test/factories/game-state";
import { GameLayout } from "./GameLayout";

const game = vi.hoisted(() => ({ state: null as unknown }));
vi.mock("../../_providers/game-provider", () => ({
  useGame: () => ({ state: game.state, cardDefs: new Map() }),
}));
vi.mock("@/components/auth/LogoutButton", () => ({
  LogoutButton: () => null,
}));

afterEach(cleanup);

const show = (selectedDifficultyLevel: RunState["selectedDifficultyLevel"]) => {
  game.state = { ...makeTestRunState(), selectedDifficultyLevel };
  return render(
    <I18nextProvider i18n={i18n}>
      <GameLayout elapsedMs={0} screenKey="MAP">
        {null}
      </GameLayout>
    </I18nextProvider>
  );
};

it("says all along the run which difficulty is being played", () => {
  show(2);
  expect(screen.getByText("D2")).toBeTruthy();
  expect(screen.queryByText("Difficulté 2 : Conservateur")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: /^Menu$/ }));
  expect(screen.getByText("Difficulté 2 : Conservateur")).toBeTruthy();
});

it("shows D0 too, and nothing before the difficulty is chosen", () => {
  show(0);
  expect(screen.getByText("D0")).toBeTruthy();
  cleanup();
  const { container } = show(null);
  expect(container.querySelector("[data-run-difficulty]")).toBeNull();
});
