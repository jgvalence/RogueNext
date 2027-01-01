import { fireEvent, render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { expect, it } from "vitest";
import { i18n } from "@/lib/i18n";
import { makeTestCombat } from "@/test/factories/game-state";
import { BossMechanicsPanel } from "./BossMechanicsPanel";

const flag = (name: string) => `chapter_guardian_${name}`;

it("keeps the Guardian's bindings in sight, broken ones included", async () => {
  await i18n.changeLanguage("fr");
  const view = (flags: Record<string, number>, turnNumber = 2) => {
    const combat = makeTestCombat({ turnNumber });
    combat.enemies = [
      {
        ...combat.enemies[0]!,
        definitionId: "chapter_guardian",
        mechanicFlags: flags,
      },
    ];
    return (
      <I18nextProvider i18n={i18n}>
        <BossMechanicsPanel combat={combat} />
      </I18nextProvider>
    );
  };
  const { rerender } = render(
    view({
      [flag("binding_martial_active")]: 0,
      [flag("turn_block_gained")]: 5,
    })
  );
  expect(
    screen.getByText(
      "Liens · Attaques ✓ · Armure 5/12 · Encre 0/3 · refaits au tour 3"
    )
  ).toBeInTheDocument();
  rerender(view({}));
  expect(
    screen.getByText("Liens · Attaques 0/3 · Armure 0/12 · Encre 0/3")
  ).toBeInTheDocument();
  rerender(
    view({ [flag("binding_ink_active")]: 0, [flag("rebind_pending")]: 1 }, 3)
  );
  expect(
    screen.getByText(
      "Liens · Attaques 0/3 · Armure 0/12 · Encre ✓ · refaits après ce tour"
    )
  ).toBeInTheDocument();
  rerender(view({ [flag("open_chapter")]: 1 }));
  expect(screen.getByText(/Les 3 liens sont brisés/)).toHaveTextContent("×1,5");
  rerender(
    view({
      [flag("binding_martial_active")]: 0,
      [flag("binding_script_active")]: 0,
      [flag("binding_ink_active")]: 0,
      [flag("rebind_pending")]: 1,
    })
  );
  expect(screen.getByText("Il va refaire ses 3 liens")).toBeInTheDocument();
});

it("opens on turn 1 of a boss never beaten, and folds as asked", async () => {
  await i18n.changeLanguage("fr");
  const view = (turnNumber: number, kills: Record<string, number> = {}) => {
    const combat = makeTestCombat({ turnNumber });
    combat.enemies = [{ ...combat.enemies[0]!, definitionId: "hydra_aspect" }];
    return (
      <I18nextProvider i18n={i18n}>
        <BossMechanicsPanel combat={combat} enemyKillCounts={kills} />
      </I18nextProvider>
    );
  };
  const panel = () => document.querySelector("details")!;

  const known = render(view(1, { hydra_aspect: 1 }));
  expect(panel().open).toBe(false);
  known.unmount();

  const { rerender } = render(view(1));
  expect(panel().open).toBe(true);
  rerender(view(2));
  expect(panel().open).toBe(false);

  // The player's own choice wins from then on.
  fireEvent.click(document.querySelector("summary")!);
  rerender(view(3));
  expect(panel().open).toBe(true);
  fireEvent.click(document.querySelector("summary")!);
  rerender(view(1));
  expect(panel().open).toBe(false);

  // On a phone the open rule covers the fight: it has a button to close it.
  fireEvent.click(document.querySelector("summary")!);
  fireEvent.click(screen.getByRole("button", { name: "Compris" }));
  expect(panel().open).toBe(false);
});

it("says at how many HP phase 2 starts, until it does", async () => {
  await i18n.changeLanguage("fr");
  const view = (
    difficultyLevel: number,
    mechanicFlags: Record<string, number> = {}
  ) => {
    const combat = makeTestCombat({ difficultyLevel });
    combat.enemies = [
      {
        ...combat.enemies[0]!,
        definitionId: "fenrir",
        isBoss: true,
        maxHp: 150,
        mechanicFlags,
      },
    ];
    return (
      <I18nextProvider i18n={i18n}>
        <BossMechanicsPanel combat={combat} />
      </I18nextProvider>
    );
  };
  const { rerender } = render(view(4));
  expect(screen.getByText("La phase 2 commence à 75 PV.")).toBeTruthy();
  rerender(view(5));
  expect(screen.getByText("La phase 2 commence à 100 PV.")).toBeTruthy();
  rerender(view(5, { fenrir_phase2: 1 }));
  expect(screen.queryByText(/La phase 2 commence/)).toBeNull();
});

it("says that the creatures fall with the boss, while some are standing", async () => {
  await i18n.changeLanguage("fr");
  const view = (creatureHp: number) => {
    const combat = makeTestCombat();
    const enemy = combat.enemies[0]!;
    combat.enemies = [
      { ...enemy, definitionId: "fenrir", isBoss: true },
      { ...enemy, instanceId: "draugr", currentHp: creatureHp, isBoss: false },
    ];
    return (
      <I18nextProvider i18n={i18n}>
        <BossMechanicsPanel combat={combat} />
      </I18nextProvider>
    );
  };
  const { rerender } = render(view(10));
  expect(screen.getByText(/ses créatures tombent avec lui/)).toBeTruthy();
  rerender(view(0));
  expect(screen.queryByText(/ses créatures tombent avec lui/)).toBeNull();
});
