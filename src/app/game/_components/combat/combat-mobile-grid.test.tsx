import { act, fireEvent, render } from "@testing-library/react";
import type { ComponentProps } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { buildAllyDefsMap, buildEnemyDefsMap } from "@/game/data";
import type { CombatState, TurnDisruption } from "@/game/schemas/combat-state";
import type {
  AllyState,
  EnemyState,
  PlayerState,
} from "@/game/schemas/entities";
import { CombatMobileGrid } from "./combat-mobile-grid";
import { DEFEATED_ENEMY_LINGER_MS } from "./use-standing-enemies";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (
      key: string,
      options?: {
        defaultValue?: string;
      }
    ) => options?.defaultValue ?? key,
  }),
}));

const allyDefs = buildAllyDefsMap();
const enemyDefs = buildEnemyDefsMap();

function emptyDisruption(): TurnDisruption {
  return {
    extraCardCost: 0,
    drawPenalty: 0,
    drawsToDiscardRemaining: 0,
    freezeNextDrawsRemaining: 0,
    frozenHandCardIds: [],
    disabledInkPowers: [],
  };
}

function basePlayer(): PlayerState {
  return {
    currentHp: 40,
    maxHp: 40,
    block: 0,
    energyCurrent: 3,
    energyMax: 3,
    inkCurrent: 2,
    inkMax: 10,
    inkPerCardChance: 100,
    inkPerCardValue: 1,
    regenPerTurn: 0,
    firstHitDamageReductionPercent: 0,
    drawCount: 5,
    speed: 0,
    strength: 0,
    focus: 0,
    buffs: [],
  };
}

function buildAllyState(
  definitionId: string,
  instanceId: string,
  overrides: Partial<AllyState> = {}
): AllyState {
  const definition = allyDefs.get(definitionId);
  if (!definition) {
    throw new Error(`Missing ally definition ${definitionId}`);
  }

  return {
    instanceId,
    definitionId,
    name: definition.name,
    currentHp: definition.maxHp,
    maxHp: definition.maxHp,
    block: 0,
    speed: definition.speed,
    buffs: [],
    intentIndex: 0,
    ...overrides,
  };
}

function buildEnemyState(
  definitionId: string,
  instanceId: string,
  overrides: Partial<EnemyState> = {}
): EnemyState {
  const definition = enemyDefs.get(definitionId);
  if (!definition) {
    throw new Error(`Missing enemy definition ${definitionId}`);
  }

  return {
    instanceId,
    definitionId,
    name: definition.name,
    isBoss: definition.isBoss,
    isElite: definition.isElite,
    currentHp: definition.maxHp,
    maxHp: definition.maxHp,
    block: 0,
    speed: definition.speed,
    buffs: [],
    intentIndex: 0,
    ...overrides,
  };
}

function buildCombatState(overrides: Partial<CombatState> = {}): CombatState {
  return {
    floor: 1,
    difficultyLevel: 0,
    enemyDamageScale: 1,
    turnNumber: 1,
    phase: "PLAYER_TURN",
    player: basePlayer(),
    allies: [],
    enemies: [],
    drawPile: [],
    hand: [],
    discardPile: [],
    exhaustPile: [],
    pendingHandOverflowExhaust: 0,
    drawDebugHistory: [],
    inkPowerUsedThisTurn: false,
    firstHitReductionUsed: false,
    playerDisruption: emptyDisruption(),
    nextPlayerDisruption: emptyDisruption(),
    ...overrides,
  };
}

function gridElement(
  combat: CombatState,
  props: Partial<ComponentProps<typeof CombatMobileGrid>> = {}
) {
  return (
    <CombatMobileGrid
      combat={combat}
      allyDefs={allyDefs}
      enemyDefs={enemyDefs}
      selectingEnemyTarget={false}
      selectingAllyTarget={false}
      selfCanRetargetToAlly={false}
      actingEnemyId={null}
      attackingEnemyId={null}
      isSelectingCheatKillTarget={false}
      newlySummonedIds={new Set()}
      phaseChangingEnemyId={null}
      enemyArtFailures={
        new Set(combat.enemies.map((enemy) => enemy.definitionId))
      }
      attackBonus={0}
      playerHit={false}
      avatarFailed={true}
      onAvatarError={vi.fn()}
      onMobileAllyPress={vi.fn()}
      onMobileEnemyPress={vi.fn()}
      onOpenPlayerInfo={vi.fn()}
      onInspect={vi.fn()}
      getEnemyDisplayName={(enemy) => enemy.name}
      markEnemyArtFailure={vi.fn()}
      isDefendTutorialStep={false}
      aoeFlashMap={new Map()}
      incomingDamage={{
        player: { total: 0, hpLoss: 0 },
        allies: {},
        hasHiddenIntent: false,
      }}
      incomingDamageByEnemyId={new Map()}
      {...props}
    />
  );
}

function renderGrid(
  combat: CombatState,
  props: Partial<ComponentProps<typeof CombatMobileGrid>> = {}
) {
  return render(gridElement(combat, props));
}

describe("CombatMobileGrid caption", () => {
  const caption = (props: Partial<ComponentProps<typeof CombatMobileGrid>>) =>
    renderGrid(
      buildCombatState({ enemies: [buildEnemyState("ink_slime", "enemy-0")] }),
      props
    ).container.querySelector(".mobile-encounter-caption span")?.textContent;

  it("says how to play the selected card", () => {
    expect(caption({ tapCardAgain: true })).toBe("combat.mobileTapCardAgain");
    expect(caption({ tapCardAgain: true, hitsAllEnemies: true })).toBe(
      "combat.mobileTapCardOrEnemy"
    );
  });
});

describe("CombatMobileGrid alerts", () => {
  const chips = (combat: Partial<CombatState>) =>
    [
      ...renderGrid(buildCombatState(combat)).container.querySelectorAll(
        ".mobile-status-chips > span"
      ),
    ].map((chip) => chip.textContent);

  it("tells the hero about a doubled hit and locked Ink powers", () => {
    expect(chips({})).toEqual([]);
    expect(
      chips({
        nextCardDoubleDamage: true,
        playerDisruption: { ...emptyDisruption(), disabledInkPowers: ["ALL"] },
      })
    ).toHaveLength(2);
  });

  it("counts the turns of an effect that ignores its stacks", () => {
    const [chip] = chips({
      player: {
        ...basePlayer(),
        buffs: [{ type: "VULNERABLE", stacks: 5, duration: 2 }],
      },
    });
    expect(chip).toMatch(/ 2t$/);
  });
});

describe("CombatMobileGrid defeated enemies", () => {
  afterEach(() => vi.useRealTimers());

  const threeSlimes = (hp: [number, number, number]) =>
    buildCombatState({
      enemies: hp.map((currentHp, i) =>
        buildEnemyState("ink_slime", `enemy-${i}`, { currentHp })
      ),
    });

  it("lets a defeated enemy finish dying, then drops it from the rail", () => {
    vi.useFakeTimers();
    const view = renderGrid(threeSlimes([10, 10, 10]));
    const ids = () =>
      [...view.container.querySelectorAll("[data-enemy-id]")].map((el) =>
        el.getAttribute("data-enemy-id")
      );
    expect(ids()).toEqual(["enemy-0", "enemy-1", "enemy-2"]);

    view.rerender(gridElement(threeSlimes([10, 0, 10])));
    expect(ids()).toEqual(["enemy-0", "enemy-1", "enemy-2"]);

    act(() => vi.advanceTimersByTime(DEFEATED_ENEMY_LINGER_MS));
    expect(ids()).toEqual(["enemy-0", "enemy-2"]);
    expect(
      view.container.querySelector(".combat-mobile-enemies")
    ).toHaveAttribute("data-mobile-row", "2");
  });

  it("shows an enemy again when it comes back to life", () => {
    const view = renderGrid(threeSlimes([10, 0, 10]));
    expect(
      view.container.querySelector('[data-enemy-id="enemy-1"]')
    ).toBeNull();
    view.rerender(gridElement(threeSlimes([10, 6, 10])));
    expect(
      view.container.querySelector('[data-enemy-id="enemy-1"]')
    ).not.toBeNull();
  });
});

describe("CombatMobileGrid boss mechanics", () => {
  it("shows the boss mechanic on the phone card, not only in its details", () => {
    const combat = buildCombatState({
      enemies: [buildEnemyState("cernunnos_shade", "boss")],
    });
    const { container } = renderGrid(combat);
    const chip = container.querySelector(
      '[data-enemy-id="boss"] [data-boss-mechanic]'
    );
    expect(chip).not.toBeNull();
    expect(chip).toHaveTextContent("3/3");
    expect(chip?.textContent).not.toMatch(/CROWN/);
  });

  it("shows the Chapter Guardian's three bindings, Ink included", () => {
    const combat = buildCombatState({
      enemies: [buildEnemyState("chapter_guardian", "boss")],
    });
    const { container } = renderGrid(combat);
    const chips = [...container.querySelectorAll("[data-boss-mechanic]")].map(
      (chip) => chip.textContent
    );
    expect(chips).toHaveLength(3);
    expect(chips[2]).toMatch(/^(Encre|Ink) /);
  });
});

describe("CombatMobileGrid threats out of view", () => {
  const fourEnemies = () =>
    buildCombatState({
      allies: [buildAllyState("ink_familiar", "ally-1")],
      enemies: Array.from({ length: 4 }, (_, i) =>
        buildEnemyState("ink_slime", `enemy-${i}`)
      ),
    });

  it("keeps the expected loss on the hero and allies", () => {
    const { container } = renderGrid(fourEnemies(), {
      incomingDamage: {
        player: { total: 28, hpLoss: 25 },
        allies: { "ally-1": { total: 6, hpLoss: 6 } },
        hasHiddenIntent: false,
      },
    });
    const hero = container.querySelector(
      ".mobile-player-summary [data-incoming-damage]"
    );
    expect(hero).toHaveAttribute("data-level", "danger");
    expect(hero).not.toHaveTextContent("?");
    expect(
      container.querySelector('[data-fx-target="ally-1"]')
    ).toHaveTextContent("−6");
  });

  it("says that a hidden intent is missing from the total", () => {
    const { container } = renderGrid(fourEnemies(), {
      incomingDamage: {
        player: { total: 3, hpLoss: 0 },
        allies: {},
        hasHiddenIntent: true,
      },
    });
    const hero = container.querySelector(
      ".mobile-player-summary [data-incoming-damage]"
    );
    expect(hero).toHaveAttribute("data-level", "unknown");
    expect(hero).toHaveTextContent("+ ?");
  });

  it("counts the living enemies that need scrolling", () => {
    let notify: IntersectionObserverCallback = () => {};
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback: IntersectionObserverCallback) {
          notify = callback;
        }
        observe() {}
        disconnect() {}
      }
    );
    const { container } = renderGrid(fourEnemies());
    const caption = () =>
      container.querySelector(".mobile-encounter-caption")!.textContent;
    // Cards of 100 × 200 in a rail of 400 pixels across: `seen` is how much of
    // each one shows, in pixels.
    const report = (seen: [number, number][], railHeight = 250) =>
      act(() =>
        notify(
          seen.map(
            ([width, height], i) =>
              ({
                target: container.querySelector(
                  `[data-enemy-id="enemy-${i}"]`
                )!,
                intersectionRatio: (width * height) / (100 * 200),
                intersectionRect: { width, height },
                boundingClientRect: { width: 100, height: 200 },
                rootBounds: { width: 400, height: railHeight },
              }) as unknown as IntersectionObserverEntry
          ),
          {} as IntersectionObserver
        )
      );
    const whole: [number, number] = [100, 200];
    report([whole, whole, [40, 200], [0, 0]]);
    expect(caption()).toContain("combat.mobileOffscreenEnemies");
    report([whole, whole, whole, whole]);
    expect(caption()).not.toContain("combat.mobileOffscreenEnemies");
    // A short phone cuts the cards: the enemies are in front of the player.
    report(
      [0, 1, 2, 3].map(() => [100, 110]),
      110
    );
    expect(caption()).not.toContain("combat.mobileOffscreenEnemies");
    vi.unstubAllGlobals();
  });
});

describe("CombatMobileGrid mobile slot layout", () => {
  it("keeps hero inspection and every living enemy reachable without duplicate targets", () => {
    const onOpenPlayerInfo = vi.fn();
    const onMobileEnemyPress = vi.fn();
    const combat = buildCombatState({
      enemies: Array.from({ length: 5 }, (_, i) =>
        buildEnemyState("ink_slime", `enemy-${i}`, {
          currentHp: i === 0 ? 0 : 10,
        })
      ),
    });
    const { container } = renderGrid(combat, {
      characterId: "griot",
      onOpenPlayerInfo,
      onMobileEnemyPress,
    });
    expect(container.querySelector(".mobile-hero-name")).toHaveTextContent(
      "characters.griot.name"
    );
    fireEvent.click(container.querySelector(".mobile-player-summary")!);
    expect(onOpenPlayerInfo).toHaveBeenCalledOnce();
    // Already defeated when the view opens: off the rail, nothing to scroll past.
    expect(container.querySelectorAll("[data-enemy-id]")).toHaveLength(4);
    expect(container.querySelector('[data-enemy-id="enemy-0"]')).toBeNull();
    fireEvent.click(container.querySelector('[data-enemy-id="enemy-4"]')!);
    expect(onMobileEnemyPress).toHaveBeenCalledWith("enemy-4");
  });

  it("shows the hidden-intent label without exposing an elite's attack on D3", () => {
    const combat = buildCombatState({
      difficultyLevel: 3,
      turnNumber: 3,
      enemies: [buildEnemyState("ink_slime", "elite", { isElite: true })],
    });
    const { container } = renderGrid(combat);
    expect(container.querySelector(".mobile-enemy-intent")).toHaveTextContent(
      "enemyCard.intentHidden"
    );
    expect(
      container.querySelector('[data-enemy-id="elite"]')
    ).toHaveAccessibleName(expect.stringContaining("enemyCard.intentHidden"));
  });

  it("keeps allies and enemies on separate readable rails for five occupied slots", () => {
    const combat = buildCombatState({
      allies: [buildAllyState("ink_familiar", "ally-1")],
      enemies: [
        buildEnemyState("ink_slime", "enemy-1"),
        buildEnemyState("paper_golem", "enemy-2"),
        buildEnemyState("tome_wraith", "enemy-3"),
      ],
    });

    const { container } = renderGrid(combat);
    const rows = Array.from(
      container.querySelectorAll("[data-mobile-row]")
    ).map((row) => row.getAttribute("data-mobile-row"));

    expect(rows).toEqual(["3", "2"]);
    expect(container.querySelectorAll('[data-mobile-row="1"]')).toHaveLength(0);
  });

  it("keeps the battlefield to team rails instead of fragmenting crowded encounters", () => {
    const combat = buildCombatState({
      allies: [
        buildAllyState("ink_familiar", "ally-1"),
        buildAllyState("scribe_apprentice", "ally-2"),
      ],
      enemies: [
        buildEnemyState("ink_slime", "enemy-1"),
        buildEnemyState("paper_golem", "enemy-2"),
        buildEnemyState("tome_wraith", "enemy-3"),
        buildEnemyState("scroll_serpent", "enemy-4"),
      ],
    });

    const { container } = renderGrid(combat);
    const rows = Array.from(
      container.querySelectorAll("[data-mobile-row]")
    ).map((row) => row.getAttribute("data-mobile-row"));

    expect(rows).toEqual(["4", "3"]);
    expect(container.querySelectorAll('[data-mobile-row="1"]')).toHaveLength(0);
  });
});
