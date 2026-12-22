import { describe, expect, it } from "vitest";
import {
  chooseCarefulRoute,
  parseRouteRule,
} from "../../../scripts/simulation-routes";
import type { RoomNode } from "../schemas/run-state";

const fight = (id: string, next: string[], isElite = false): RoomNode => ({
  index: 0,
  type: "COMBAT",
  completed: false,
  isElite,
  enemyIds: ["a", "b"],
  nodeId: id,
  nextNodeIds: next,
});
const rest = (id: string): RoomNode => ({
  index: 1,
  type: "SPECIAL",
  specialType: "HEAL",
  completed: false,
  isElite: false,
  nodeId: id,
});

describe("simulated routes", () => {
  it("keeps the historical random pilot by default", () => {
    expect(parseRouteRule(undefined)).toBe("random");
    expect(() => parseRouteRule("fast")).toThrow();
  });

  it("follows links towards a rest when wounded", () => {
    const map = [
      [fight("a", ["c"]), fight("b", ["d"])],
      [fight("c", []), rest("d")],
    ];
    expect(chooseCarefulRoute(map, 0, [0, 1], 0.3)).toBe(1);
  });

  it("takes the elite when healthy and avoids it when wounded", () => {
    const map = [[fight("a", []), fight("b", [], true)]];
    expect(chooseCarefulRoute(map, 0, [0, 1], 1)).toBe(1);
    expect(chooseCarefulRoute(map, 0, [0, 1], 0.3)).toBe(0);
  });
});
