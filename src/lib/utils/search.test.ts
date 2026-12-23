import { describe, expect, it } from "vitest";
import { matchesSearch } from "./search";

describe("matchesSearch", () => {
  it.each([
    ["Épée d’Uruk", "epee d'uruk"],
    ["Cœur de lion", "coeur"],
    ["Frappe", " FRAPPE "],
    ["Frappe", ""],
  ])("finds %s with « %s »", (name, query) => {
    expect(matchesSearch(name, query)).toBe(true);
  });

  it("rejects other names", () => {
    expect(matchesSearch("Frappe", "garde")).toBe(false);
  });
});
