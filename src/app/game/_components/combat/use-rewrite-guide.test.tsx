import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useRewriteGuide } from "./use-rewrite-guide";

const mount = (canShow: boolean) =>
  renderHook(({ canShow }) => useRewriteGuide(canShow), {
    initialProps: { canShow },
  });

describe("useRewriteGuide", () => {
  beforeEach(() => window.localStorage.clear());

  it("waits for a turn where rewriting is possible, then shows only once", () => {
    const { result, rerender } = mount(false);
    expect(result.current.isVisible).toBe(false);
    rerender({ canShow: true });
    expect(result.current.isVisible).toBe(true);
    // Hidden while the player cannot act, still waiting afterwards.
    rerender({ canShow: false });
    expect(result.current.isVisible).toBe(false);
    rerender({ canShow: true });
    expect(result.current.isVisible).toBe(true);

    act(() => result.current.markSeen());
    expect(result.current.isVisible).toBe(false);
    expect(mount(true).result.current.isVisible).toBe(false);
  });
});
