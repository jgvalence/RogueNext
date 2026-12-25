import { render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { expect, it } from "vitest";
import { i18n } from "@/lib/i18n";
import { makeTestCombat } from "@/test/factories/game-state";
import { BossMechanicsPanel } from "./BossMechanicsPanel";

const flag = (name: string) => `chapter_guardian_${name}`;

it("keeps the Guardian's bindings in sight, broken ones included", async () => {
  await i18n.changeLanguage("fr");
  const view = (flags: Record<string, number>) => {
    const combat = makeTestCombat();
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
    screen.getByText("Liens · Attaques ✓ · Armure 5/12 · Encre 0/3")
  ).toBeInTheDocument();
  rerender(view({ [flag("open_chapter")]: 1 }));
  expect(screen.getByText(/Les 3 liens sont brisés/)).toHaveTextContent("×1,5");
  rerender(view({ [flag("rebind_pending")]: 1 }));
  expect(screen.getByText("Il va refaire ses 3 liens")).toBeInTheDocument();
});
