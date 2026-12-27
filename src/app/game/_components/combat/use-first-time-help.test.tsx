import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildEnemyDefsMap } from "@/game/data";
import { makeTestCombat } from "@/test/factories/game-state";
import { useFirstTimeHelp } from "./use-first-time-help";

const enemyDefs = buildEnemyDefsMap();
type Params = Parameters<typeof useFirstTimeHelp>[0];

function fight(inkCurrent: number, rewritingEnabled = true): Params["combat"] {
  const combat = makeTestCombat({ rewritingEnabled });
  return { ...combat, player: { ...combat.player, inkCurrent } };
}

/** `rerender` keeps the fight going with new facts. */
function mount(initial: Partial<Params> = {}) {
  const base: Params = {
    combat: fight(0),
    enemyDefs,
    hasItems: false,
    canPlayFreely: true,
  };
  const hook = renderHook(
    (params: Partial<Params>) => useFirstTimeHelp({ ...base, ...params }),
    { initialProps: initial }
  );
  return {
    ...hook,
    help: () => hook.result.current.help,
    close: () => act(() => hook.result.current.closeHelp()),
  };
}

beforeEach(() => window.localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe("useFirstTimeHelp", () => {
  it("presents “Rewrite” with its button, then again once it can be paid for", () => {
    const { help, close, rerender } = mount();
    expect(help()).toBe("rewrite.intro");
    close();
    expect(help()).toBeNull();
    rerender({ combat: fight(3) });
    expect(help()).toBe("rewrite.guide");
    close();
    expect(help()).toBeNull();
    // Once per browser: the next fights stay quiet.
    expect(mount({ combat: fight(3) }).help()).toBeNull();
    expect(mount().help()).toBeNull();
  });

  it("does not announce what the player can already try", () => {
    const { help, close, rerender } = mount({ combat: fight(3) });
    expect(help()).toBe("rewrite.guide");
    close();
    rerender({ combat: fight(0) });
    expect(help()).toBeNull();
  });

  it("waits for the player's turn, and for the button to exist", () => {
    const { help, rerender } = mount({ canPlayFreely: false });
    expect(help()).toBeNull();
    rerender({ canPlayFreely: true, combat: fight(3, false) });
    expect(help()).toBeNull();
    rerender({ canPlayFreely: true });
    expect(help()).toBe("rewrite.intro");
  });

  it("gives way as soon as the player opens the rewriting page alone", () => {
    const { help, result } = mount();
    act(() => result.current.markRewriteSeen());
    expect(help()).toBeNull();
  });

  it("presents items one help later, and never twice", () => {
    const { help, close } = mount({ hasItems: true });
    expect(help()).toBe("rewrite.intro");
    close();
    expect(help()).toBe("combat.itemsGuide");
    close();
    expect(help()).toBeNull();
    expect(mount({ hasItems: true }).help()).toBeNull();
  });

  it("does not present items to someone who already used one", () => {
    const { help, result } = mount({
      combat: fight(0, false),
      hasItems: true,
    });
    act(() => result.current.markItemsSeen());
    expect(help()).toBeNull();
  });

  it("closes even when the browser refuses to remember it", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("full");
    });
    const { help, close } = mount();
    expect(help()).toBe("rewrite.intro");
    close();
    expect(help()).toBeNull();
    expect(mount().help()).toBeNull();
  });

  it("stays quiet without any storage, rather than at every fight", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(mount({ combat: fight(3), hasItems: true }).help()).toBeNull();
  });
});
