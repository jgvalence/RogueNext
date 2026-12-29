// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { afterEach, describe, expect, it, vi } from "vitest";
import { forecastEnemyTurn } from "@/game/engine/enemy-turn-forecast";
import type { CombatState } from "@/game/schemas/combat-state";
import { i18n } from "@/lib/i18n";
import { enemyDefs, makeCombat, makeEnemy } from "./combat-test-kit";
import { RewriteButton, RewritePanel } from "./RewritePanel";

const SUN_SPEAR = 0;
const SOLAR_BARRIER = 2;

/** Ra with two charges out of three: unspent Ink fills his sun. */
function raFight(intentIndex: number, inkCurrent: number): CombatState {
  const combat = makeCombat(
    [
      makeEnemy("ra_avatar", {
        intentIndex,
        mechanicFlags: { ra_avatar_sun_charge: 2 },
      }),
    ],
    { turnNumber: 5, rewritingEnabled: true }
  );
  return { ...combat, player: { ...combat.player, inkCurrent } };
}

function show(combat: CombatState) {
  const props = { combat, enemyDefs, canAct: true };
  render(
    <I18nextProvider i18n={i18n}>
      <RewriteButton {...props} onOpen={vi.fn()} place="ink" />
      <RewritePanel
        {...props}
        relicIds={[]}
        open
        onOpenChange={vi.fn()}
        getEnemyDisplayName={(enemy) => enemy.name}
        onRewrite={vi.fn()}
      />
    </I18nextProvider>
  );
  return {
    button: document.querySelector("button[data-rewrite-open]")!,
    warning: document.querySelector("[data-rewrite-switch]"),
    word: (name: string) =>
      document.querySelector(`[data-rewrite-word="${name}"]`),
  };
}

afterEach(cleanup);

describe("Rewrite against an action replaced at the end of the turn", () => {
  it("names the hit that the forecast already counts", () => {
    const combat = raFight(SOLAR_BARRIER, 4);
    const { hpLoss } = forecastEnemyTurn({
      combat,
      relicIds: [],
      enemyDefs,
      allyDefs: new Map(),
    }).player;
    const { button, warning } = show(combat);
    expect(hpLoss).toBeGreaterThan(20);
    expect(warning?.textContent).toContain(String(hpLoss));
    expect(warning?.textContent).toContain(i18n.t("rewrite.switchRa"));
    expect(button.getAttribute("title")).toBe(
      i18n.t("rewrite.blocked.NO_ATTACK")
    );
    expect(
      screen.getAllByText(i18n.t("rewrite.blocked.NO_ATTACK"))
    ).toHaveLength(1);
  });

  it("says when a rewriting would be wasted, and only then", () => {
    const wasted = show(raFight(SUN_SPEAR, 5));
    expect(wasted.word("NUMBER")?.textContent).toContain(
      i18n.t("rewrite.lost")
    );
    // Stumbling weakens the blow that comes instead.
    expect(wasted.word("VERB")?.textContent).not.toContain(
      i18n.t("rewrite.lost")
    );
    cleanup();
    // Paying for it empties the Ink: the sun does not fill.
    const useful = show(raFight(SUN_SPEAR, 3));
    expect(useful.word("NUMBER")?.textContent).not.toContain(
      i18n.t("rewrite.lost")
    );
  });

  it("says when the reserve is too small, not only the Ink", () => {
    const target = (inkMax: number) => {
      const combat = makeCombat(
        [
          makeEnemy("ink_slime"),
          { ...makeEnemy("ink_slime"), instanceId: "other" },
        ],
        { rewritingEnabled: true }
      );
      const shown = show({
        ...combat,
        player: { ...combat.player, inkCurrent: 3, inkMax },
      }).word("TARGET")?.textContent;
      cleanup();
      return shown;
    };
    const tooSmall = i18n.t("inkGauge.capacityRequired", { cost: 4 });
    expect(target(3)).toContain(tooSmall);
    expect(target(5)).not.toContain(tooSmall);
  });

  it("stays silent without Ink, or when the action stands", () => {
    expect(show(raFight(SOLAR_BARRIER, 0)).warning).toBeNull();
    cleanup();
    const combat = makeCombat([makeEnemy("ink_slime")], {
      rewritingEnabled: true,
    });
    const { button, warning } = show(combat);
    expect(warning).toBeNull();
    expect(button.getAttribute("title")).toBe(
      i18n.t("rewrite.blocked.INK", { cost: 3 })
    );
  });
});
