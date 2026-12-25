import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  readForecastVisible,
  useForecastVisible,
  writeForecastVisible,
} from "./forecast-preference";

describe("forecast preference", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it("is shown by default, and the choice applies at once and is kept", () => {
    const { result } = renderHook(() => useForecastVisible());
    expect(result.current).toBe(true);
    act(() => writeForecastVisible(false));
    expect(result.current).toBe(false);
    expect(readForecastVisible()).toBe(false);
    act(() => writeForecastVisible(true));
    expect(result.current).toBe(true);
  });

  it("stays shown when the browser refuses storage", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("denied");
    });
    expect(readForecastVisible()).toBe(true);
  });
});
