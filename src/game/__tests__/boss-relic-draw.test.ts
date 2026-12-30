import { describe, expect, it } from "vitest";
import { buildCardDefsMap } from "../data";
import { relicDefinitions } from "../data/relics";
import { generateCombatRewards } from "../engine/rewards";
import { createRNG } from "../engine/rng";

const byBoss = new Map<string, string[]>();
for (const { id, sourceBossId } of relicDefinitions)
  if (sourceBossId)
    byBoss.set(sourceBossId, [...(byBoss.get(sourceBossId) ?? []), id]);
const withTwo = [...byBoss].filter(([, ids]) => ids.length > 1);

/** The relics of that boss offered over many victories. */
function offered(bossId: string, owned: string[] = [], unlocked?: string[]) {
  const seen: string[] = [];
  for (let seed = 0; seed < 40; seed += 1) {
    const { relicChoices } = generateCombatRewards(
      1,
      7,
      true,
      false,
      1,
      [...buildCardDefsMap().values()],
      createRNG(`${bossId}-${seed}`),
      "VIKING",
      owned,
      undefined,
      [],
      0,
      0,
      bossId,
      0,
      0,
      2,
      unlocked
    );
    const own = relicChoices.filter((r) => r.sourceBossId === bossId);
    expect(own.length).toBeLessThanOrEqual(1);
    seen.push(...own.map(({ id }) => id));
  }
  return seen;
}

describe("the relic of a defeated boss", () => {
  it("covers the nine bosses that have two", () => {
    expect(withTwo.map(([, ids]) => ids.length)).toEqual(Array(9).fill(2));
  });

  it.each(withTwo)("draws between the two of %s", (bossId, ids) => {
    const seen = offered(bossId);
    expect(seen).toHaveLength(40);
    for (const id of ids)
      expect(seen.filter((other) => other === id).length).toBeGreaterThan(8);
  });

  it("offers the other one when the first is owned or still locked", () => {
    const [bone, locket] = ["deathless_bone", "russian_deathless_locket"];
    expect(new Set(offered("koschei_deathless", [bone]))).toEqual(
      new Set([locket])
    );
    const unlocked = relicDefinitions
      .map(({ id }) => id)
      .filter((id) => id !== locket);
    expect(new Set(offered("koschei_deathless", [], unlocked))).toEqual(
      new Set([bone])
    );
  });
});
