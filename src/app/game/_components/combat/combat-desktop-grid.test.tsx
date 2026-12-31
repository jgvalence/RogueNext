import type { ReactElement } from "react";
import { act, render as renderBare } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { i18n } from "@/lib/i18n";
import { makeCombat, makeEnemy, enemyDefs } from "./combat-test-kit";
import { CombatDesktopGrid } from "./combat-desktop-grid";
import { DEFEATED_ENEMY_LINGER_MS } from "./use-standing-enemies";
import { RewriteButton, RewritePanel } from "./RewritePanel";
import type { CombatState } from "@/game/schemas/combat-state";

beforeAll(async () => {
  await i18n.changeLanguage("fr");
});

const inFrench = (element: ReactElement) => (
  <I18nextProvider i18n={i18n}>{element}</I18nextProvider>
);
const render = (element: ReactElement) => renderBare(inFrench(element));

function grid(combat: CombatState) {
  return inFrench(
    <CombatDesktopGrid
      contactShadowClass=""
      combat={combat}
      allySlots={[]}
      allyDefs={new Map()}
      enemyDefs={enemyDefs}
      selectingEnemyTarget={false}
      selectingAllyTarget={false}
      selfCanRetargetToAlly={false}
      actingEnemyId={null}
      attackingEnemyId={null}
      isSelectingCheatKillTarget={false}
      newlySummonedIds={new Set()}
      phaseChangingEnemyId={null}
      enemyArtFailures={new Set()}
      incomingDamage={{
        player: { total: 0, hpLoss: 0 },
        allies: {},
        hasHiddenIntent: false,
      }}
      incomingDamageByEnemyId={new Map()}
      attackBonus={0}
      playerHit={false}
      avatarFailed
      onAvatarError={vi.fn()}
      markEnemyArtFailure={vi.fn()}
      getEnemyDisplayName={(enemy) => enemy.name}
      onAllyClick={vi.fn()}
      onEnemyClick={vi.fn()}
      isDefendTutorialStep={false}
      aoeFlashMap={new Map()}
    />
  );
}
const renderGrid = (combat: CombatState) => renderBare(grid(combat)).container;

describe("enemies on a computer", () => {
  afterEach(() => vi.useRealTimers());

  it("gives the place of a defeated enemy to the others", () => {
    vi.useFakeTimers();
    const fight = (secondHp: number) =>
      makeCombat([
        makeEnemy("ink_slime", { instanceId: "a" }),
        makeEnemy("ink_slime", { instanceId: "b", currentHp: secondHp }),
      ]);
    const { container, rerender } = renderBare(grid(fight(10)));
    const ids = () =>
      [...container.querySelectorAll("button[data-fx-target]")].map((enemy) =>
        enemy.getAttribute("data-fx-target")
      );
    rerender(grid(fight(0)));
    expect(ids()).toEqual(["a", "b"]);
    act(() => vi.advanceTimersByTime(DEFEATED_ENEMY_LINGER_MS));
    expect(ids()).toEqual(["a"]);
  });

  it("shows the enemy's own rule even when it has many states", () => {
    const container = renderGrid(
      makeCombat([
        makeEnemy("valkyrie", {
          mechanicFlags: { eliteRule: 1 },
          buffs: (["STRENGTH", "POISON", "WEAK", "VULNERABLE"] as const).map(
            (type) => ({ type, stacks: 2, duration: 2 })
          ),
        }),
      ])
    );
    expect(
      container.querySelector("[data-enemy-status]")?.firstElementChild
    ).toHaveTextContent("APPEL");
  });

  it("announces nothing for a defeated enemy", () => {
    const attack = enemyDefs
      .get("soundiata_spirit")!
      .abilities.findIndex(({ effects }) => effects[0]?.type === "DAMAGE");
    const read = (currentHp: number) =>
      renderGrid(
        makeCombat([
          makeEnemy("soundiata_spirit", { currentHp, intentIndex: attack }),
        ])
      ).textContent;
    expect(read(50)).toContain("Ralliement 0/12");
    expect(read(50)).toContain("DÉG");
    expect(read(0)).not.toContain("Ralliement");
    expect(read(0)).not.toContain("DÉG");
  });
});

describe("Rewrite", () => {
  const combat = makeCombat([makeEnemy("ink_slime")], {
    rewritingEnabled: true,
  });
  combat.player.inkCurrent = 5;

  it("says what it costs, like the Ink powers next to it", () => {
    const { container } = render(
      <RewriteButton
        combat={combat}
        enemyDefs={enemyDefs}
        canAct
        onOpen={vi.fn()}
        place="ink"
      />
    );
    expect(container.textContent).toContain("3");
    expect(container.querySelector("button")).toHaveAccessibleName(/3 Encre/);
  });

  it("is open to a page that names the three changes", () => {
    render(
      <RewritePanel
        combat={combat}
        enemyDefs={enemyDefs}
        relicIds={[]}
        canAct
        open
        onOpenChange={vi.fn()}
        getEnemyDisplayName={(enemy) => enemy.name}
        onRewrite={vi.fn()}
      />
    );
    expect(document.querySelectorAll("[data-rewrite-word]")).toHaveLength(3);
  });
});
