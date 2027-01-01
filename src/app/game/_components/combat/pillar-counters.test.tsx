import { render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { beforeAll, describe, expect, it } from "vitest";
import { registerBorrowedEnergy } from "@/game/engine/pillar-effects";
import { i18n } from "@/lib/i18n";
import type { CombatState } from "@/game/schemas/combat-state";
import { makeTestCombat } from "@/test/factories/game-state";
import { PillarCounters } from "./pillar-counters";

const card = (definitionId: string) => ({
  instanceId: definitionId,
  definitionId,
  upgraded: false,
});

const view = (combat: CombatState) => (
  <I18nextProvider i18n={i18n}>
    <PillarCounters combat={combat} />
  </I18nextProvider>
);

describe("PillarCounters", () => {
  beforeAll(async () => {
    await i18n.changeLanguage("fr");
  });

  it("names the realms played to a deck that holds the Travel Journal", () => {
    const relicCounters = { "realm_played:GREEK": 1, "realm_played:VIKING": 1 };
    const { rerender } = render(view(makeTestCombat({ relicCounters })));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();

    const drawPile = [card("travel_journal")];
    rerender(view(makeTestCombat({ drawPile })));
    expect(screen.getByRole("status")).toHaveTextContent(/combat : 0$/);

    rerender(view(makeTestCombat({ relicCounters, drawPile })));
    expect(screen.getByRole("status")).toHaveTextContent(
      /combat : 2 \(.+, .+\)$/
    );
  });

  it("counts the Energy borrowed this turn for Bankruptcy", () => {
    const combat = makeTestCombat({ hand: [card("bankruptcy")] });
    const { rerender } = render(view(combat));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    rerender(view(registerBorrowedEnergy(combat, 2)));
    expect(screen.getByRole("status")).toHaveTextContent(
      "Énergie empruntée ce tour : 2"
    );
  });
});
