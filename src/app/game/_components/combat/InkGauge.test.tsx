import { fireEvent, render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { describe, expect, it } from "vitest";
import { i18n } from "@/lib/i18n";
import { buildCardDefsMap } from "@/game/data";
import type { CombatState } from "@/game/schemas/combat-state";
import { makeTestCombat } from "@/test/factories/game-state";
import {
  MarginTabsStatus,
  PassiveReadyStatus,
  RefrainStatus,
  ScribeOpeningStatus,
} from "./InkGauge";

describe("character opening hints", () => {
  it("shows the projected protection and updates the hand requirement", () => {
    const combat = makeTestCombat();
    const view = (block: number) => (
      <I18nextProvider i18n={i18n}>
        <MarginTabsStatus combat={combat} block={block} />
      </I18nextProvider>
    );
    const { rerender } = render(view(0));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    combat.enemies = ["a", "b", "c"].map((instanceId) => ({
      ...combat.enemies[0]!,
      instanceId,
    }));
    combat.hand = combat.drawPile;
    rerender(view(5));
    expect(screen.getByRole("status")).toHaveTextContent(
      "Onglets de Marge · 5 Armure en fin de tour."
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "Pour passer à 16 : jouez une carte qui pioche ou archive"
    );
    combat.relicFlags = { turn_margin_tabs_ready: true };
    rerender(view(16));
    expect(screen.getByRole("status")).toHaveTextContent(
      "16 Armure en fin de tour"
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "Minimum de 16 activé"
    );
    combat.hand = combat.hand.slice(0, 2);
    rerender(view(0));
    expect(screen.getByRole("status")).toHaveTextContent(
      "Onglets de Marge inactifs. 2 en main"
    );
    // Two cards in hand: no Block may be announced, the relic does nothing.
    expect(screen.getByRole("status")).not.toHaveTextContent("Armure");
    combat.phase = "ALLIES_ENEMIES_TURN";
    rerender(view(0));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("only prompts the Scribe when an inked card is playable and the bonus is ready", () => {
    const cards = buildCardDefsMap();
    const combat = makeTestCombat({
      openingTrait: "SCRIBE_INK",
      hand: [
        { definitionId: "parchemin_de_soin", instanceId: "a", upgraded: false },
      ],
    });
    const view = (state: CombatState) => (
      <I18nextProvider i18n={i18n}>
        <ScribeOpeningStatus combat={state} cardDefs={cards} />
      </I18nextProvider>
    );
    const { rerender } = render(view(combat));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    combat.player.inkCurrent = 2;
    rerender(view(combat));
    expect(screen.getByRole("status")).toHaveTextContent(
      "Pouvoir du Scribe · Jouez une carte avec « Encre »"
    );
    expect(screen.getByRole("status")).not.toHaveTextContent("Armure");
    combat.enemies = ["a", "b", "c"].map((instanceId) => ({
      ...combat.enemies[0]!,
      instanceId,
    }));
    rerender(view(combat));
    expect(screen.getByRole("status")).toHaveTextContent("+8 Armure");
    rerender(view({ ...combat, openingTrait: undefined }));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("announces the Librarian's and the Fool's powers only when they can trigger", () => {
    const cards = buildCardDefsMap();
    const hand = (...ids: string[]) =>
      ids.map((definitionId, i) => ({
        definitionId,
        instanceId: `${i}`,
        upgraded: false,
      }));
    const view = (state: CombatState) => (
      <I18nextProvider i18n={i18n}>
        <PassiveReadyStatus
          combat={state}
          cardDefs={cards}
          unlockedPowers={["DOUBLE_MISE"]}
        />
      </I18nextProvider>
    );
    const librarian = makeTestCombat({
      openingTrait: "BIBLIOTHECAIRE_ARCHIVE",
      hand: hand("temple_archive", "strike"),
    });
    const { rerender } = render(view(librarian));
    expect(screen.getByRole("status")).toHaveTextContent(
      "Votre première carte archivée : +6 Armure."
    );
    for (const state of [
      { ...librarian, hand: hand("strike", "strike") },
      { ...librarian, openingTrait: undefined },
    ]) {
      rerender(view(state));
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
    }

    const fool = makeTestCombat({
      openingTrait: "FOU_DEBT",
      hand: hand("strike"),
    });
    fool.player.inkCurrent = 0;
    rerender(view(fool));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    rerender(view({ ...fool, hand: hand("frisson_du_risque") }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "Votre première dette d’Énergie sera effacée."
    );
    rerender(
      view({ ...fool, player: { ...fool.player, inkCurrent: 3, inkMax: 5 } })
    );
    expect(screen.getByRole("status")).toHaveTextContent("Pouvoir du Fou");
  });

  it("keeps the beat counter when the Griot's opening expires", () => {
    const view = (openingTrait?: CombatState["openingTrait"]) => (
      <I18nextProvider i18n={i18n}>
        <RefrainStatus
          combatState={makeTestCombat({ openingTrait })}
          unlockedPowers={["VENIN"]}
        />
      </I18nextProvider>
    );
    const { rerender } = render(view("GRIOT_REFRAIN"));
    expect(screen.getByRole("status")).toHaveTextContent("1er temps");
    expect(screen.getByRole("status")).toHaveTextContent(
      "Poison et Saignement affaiblissent les coups ennemis ce tour (−3 au plus)"
    );
    rerender(view("GRIOT_REFRAIN_ACTIVE"));
    expect(screen.getByRole("status")).toHaveTextContent("Poison (2 max.)");
    expect(screen.getByRole("status")).toHaveTextContent("max. 3 par coup");
    rerender(view());
    expect(screen.getByRole("status")).toHaveTextContent("Refrain");
    expect(screen.getByRole("status")).not.toHaveTextContent("Poison");
  });
});

describe("RefrainStatus", () => {
  it("shows the shared beat and the next alternating type across turns", () => {
    const view = (
      rhythmStreak: number,
      lastPlayedCardType: "ATTACK" | "SKILL"
    ) => (
      <I18nextProvider i18n={i18n}>
        <RefrainStatus
          combatState={makeTestCombat({ rhythmStreak, lastPlayedCardType })}
          unlockedPowers={["VENIN"]}
        />
      </I18nextProvider>
    );
    const { rerender } = render(view(2, "ATTACK"));
    expect(screen.getByRole("status")).toHaveTextContent("Refrain 2/3");
    expect(screen.getByRole("status")).toHaveTextContent("Compétence Rythme");
    expect(screen.getByRole("status")).toHaveTextContent("Au 3e temps");
    expect(screen.getByRole("status")).toHaveTextContent(
      "Attaque Rythme : retour à 0"
    );
    rerender(view(3, "SKILL"));
    expect(screen.getByRole("status")).not.toHaveTextContent("retour à 0");
    expect(screen.getByRole("status")).toHaveTextContent("Refrain 0/3");
    expect(screen.getByRole("status")).toHaveTextContent("Attaque Rythme");
    // The reward is told from the first beat on.
    expect(screen.getByRole("status")).toHaveTextContent(
      "Au 3e temps : 1 carte et 1 Énergie"
    );
    fireEvent.focus(screen.getByText("Refrain 0/3"));
    expect(
      screen.getByText(/Un temps se gagne avec un pouvoir d’Encre/)
    ).toBeInTheDocument();
  });

  it("keeps the counter hidden for other characters", () => {
    render(
      <I18nextProvider i18n={i18n}>
        <RefrainStatus
          combatState={makeTestCombat()}
          unlockedPowers={["VISION", "INDEX"]}
        />
      </I18nextProvider>
    );
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
