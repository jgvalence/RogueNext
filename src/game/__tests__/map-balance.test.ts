import { describe, expect, it } from "vitest";
import { generateFloorMap } from "@/game/engine/run";
import { createRNG } from "@/game/engine/rng";
import type { RoomNode } from "@/game/schemas/run-state";

function getNodeId(node: RoomNode, choiceIndex: number): string {
  return node.nodeId ?? `${node.index}-${choiceIndex}`;
}

function enumeratePaths(map: RoomNode[][]): RoomNode[][] {
  const nodesById = new Map(
    map.flatMap((depth) =>
      depth.map(
        (node, choiceIndex) => [getNodeId(node, choiceIndex), node] as const
      )
    )
  );
  const start = map[0]?.[0];
  if (!start) return [];

  const results: RoomNode[][] = [];
  const visit = (node: RoomNode, path: RoomNode[]) => {
    const nextPath = [...path, node];
    if (node.index >= map.length - 1 || (node.nextNodeIds?.length ?? 0) === 0) {
      results.push(nextPath);
      return;
    }

    for (const nextNodeId of node.nextNodeIds ?? []) {
      const nextNode = nodesById.get(nextNodeId);
      if (nextNode) {
        visit(nextNode, nextPath);
      }
    }
  };

  visit(start, []);
  return results;
}

function getRoutes(map: RoomNode[][]): RoomNode[][] {
  return enumeratePaths(map).map((path) =>
    path.filter((node) => node.index < map.length - 2)
  );
}

describe("map balance", () => {
  it("fills the five free rooms of an 8-room floor without a run of fights only", () => {
    const totals = { routes: 0, fights: 0, supports: 0, elites: 0 };

    for (let i = 0; i < 200; i += 1) {
      const map = generateFloorMap(
        (i % 3) + 1,
        createRNG(`short-floor-${i}`),
        "LIBRARY"
      );
      const routes = getRoutes(map);
      expect(routes.length).toBeGreaterThanOrEqual(3);
      const reachable = new Set(enumeratePaths(map).flat());
      expect(map.flat().filter((node) => !reachable.has(node))).toEqual([]);

      for (const route of routes) {
        expect(route).toHaveLength(6);
        const supports = route.filter(
          (node) => node.type === "MERCHANT" || node.type === "SPECIAL"
        ).length;
        expect(route.filter((node) => node.type === "MERCHANT")).toHaveLength(
          1
        );
        expect(supports).toBeGreaterThanOrEqual(2);
        totals.routes += 1;
        totals.supports += supports;
        totals.fights += route.length - supports;
        totals.elites += route.filter(
          (node) => node.type === "COMBAT" && node.isElite
        ).length;
      }
    }

    expect(totals.supports / totals.routes).toBeGreaterThan(2.5);
    expect(totals.fights / totals.routes).toBeLessThan(3.5);
    expect(totals.elites / totals.routes).toBeGreaterThan(0.5);
    expect(totals.elites / totals.routes).toBeLessThan(0.75);
  });

  it("makes every fork of an 8-room floor a choice between kinds of rooms", () => {
    const kindOf = (node: RoomNode) =>
      node.type === "COMBAT" && node.isElite
        ? "ELITE"
        : (node.specialType ?? node.type);
    let realForks = 0;
    let routeCount = 0;
    let redraws = 0;
    let fallbacks = 0;

    for (let i = 0; i < 300; i += 1) {
      const map = generateFloorMap(
        (i % 3) + 1,
        createRNG(`forks-${i}`),
        "LIBRARY",
        undefined,
        i % 6,
        {
          onGenerated: (isFallback, attempts) => {
            redraws += attempts - 1;
            if (isFallback) fallbacks += 1;
          },
        }
      );
      const routes = enumeratePaths(map);
      expect(
        routes.some((route) =>
          route.slice(0, -2).every((node) => kindOf(node) !== "ELITE")
        )
      ).toBe(true);

      const waysOut = (node: RoomNode) =>
        (map[node.index + 1] ?? []).filter((next) =>
          node.nextNodeIds?.includes(next.nodeId ?? "")
        );
      for (const node of map.flat()) {
        const next = waysOut(node);
        if (next.length > 1) {
          expect(new Set(next.map(kindOf)).size).toBeGreaterThan(1);
        }
      }
      for (const route of routes) {
        routeCount += 1;
        realForks += route.filter((node) => waysOut(node).length > 1).length;
      }
    }

    expect(realForks / routeCount).toBeGreaterThan(2);
    // A few draws are enough: the fixed floor is only a safety net.
    expect(redraws / 300).toBeLessThan(10);
    expect(fallbacks).toBe(0);
  });

  it("offers a rest or a merchant by room 4, and a rest from floor 2 on", () => {
    for (let i = 0; i < 150; i += 1) {
      const floor = (i % 3) + 1;
      const map = generateFloorMap(floor, createRNG(`rest-${i}`), "GREEK");
      const routes = enumeratePaths(map);
      const rests = (route: RoomNode[], rooms: number) =>
        route.slice(0, rooms).some((node) => node.specialType === "HEAL");
      if (floor > 1) {
        expect(routes.some((route) => rests(route, 3))).toBe(true);
      }
      expect(
        routes.some(
          (route) =>
            rests(route, 4) ||
            route.slice(0, 4).some((node) => node.type === "MERCHANT")
        )
      ).toBe(true);
    }
  });

  it("offers three choices of room or more on every route", () => {
    for (let i = 0; i < 150; i += 1) {
      const map = generateFloorMap(
        (i % 3) + 1,
        createRNG(`late-forks-${i}`),
        "RUSSIAN",
        undefined,
        i % 6
      );
      for (const route of enumeratePaths(map)) {
        const forks = route.filter(
          (node) => (node.nextNodeIds?.length ?? 0) > 1
        );
        expect(forks.length).toBeGreaterThanOrEqual(3);
        // One early turn never decides the whole floor.
        expect(forks.some((node) => node.index >= 2)).toBe(true);
      }
    }
  });

  it("announces the sealed reliquary of the first floor as an event", () => {
    const stopsAtItsDepth = (floor: number) =>
      new Set(
        Array.from({ length: 80 }, (_, index) =>
          generateFloorMap(floor, createRNG(`reliquary-${index}`), "LIBRARY")
        )
          .flatMap((map) => map[2]!)
          .filter((node) => node.type === "SPECIAL")
          .map((node) => node.specialType)
      );
    expect([...stopsAtItsDepth(1)]).toEqual(["EVENT"]);
    expect([...stopsAtItsDepth(2)].sort()).toEqual([
      "EVENT",
      "HEAL",
      "UPGRADE",
    ]);
  });

  it("keeps 16-room runs meaningfully richer in support rooms instead of mostly adding combats", () => {
    let totalPaths = 0;
    let totalCombats = 0;
    let totalSupports = 0;

    for (let i = 0; i < 24; i += 1) {
      const map = generateFloorMap(
        1,
        createRNG(`map-support-density-${i}`),
        "LIBRARY",
        undefined,
        0,
        { rooms: 16 }
      );
      const paths = getRoutes(map);

      for (const path of paths) {
        const merchantCount = path.filter(
          (node) => node.type === "MERCHANT"
        ).length;
        const merchantIndexes = path
          .filter((node) => node.type === "MERCHANT")
          .map((node) => node.index);
        totalPaths += 1;
        totalCombats += path.filter((node) => node.type === "COMBAT").length;
        totalSupports += path.filter(
          (node) => node.type === "MERCHANT" || node.type === "SPECIAL"
        ).length;
        expect(merchantCount).toBeGreaterThanOrEqual(1);
        expect(merchantCount).toBeLessThanOrEqual(2);
        expect(merchantIndexes[0]).toBeLessThanOrEqual(8);
        for (let index = 1; index < merchantIndexes.length; index += 1) {
          expect(
            merchantIndexes[index]! - merchantIndexes[index - 1]!
          ).toBeGreaterThan(1);
        }
      }
    }

    expect(totalSupports / totalPaths).toBeGreaterThanOrEqual(5.1);
    expect(totalCombats / totalPaths).toBeLessThanOrEqual(8.9);
  });
});
