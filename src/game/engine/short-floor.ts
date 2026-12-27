import type { RoomNode } from "../schemas/run-state";
import type { RNG } from "./rng";
import type { FloorMapTemplate, TemplateNode } from "./run";
import type { RunConditionMapRules } from "./run-conditions";

/**
 * The 8-room floor: a first fight, five rooms to choose (depths 1 to 5), the
 * antechamber, then the boss. Every route goes through one merchant, and the
 * ways out of a room never all lead to the same kind of room.
 */

type Stop = "MERCHANT" | "ELITE" | "HEAL" | "UPGRADE" | "EVENT";
type Room = Stop | "FIGHT";

const CHOICE_DEPTHS = [1, 2, 3, 4, 5] as const;
/**
 * Two neighbouring routes meet their merchant one depth apart. No way crosses
 * from one to the other in between: it would miss the merchant, or meet two.
 */
const FIRST_MERCHANT_DEPTH = 3;
const LAST_MERCHANT_DEPTH = 4;
/** Choices of room every route of a floor offers, the first one included. */
const MINIMUM_FORKS = 3;

type MainRoute = "SAFE" | "BALANCED" | "GREEDY";
export type SideWay = readonly [from: MainRoute, to: MainRoute];

/**
 * Side ways cannot cross, so each step opens two of the three routes at most.
 * Named after the route left without a choice.
 */
const SIDE_WAYS_WITHOUT: Record<MainRoute, readonly SideWay[]> = {
  SAFE: [
    ["BALANCED", "SAFE"],
    ["GREEDY", "BALANCED"],
  ],
  BALANCED: [
    ["SAFE", "BALANCED"],
    ["GREEDY", "BALANCED"],
  ],
  GREEDY: [
    ["SAFE", "BALANCED"],
    ["BALANCED", "GREEDY"],
  ],
};

/**
 * Which side ways to open after each depth. The route without a choice changes
 * every time, so that nobody walks through two such steps. The middle one comes
 * first: its way out would lead from a stop to another stop.
 */
export function planShortFloorSideWays(
  rng: RNG
): ReadonlyMap<number, readonly SideWay[]> {
  const steps = CHOICE_DEPTHS.filter(
    (depth) => depth !== FIRST_MERCHANT_DEPTH && depth < CHOICE_DEPTHS.length
  );
  const closed: MainRoute[] = [
    "BALANCED",
    ...rng.shuffle<MainRoute>(["SAFE", "GREEDY"]),
  ];
  return new Map(
    steps.map((depth, index) => [depth, SIDE_WAYS_WITHOUT[closed[index]!]])
  );
}

function setRoom(node: TemplateNode, room: Room): void {
  node.isElite = room === "ELITE";
  node.specialType = undefined;
  if (room === "FIGHT" || room === "ELITE") node.type = "COMBAT";
  else if (room === "MERCHANT") node.type = "MERCHANT";
  else {
    node.type = "SPECIAL";
    node.specialType = room;
  }
}

/** Fills a connected graph whose rooms are all ordinary fights so far. */
export function assignShortFloorRooms(
  template: FloorMapTemplate,
  rng: RNG,
  floor: number
): void {
  const half = () => rng.next() < 0.5;
  const chance = (odds: number) => rng.next() < odds;
  const place = (depth: number, safe: Room, balanced: Room, greedy: Room) => {
    const rooms = { SAFE: safe, BALANCED: balanced, GREEDY: greedy };
    for (const node of template[depth] ?? []) {
      if (node.routeTag && node.routeTag !== "WILD") {
        setRoom(node, rooms[node.routeTag]);
      }
    }
  };
  // Too early to rest in the second room: one fight barely costs any HP.
  const pickFirstStop = (): Stop => (chance(0.75) ? "EVENT" : "UPGRADE");
  const pickStop = (): Stop =>
    chance(0.65) ? "EVENT" : half() ? "HEAL" : "UPGRADE";

  // The middle route stops while the others fight, then the other way round.
  // On the first floor, the reliquary of the third room stays on two routes.
  // On the next ones, players come wounded: the quiet road rests there.
  place(1, "FIGHT", pickFirstStop(), "FIGHT");
  place(2, floor > 1 ? "HEAL" : pickStop(), "FIGHT", pickStop());

  if (half()) {
    place(FIRST_MERCHANT_DEPTH, "MERCHANT", "ELITE", "MERCHANT");
    place(LAST_MERCHANT_DEPTH, "FIGHT", "MERCHANT", "ELITE");
  } else {
    place(FIRST_MERCHANT_DEPTH, "FIGHT", "MERCHANT", "ELITE");
    place(LAST_MERCHANT_DEPTH, "MERCHANT", "ELITE", "MERCHANT");
  }

  // Whatever the way there, the last room is a stop: which one is the choice.
  const [left, middle, right] = rng.shuffle<Stop>(["HEAL", "UPGRADE", "EVENT"]);
  place(5, left!, middle!, right!);

  for (const depth of CHOICE_DEPTHS) {
    for (const node of template[depth] ?? []) {
      if (node.routeTag === "WILD") {
        setRoom(node, pickWildRoom(template, depth, node, rng));
      }
    }
  }
  closeBadWays(template);
}

const leadsTo = (to: TemplateNode) => (from: TemplateNode) =>
  from.nextKeys.includes(to.key);

/** A side room keeps the merchant of the routes it joins, and adds variety. */
function pickWildRoom(
  template: FloorMapTemplate,
  depth: number,
  node: TemplateNode,
  rng: RNG
): Room {
  const previous = (template[depth - 1] ?? []).filter(leadsTo(node));
  const next = (template[depth + 1] ?? []).filter((to) => leadsTo(to)(node));
  const isMerchant = (room: TemplateNode) => room.type === "MERCHANT";
  if (
    (depth === FIRST_MERCHANT_DEPTH && !next.some(isMerchant)) ||
    (depth === LAST_MERCHANT_DEPTH && !previous.some(isMerchant))
  ) {
    return "MERCHANT";
  }
  const besides = (template[depth] ?? []).filter(
    (room) => room !== node && previous.some(leadsTo(room))
  );
  const options = (["FIGHT", "EVENT"] as const).filter(
    (room) => !besides.map(getRoomKind).includes(room)
  );
  return rng.pick(options.length > 0 ? options : ["FIGHT", "EVENT"]);
}

/**
 * Closes the side ways that break the rules of a route, then those that only
 * repeat the room next to them. The three main routes always stay open.
 */
function closeBadWays(template: FloorMapTemplate): void {
  const nodes = new Map(template.flat().map((node) => [node.key, node]));
  const close = (from: TemplateNode, to: TemplateNode) => {
    from.nextKeys = from.nextKeys.filter((key) => key !== to.key);
  };
  const isSideWay = (from: TemplateNode, to: TemplateNode) =>
    from.nextKeys.length > 1 &&
    from.routeTag !== undefined &&
    from.routeTag !== to.routeTag;
  const getRoutes = (route: TemplateNode[]): TemplateNode[][] => {
    const next = route.at(-1)!.nextKeys.map((key) => nodes.get(key)!);
    return next.some((node) => node.type === "PRE_BOSS")
      ? [route]
      : next.flatMap((node) => getRoutes([...route, node]));
  };
  const getSideWays = (route: TemplateNode[]) =>
    route
      .slice(1)
      .map((to, index) => [route[index]!, to] as const)
      .filter(([from, to]) => isSideWay(from, to));

  for (;;) {
    // The shortest detour shows which way is at fault.
    const [worst] = getRoutes(template[0]!)
      .filter((route) => !isValidRoute(route))
      .map(getSideWays)
      .sort((left, right) => left.length - right.length);
    const way = worst?.at(-1);
    if (!way) break;
    close(...way);
  }

  for (const from of nodes.values()) {
    const next = () => from.nextKeys.map((key) => nodes.get(key)!);
    while (!isRealFork(next())) {
      const to = next().find((node) => isSideWay(from, node));
      if (!to) break;
      close(from, to);
    }
  }
}

type RoomShape = Pick<TemplateNode, "type" | "isElite" | "specialType">;

function getRoomKind(room: RoomShape): Room {
  if (room.type === "MERCHANT") return "MERCHANT";
  if (room.type === "SPECIAL") return room.specialType ?? "EVENT";
  return room.isElite ? "ELITE" : "FIGHT";
}

/** One way out, or at least two kinds of rooms to choose from. */
function isRealFork(next: readonly RoomShape[]): boolean {
  return next.length < 2 || new Set(next.map(getRoomKind)).size > 1;
}

/** Whether every fork of a map offers at least two kinds of rooms. */
export function hasRealForks(map: RoomNode[][]): boolean {
  return map.every((row, depth) =>
    row.every((node) =>
      isRealFork(
        (map[depth + 1] ?? []).filter(({ nodeId }) =>
          node.nextNodeIds?.includes(nodeId ?? "")
        )
      )
    )
  );
}

/**
 * Whether every route offers enough choices of room. Without it, one early turn
 * could decide the whole floor.
 */
export function hasEnoughForks(map: RoomNode[][]): boolean {
  const byId = new Map(map.flat().map((node) => [node.nodeId ?? "", node]));
  /** Choices left on the poorest route from this room on. */
  const countForks = (node: RoomNode): number => {
    const next = (node.nextNodeIds ?? []).flatMap((id) => byId.get(id) ?? []);
    if (next.length === 0) return 0;
    return Math.min(...next.map(countForks)) + (next.length > 1 ? 1 : 0);
  };
  return (map[0] ?? []).every((start) => countForks(start) >= MINIMUM_FORKS);
}

function countRooms(route: readonly RoomShape[]) {
  const kinds = route.map(getRoomKind);
  const count = (...wanted: Room[]) =>
    kinds.filter((kind) => wanted.includes(kind)).length;
  return {
    fights: count("FIGHT"),
    elites: count("ELITE"),
    merchants: count("MERCHANT"),
    stops: count("HEAL", "UPGRADE", "EVENT"),
  };
}

// This rule turns one of the fights into an event.
const getMinimumFights = (rules: RunConditionMapRules) =>
  rules.extraSpecialRoom ? 2 : 3;

/**
 * A route holds the rooms before the antechamber: one merchant, another useful
 * room, three fights, two elites at most, four fights in a row at most.
 */
function isValidRoute(
  route: readonly RoomShape[],
  rules: RunConditionMapRules = {}
): boolean {
  const { fights, elites, merchants, stops } = countRooms(route);
  let fightsInARow = 0;
  let longestStreak = 0;
  for (const { type } of route) {
    fightsInARow = type === "COMBAT" ? fightsInARow + 1 : 0;
    longestStreak = Math.max(longestStreak, fightsInARow);
  }
  return (
    merchants === (rules.noMerchants ? 0 : 1) &&
    stops >= 1 &&
    elites <= 2 &&
    fights + elites >= getMinimumFights(rules) &&
    longestStreak <= 4
  );
}

/**
 * What the routes must offer, whatever the seed: a quiet road, a balanced one
 * and a rougher one always exist.
 */
export function hasValidShortRoutes(
  routes: RoomNode[][],
  rules: RunConditionMapRules
): boolean {
  const counts = routes.map(countRooms);
  return (
    routes.every((route) => isValidRoute(route, rules)) &&
    counts.some(({ elites, stops }) => elites === 0 && stops >= 2) &&
    counts.some(({ elites, stops }) => elites >= 1 && stops >= 2) &&
    counts.some(
      ({ elites, fights }) => elites >= 1 && fights >= getMinimumFights(rules)
    )
  );
}

const LAST_ROOMS: FloorMapTemplate = [
  [{ key: "preboss", lane: 2, type: "PRE_BOSS", nextKeys: ["boss"] }],
  [{ key: "boss", lane: 2, type: "COMBAT", isBoss: true, nextKeys: [] }],
];

function buildRow(
  prefix: string,
  depth: number,
  rooms: readonly Room[]
): TemplateNode[] {
  return rooms.map((room, route) => {
    const node: TemplateNode = {
      key: `${prefix}${depth}-${route}`,
      lane: rooms.length === 1 ? 2 : route * 2,
      type: "COMBAT",
      isElite: false,
      nextKeys:
        depth === CHOICE_DEPTHS.length
          ? ["preboss"]
          : [`${prefix}${depth + 1}-${route}`],
    };
    setRoom(node, room);
    return node;
  });
}

function buildFixedFloor(
  prefix: string,
  rows: readonly (readonly Room[])[]
): FloorMapTemplate {
  const choices = rows.map((rooms, index) =>
    buildRow(prefix, index + 1, rooms)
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
    ["FIGHT", "EVENT", "FIGHT"],
    ["EVENT", "FIGHT", "EVENT"],
    ["MERCHANT", "ELITE", "MERCHANT"],
    ["FIGHT", "MERCHANT", "ELITE"],
    ["HEAL", "UPGRADE", "FIGHT"],
  ]);
}

/** One room per depth, for the run conditions that leave no choice. */
export function buildShortLinearTemplate(): FloorMapTemplate {
  return buildFixedFloor("l", [
    ["EVENT"],
    ["FIGHT"],
    ["MERCHANT"],
    ["ELITE"],
    ["HEAL"],
  ]);
}
