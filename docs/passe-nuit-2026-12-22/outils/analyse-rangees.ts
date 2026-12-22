import { generateFloorMap } from "../../../src/game/engine/run";
import { createRNG } from "../../../src/game/engine/rng";
const N = 400;
const rowsSame: Record<number, number> = {};
const rowComp: Record<number, Record<string, number>> = {};
for (let i = 0; i < N; i++) {
  const rng = createRNG(`rows-${i}`);
  const map = generateFloorMap(2, rng, "GREEK", null, 2);
  map.forEach((row, d) => {
    const labs = row.map((n) =>
      n.type === "MERCHANT"
        ? "M"
        : n.type === "SPECIAL"
          ? n.specialType![0]
          : n.type === "PRE_BOSS"
            ? "P"
            : n.isElite
              ? "X"
              : "C"
    );
    const key = [...labs].sort().join("");
    (rowComp[d] ??= {})[key] = (rowComp[d]![key] ?? 0) + 1;
    if (new Set(labs).size === 1 && row.length > 1)
      rowsSame[d] = (rowsSame[d] ?? 0) + 1;
  });
}
console.log(
  "rangées homogènes (>1 salle) par profondeur",
  JSON.stringify(rowsSame)
);
for (const d of [1, 2, 7, 8, 9, 13])
  console.log(
    d,
    JSON.stringify(
      Object.entries(rowComp[d]!)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
    )
  );
