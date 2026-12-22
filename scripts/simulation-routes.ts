import type { RoomNode } from "../src/game/schemas/run-state";

/** `random`: historical pilot. `careful`: plans the visible floor from current HP. */
export type RouteRule = "random" | "careful";

export function parseRouteRule(value: string | null | undefined): RouteRule {
  if (value == null) return "random";
  if (value === "random" || value === "careful") return value;
  throw new Error(`Unknown route rule: ${value}`);
}

/** Healthy players seek rewards, wounded ones seek rest and avoid elites. */
function roomValue(room: RoomNode, hpRatio: number): number {
  const need = Math.min(1, Math.max(0, (0.8 - hpRatio) / 0.5));
  if (room.type === "SPECIAL") {
    if (room.specialType === "HEAL") return 1 + 11 * need;
    return room.specialType === "UPGRADE" ? 4 : 3;
  }
  if (room.type === "MERCHANT") return 2 + 3 * need;
  if (room.type !== "COMBAT") return 0;
  if (room.isElite) return 4 - 14 * need;
  return 2 - need * (1 + (room.enemyIds?.length ?? 1));
}

const nodeKey = (room: RoomNode, index: number) =>
  room.nodeId ?? `${room.index}-${index}`;

/** Best total over the remaining floor; nearer rooms weigh more. */
export function chooseCarefulRoute(
  map: RoomNode[][],
  currentRoom: number,
  reachable: number[],
  hpRatio: number
): number {
  const cache = new Map<string, number>();
  const visit = (depth: number, index: number): number => {
    const key = `${depth}:${index}`;
    const known = cache.get(key);
    if (known != null) return known;
    const room = map[depth]![index]!;
    const row = map[depth + 1] ?? [];
    const links = new Set(room.nextNodeIds ?? []);
    const next = row
      .map((node, i) => (!links.size || links.has(nodeKey(node, i)) ? i : -1))
      .filter((i) => i >= 0);
    const value =
      roomValue(room, hpRatio) +
      (next.length
        ? 0.8 * Math.max(...next.map((i) => visit(depth + 1, i)))
        : 0);
    cache.set(key, value);
    return value;
  };
  return reachable.reduce((best, index) =>
    visit(currentRoom, index) > visit(currentRoom, best) ? index : best
  );
}
