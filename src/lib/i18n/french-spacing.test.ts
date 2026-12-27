import { describe, expect, it } from "vitest";
import { keepFrenchSpacing } from "./french-spacing";

describe("keepFrenchSpacing", () => {
  it("ties French punctuation to its word", () => {
    expect(keepFrenchSpacing("Touchez « Encre » : gagnez !")).toBe(
      "Touchez «\u00a0Encre\u00a0»\u00a0: gagnez\u00a0!"
    );
  });

  it("leaves English and plain spaces alone", () => {
    const text = "Tap “Ink” twice: win, then rest.";
    expect(keepFrenchSpacing(text)).toBe(text);
  });
});
