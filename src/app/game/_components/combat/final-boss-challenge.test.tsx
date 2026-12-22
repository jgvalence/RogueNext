import { render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { describe, expect, it } from "vitest";
import { i18n } from "@/lib/i18n";
import { makeTestCombat } from "@/test/factories/game-state";
import type { CombatState } from "@/game/schemas/combat-state";
import { FinalBossChallenge } from "./final-boss-challenge";

function fight(id = "fenrir") {
  const combat = makeTestCombat({
    difficultyLevel: 5,
    floor: 3,
    finalBossChallenge: { bossInstanceId: "e1", intentIndex: 4 },
  });
  combat.enemies[0]!.definitionId = id;
  combat.enemies[0]!.intentIndex = 4;
  combat.enemies[0]!.isBoss = true;
  return combat;
}

function view(combat: CombatState) {
  return (
    <I18nextProvider i18n={i18n}>
      <FinalBossChallenge combat={combat} />
    </I18nextProvider>
  );
}

describe("final boss status", () => {
  it("shows a capped guard and updates the counter as Block is removed", () => {
    const combat = fight();
    const boss = combat.enemies[0]!;
    boss.maxHp = 180;
    boss.currentHp = 80;
    const { rerender } = render(view(combat));
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("80/80");
    combat.turnNumber = 2;
    combat.finalBossChallenge!.counterGuard = 80;
    boss.block = 8;
    rerender(view(combat));
    expect(status).toHaveTextContent("Riposte · +8 dégâts de base");
    boss.block = 0;
    rerender(view(combat));
    expect(status).toHaveTextContent("Riposte neutralisée");
    expect(status).not.toHaveTextContent("+8 dégâts");
  });

  it("updates the outcome before ending turn one, then shows the locked result", () => {
    const combat = fight();
    const { rerender } = render(view(combat));
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Tour 2 · Morsure du Ragnarok");
    expect(status).toHaveTextContent("Compétence ou gardez 1 Énergie");
    expect(status).toHaveTextContent("vous évitez les +8 Force");
    combat.player.energyCurrent = 0;
    rerender(view(combat));
    expect(status).toHaveTextContent("le boss gagne +8 Force");
    combat.finalBossChallenge!.prevented = false;
    combat.player.energyCurrent = 3;
    rerender(view({ ...combat, turnNumber: 2 }));
    expect(status).toHaveTextContent("Le boss a gagné +8 Force");
    expect(status).not.toHaveTextContent("gardez 1 Énergie");
    rerender(view({ ...combat, turnNumber: 3 }));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("tracks Ink spent without leaking an intent hidden by a curse", () => {
    const combat = fight("ra_avatar");
    combat.hand = [
      { instanceId: "curse", definitionId: "shrouded_omen", upgraded: false },
    ];
    combat.player.energyCurrent = 0;
    const { rerender } = render(view({ ...combat, analyticsInkSpent: 1 }));
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Tour 2 · Intention masquée");
    expect(status).toHaveTextContent("1/2");
    rerender(view({ ...combat, analyticsInkSpent: 3 }));
    expect(status).toHaveTextContent("2/2");
    expect(status).toHaveTextContent("vous évitez");
    rerender(view(makeTestCombat()));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
