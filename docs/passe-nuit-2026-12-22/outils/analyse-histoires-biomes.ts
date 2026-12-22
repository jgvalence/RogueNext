import { histoireDefinitions } from "../../../src/game/data/histoires";
const agg: Record<
  string,
  { n: number; cost: Record<string, number>; bonuses: string[] }
> = {};
for (const h of histoireDefinitions) {
  const a = (agg[h.biome] ??= { n: 0, cost: {}, bonuses: [] });
  a.n++;
  for (const [k, v] of Object.entries(h.cout ?? {}))
    a.cost[k] = (a.cost[k] ?? 0) + (v as number);
  a.bonuses.push(
    (h.bonus as any).type +
      ((h.bonus as any).slot ? ":" + (h.bonus as any).slot : "")
  );
}
for (const [b, a] of Object.entries(agg))
  console.log(b, a.n, JSON.stringify(a.cost), a.bonuses.join(","));
