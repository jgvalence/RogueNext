import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useActiveRunDuration } from "./use-active-run-duration";

describe("useActiveRunDuration", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("counts the time played, then stops once the run is finished", () => {
    const { result, rerender } = renderHook(
      ({ finished }) => useActiveRunDuration(10_000, finished),
      { initialProps: { finished: false } }
    );
    act(() => void vi.advanceTimersByTime(5_000));
    expect(result.current.elapsedMs).toBe(15_000);

    rerender({ finished: true });
    act(() => void vi.advanceTimersByTime(60_000));
    act(() => void document.dispatchEvent(new Event("visibilitychange")));
    act(() => void vi.advanceTimersByTime(60_000));
    expect(result.current.elapsedMs).toBe(15_000);
    expect(result.current.getCurrentDurationMs()).toBe(15_000);
  });

  it("stays stopped when a finished run is opened or its saved time changes", () => {
    const { result, rerender } = renderHook(
      ({ base }) => useActiveRunDuration(base, true),
      { initialProps: { base: 10_000 } }
    );
    act(() => void vi.advanceTimersByTime(5_000));
    expect(result.current.elapsedMs).toBe(10_000);
    rerender({ base: 12_000 });
    act(() => void vi.advanceTimersByTime(5_000));
    expect(result.current.elapsedMs).toBe(12_000);
  });
});
