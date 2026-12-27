import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { afterEach, describe, expect, it, vi } from "vitest";
import { buildCardDefsMap } from "@/game/data";
import { characterDefinitions } from "@/game/data/characters";
import {
  FIRST_COMBAT_TUTORIAL_STEPS,
  type FirstCombatTutorialStep,
} from "@/game/engine/first-combat-tutorial";
import type { InkPowerType } from "@/game/schemas/enums";
import { i18n } from "@/lib/i18n";
import { makeTestCombat } from "@/test/factories/game-state";
import { FirstCombatTutorialOverlay } from "./first-combat-tutorial";
import { useFirstCombatTutorial } from "./use-first-combat-tutorial";

const cardDefs = buildCardDefsMap();
const STEP_CARDS: Partial<Record<FirstCombatTutorialStep, string>> = {
  attack: "strike",
  defend: "defend",
  inkedCard: "parchemin_de_soin",
};
const MOUSE = "(hover: hover) and (pointer: fine)";
const WIDE = "(min-width: 1024px)";

/** Pretends to be a device: only these media queries match. */
function pretendDevice(...matching: string[]) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: matching.includes(query),
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

async function renderStep(
  step: FirstCombatTutorialStep,
  locale: string,
  {
    onQuit = vi.fn(),
    cardId = STEP_CARDS[step],
    inkPower = "CALLIGRAPHIE" as InkPowerType,
  } = {}
) {
  await i18n.changeLanguage(locale);
  const { unmount } = render(
    <I18nextProvider i18n={i18n}>
      <FirstCombatTutorialOverlay
        step={step}
        card={
          cardId
            ? { instanceId: "c", definitionId: cardId, upgraded: false }
            : null
        }
        cardDefs={cardDefs}
        inkPower={inkPower}
        enemyName="Gélatine d’Encre"
        announcedDamage={4}
        energyMax={3}
        onQuit={onQuit}
      />
    </I18nextProvider>
  );
  const heading = screen.getByRole("heading");
  const plain = (element: Element) =>
    element.textContent!.replace(/\u00a0/g, " ");
  return {
    action: plain(heading),
    why: plain(heading.nextElementSibling!),
    unmount,
  };
}

afterEach(async () => {
  vi.unstubAllGlobals();
  await i18n.changeLanguage("fr");
});

describe("FirstCombatTutorialOverlay", () => {
  it.each([
    ["fr", /^Touchez /, /^Cliquez /],
    ["en", /^Tap /, /^Click /],
  ])(
    "says what to do first, then why, in the words of the device (%s)",
    async (locale, finger, mouse) => {
      for (const step of FIRST_COMBAT_TUTORIAL_STEPS)
        for (const [queries, verb] of [
          [[], finger],
          [[MOUSE, WIDE], mouse],
        ] as const) {
          pretendDevice(...queries);
          const { action, why, unmount } = await renderStep(step, locale);
          expect(action, step).toMatch(verb);
          expect(why.length, step).toBeGreaterThan(30);
          expect(action + why, step).not.toMatch(/\{\{|undefined|«\s*»|“”/);
          unmount();
        }
    }
  );

  it("starts with an attack on the enemy in view", async () => {
    const { action } = await renderStep("attack", "fr");
    expect(action).toBe("Touchez « Frappe », puis la Gélatine d’Encre.");
    expect(screen.getByText(/1\/5/)).toBeInTheDocument();
  });

  it("explains Block with the attack really announced", async () => {
    const { why } = await renderStep("defend", "fr");
    expect(why).toContain("« DÉG 4 »");
    expect(why).toContain("4 dégâts");
  });

  it.each(["fr", "en"])(
    "calls each button by the name it bears (%s)",
    async (locale) => {
      await i18n.changeLanguage(locale);
      const { t } = i18n;
      const labels = {
        inkPowers: [
          t("visual.powers"),
          t("inkGauge.powers.CALLIGRAPHIE.label"),
        ],
        inkedCard: [t("gameCard.labels.ink")],
        endTurn: [t("combat.endTurn")],
      };
      for (const [step, names] of Object.entries(labels)) {
        const { action, unmount } = await renderStep(
          step as FirstCombatTutorialStep,
          locale
        );
        for (const name of names) expect(action).toContain(name);
        unmount();
      }
      // The setup screen announces the first room of the map.
      for (const key of ["planRoute", "planRoute_mouse"]) {
        const text = t(`runSetup.firstRunTutorial.steps.${key}`);
        expect(text).toContain(t("runSetup.continue").replace("'", "’"));
        expect(text).toContain(t("map.short.START"));
      }
    }
  );

  it.each(["fr", "en"])(
    "leaves the text of the strong version to the card itself (%s)",
    async (locale) => {
      // Every hero starts with this card, and its text is a long one.
      const { action, why } = await renderStep("inkedCard", locale, {
        cardId: "ink_surge",
      });
      expect(action).toContain(i18n.t("gameCard.labels.ink"));
      expect(why).toMatch(/\d/);
      expect(why.length).toBeLessThan(110);
    }
  );

  it.each(["fr", "en"])(
    "presents the first power of each hero in clean sentences (%s)",
    async (locale) => {
      for (const { id, powers } of characterDefinitions) {
        const { why, unmount } = await renderStep("inkPowers", locale, {
          inkPower: powers[0],
        });
        expect(why, id).toContain(i18n.t(`inkGauge.powers.${powers[0]}.label`));
        expect(why, id).toMatch(/[^.]\.$/);
        unmount();
      }
    }
  );

  it("points at the powers in view on a computer, at their window on a phone", async () => {
    const phone = await renderStep("inkPowers", "fr");
    expect(phone.action).toContain("« Pouvoirs »");
    phone.unmount();
    pretendDevice(MOUSE, WIDE);
    const computer = await renderStep("inkPowers", "fr");
    expect(computer.action).toBe(
      "Cliquez sur « Calligraphie », sous la jauge d’Encre."
    );
  });

  it("never leaves a quotation mark alone at the end of a line", async () => {
    for (const step of FIRST_COMBAT_TUTORIAL_STEPS) {
      const { unmount } = await renderStep(step, "fr");
      expect(screen.getByRole("complementary").textContent).not.toMatch(
        /« | [»:!?]/
      );
      unmount();
    }
  });

  it("can be left at any time", async () => {
    const onQuit = vi.fn();
    await renderStep("attack", "fr", { onQuit });
    fireEvent.click(screen.getByRole("button", { name: "Quitter l’aide" }));
    expect(onQuit).toHaveBeenCalledOnce();
  });
});

describe("useFirstCombatTutorial", () => {
  const hand = Object.values(STEP_CARDS).map((definitionId, index) => ({
    instanceId: `c${index}`,
    definitionId,
    upgraded: false,
  }));
  const mount = (
    params: Partial<Parameters<typeof useFirstCombatTutorial>[0]> = {}
  ) =>
    renderHook(() =>
      useFirstCombatTutorial({
        combat: makeTestCombat({ hand }),
        cardDefs,
        inkPower: "CALLIGRAPHIE",
        show: true,
        ...params,
      })
    ).result;

  it("only guides the first fight, during the player's turn", () => {
    expect(mount().current.tutorial?.step).toBe("attack");
    expect(mount({ show: false }).current.tutorial).toBeNull();
    expect(
      mount({
        combat: makeTestCombat({ hand, phase: "ALLIES_ENEMIES_TURN" }),
      }).current.tutorial
    ).toBeNull();
  });

  it("stays closed once the player left it", () => {
    const onDismiss = vi.fn();
    const result = mount({ onDismiss });
    act(() => result.current.dismissTutorial());
    expect(result.current.tutorial).toBeNull();
    expect(onDismiss).toHaveBeenCalledOnce();
  });
});
