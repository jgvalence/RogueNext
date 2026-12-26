import type { RoomNode } from "../schemas/run-state";
import type { RNG } from "./rng";
import type { FloorMapTemplate, RouteTag, TemplateNode } from "./run";
import type { RunConditionMapRules } from "./run-conditions";

/**
 * The 8-room floor: a first fight, five rooms to choose (depths 1 to 5), the
 * antechamber, then the boss. Every route goes through one merchant.
 */

type Stop = "MERCHANT" | "ELITE" | "HEAL" | "UPGRADE" | "EVENT";

const CHOICE_DEPTHS = [1, 2, 3, 4, 5] as const;

function setStop(node: TemplateNode, stop: Stop): void {
  node.isElite = stop === "ELITE";
  if (stop === "MERCHANT" || stop === "ELITE") {
    node.type = stop === "ELITE" ? "COMBAT" : "MERCHANT";
    node.specialType = undefined;
    return;
  }
  node.type = "SPECIAL";
  node.specialType = stop;
}

/** Fills a connected graph whose rooms are all ordinary fights so far. */
export function assignShortFloorRooms(
  template: FloorMapTemplate,
  rng: RNG
): void {
  const half = () => rng.next() < 0.5;
  const place = (depth: number, route: RouteTag, ...stops: Stop[]) => {
    for (const node of template[depth] ?? []) {
      if (node.routeTag === route) setStop(node, rng.pick(stops));
    }
  };

  const merchantDepth = half() ? 3 : 4;
  // The elite stands right before the merchant, or right after.
  const eliteDepth = merchantDepth === 3 ? 4 : 3;
  const opensOnEvent = half();

  if (opensOnEvent) place(1, "BALANCED", "EVENT");
  place(2, "SAFE", "HEAL", "EVENT");
  if (!opensOnEvent) place(2, "BALANCED", "EVENT", "UPGRADE");
  if (merchantDepth === 4) place(2, "GREEDY", "EVENT", "UPGRADE");

  for (const node of template[merchantDepth] ?? []) setStop(node, "MERCHANT");
  for (const node of template[eliteDepth] ?? []) {
    if (node.routeTag === "BALANCED" || node.routeTag === "GREEDY") {
      setStop(node, "ELITE");
    }
  }

  place(5, "SAFE", "HEAL", "UPGRADE");
  place(5, "BALANCED", "HEAL", "UPGRADE");
  if (merchantDepth === 3) place(5, "GREEDY", "EVENT", "UPGRADE");

  for (const depth of CHOICE_DEPTHS) {
    if (depth !== merchantDepth && half()) place(depth, "WILD", "EVENT");
  }
}

/**
 * What the routes must offer, whatever the seed. A route holds the rooms before
 * the antechamber: one merchant, another useful room, three fights, two elites
 * at most. A quiet road, a balanced one and a rougher one always exist.
 */
export function hasValidShortRoutes(
  routes: RoomNode[][],
  rules: RunConditionMapRules
): boolean {
  const merchants = rules.noMerchants ? 0 : 1;
  // This rule turns one of the fights into an event.
  const minimumFights = rules.extraSpecialRoom ? 2 : 3;
  let hasQuietRoute = false;
  let hasBalancedRoute = false;
  let hasRoughRoute = false;

  for (const route of routes) {
    let fightsInARow = 0;
    for (const node of route) {
      fightsInARow = node.type === "COMBAT" ? fightsInARow + 1 : 0;
      if (fightsInARow > 4) return false;
    }

    const count = (matches: (node: RoomNode) => boolean) =>
      route.filter(matches).length;
    const elites = count((node) => node.type === "COMBAT" && node.isElite);
    const fights = count((node) => node.type === "COMBAT" && !node.isElite);
    const stops = count((node) => node.type === "SPECIAL");
    if (
      count((node) => node.type === "MERCHANT") !== merchants ||
      stops < 1 ||
      elites > 2 ||
      fights + elites < minimumFights
    ) {
      return false;
    }

    hasQuietRoute ||= elites === 0 && stops >= 2;
    hasBalancedRoute ||= elites >= 1 && stops >= 2;
    hasRoughRoute ||= elites >= 1 && fights >= minimumFights;
  }

  return hasQuietRoute && hasBalancedRoute && hasRoughRoute;
}

const LAST_ROOMS: FloorMapTemplate = [
  [{ key: "preboss", lane: 2, type: "PRE_BOSS", nextKeys: ["boss"] }],
  [{ key: "boss", lane: 2, type: "COMBAT", isBoss: true, nextKeys: [] }],
];

function buildRow(
  prefix: string,
  depth: number,
  stops: readonly (Stop | null)[]
): TemplateNode[] {
  return stops.map((stop, route) => {
    const node: TemplateNode = {
      key: `${prefix}${depth}-${route}`,
      lane: stops.length === 1 ? 2 : route * 2,
      type: "COMBAT",
      isElite: false,
      nextKeys:
        depth === CHOICE_DEPTHS.length
          ? ["preboss"]
          : [`${prefix}${depth + 1}-${route}`],
    };
    if (stop) setStop(node, stop);
    return node;
  });
}

function buildFixedFloor(
  prefix: string,
  rows: readonly (readonly (Stop | null)[])[]
): FloorMapTemplate {
  const choices = rows.map((stops, index) =>
    buildRow(prefix, index + 1, stops)
  );
  return [
    [
      {
        key: "start",
        lane: 2,
        type: "COMBAT",
        nextKeys: choices[0]!.map((node) => node.key),
      },
    ],
    ...choices,
    ...LAST_ROOMS.map((depth) => depth.map((node) => ({ ...node }))),
  ];
}

/** Used if the draw never gives a valid floor: three fixed routes. */
export function buildShortFallbackTemplate(): FloorMapTemplate {
  return buildFixedFloor("f", [
    [null, null, null],
    ["MERCHANT", "MERCHANT", "MERCHANT"],
    [null, "ELITE", "ELITE"],
    ["EVENT", "EVENT", "EVENT"],
    ["HEAL", "HEAL", null],
  ]);
}

/** One room per depth, for the run conditions that leave no choice. */
export function buildShortLinearTemplate(): FloorMapTemplate {
  return buildFixedFloor("l", [
    ["EVENT"],
    [null],
    ["MERCHANT"],
    ["ELITE"],
    ["HEAL"],
  ]);
}
