// @vitest-environment node
import { describe, expect, it } from "vitest";
import { makeTestRunState } from "@/test/factories/game-state";
import {
  allCardDefinitions,
  buildAllyDefsMap,
  buildCardDefsMap,
  buildEnemyDefsMap,
} from "../data";
import { relicDefinitions } from "../data/relics";
import { getChapterGuardianDamageCap } from "../engine/chapter-guardian";
import { initCombat } from "../engine/combat";
import {
  getFloorFormat,
  getFloorStrength,
  guardianHoldsRelic,
  isLastGuardian,
  isToughGuardian,
  SHORT_FLOOR,
} from "../engine/floor-format";
import {
  buyShopItem,
  getShopUnavailableReason,
  isVisitRelicSold,
  type ShopItem,
} from "../engine/merchant";
import { amplifyEffectsForInkRelic } from "../engine/relics";
import { generateCombatRewards } from "../engine/rewards";
import { createRNG } from "../engine/rng";
import {
  advanceFloor,
  applyRunConditionToRun,
  applyEventChoice,
  generateFloorMap,
  getVaultRelicPrice,
  pickVaultRelics,
} from "../engine/run";
import { EVENTS } from "../engine/run-events";
import { RunStateSchema, type RunState } from "../schemas/run-state";

const enemyDefs = buildEnemyDefsMap();
const allyDefs = buildAllyDefsMap();
const cardDefs = buildCardDefsMap();

/** A run of today, or one started when floors had 16 rooms. */
function makeRun(
  rooms: 8 | 16,
  overrides: Partial<RunState> = {}
): RunState & { selectedDifficultyLevel: number } {
  const map = generateFloorMap(
    overrides.floor ?? 1,
    createRNG(`map-${rooms}`),
    "LIBRARY",
    null,
    0,
    { rooms }
  );
  return {
    ...makeTestRunState({ map, ...overrides }),
    selectedDifficultyLevel: overrides.selectedDifficultyLevel ?? 2,
  };
}

function open(run: RunState, enemyId: string) {
  return initCombat(
    run,
    [enemyId],
    enemyDefs,
    allyDefs,
    cardDefs,
    createRNG("same-fight")
  );
}

const antechamber = (rooms: 8 | 16) => rooms - 2;

/** The same antechamber, with the seed that gives the wanted guardian. */
function makeGuardianRun(
  isTough: boolean,
  overrides: Partial<RunState> = {}
): RunState & { selectedDifficultyLevel: number } {
  const run = makeRun(8, { currentRoom: antechamber(8), ...overrides });
  for (let index = 0; index < 50; index += 1) {
    const candidate = { ...run, seed: `guardian-${index}` };
    if (isToughGuardian(candidate) === isTough) return candidate;
  }
  throw new Error("No seed gives this guardian");
}

function guardianRewards(run: RunState, seed = "guardian-rewards") {
  return generateCombatRewards(
    run.floor,
    run.currentRoom,
    false,
    true,
    1,
    allCardDefinitions,
    createRNG(seed),
    run.currentBiome,
    [],
    undefined,
    [],
    0,
    0,
    undefined,
    0,
    0,
    run.selectedDifficultyLevel ?? 0,
    undefined,
    1,
    false,
    "scribe",
    run.deck,
    run.playerCurrentHp,
    run.playerMaxHp,
    0,
    [],
    {
      holdsRelic: guardianHoldsRelic(run),
      isLastGuardian: isLastGuardian(run),
      floorFormat: getFloorFormat(run.map),
    }
  );
}

function relicOffer(index: number): ShopItem {
  const relic = relicDefinitions.filter((r) => r.rarity === "COMMON")[index]!;
  return { id: `relic-${index}`, type: "relic", relicId: relic.id, price: 50 };
}

describe("antechamber guardian", () => {
  it("is tougher about one time out of two, and stays the same after a reload", () => {
    const run = makeRun(8, { currentRoom: antechamber(8) });
    let tough = 0;
    for (let index = 0; index < 2000; index += 1) {
      const candidate = {
        ...run,
        seed: `odds-${index}`,
        floor: (index % 3) + 1,
      };
      const answer = isToughGuardian(candidate);
      expect(isToughGuardian(structuredClone(candidate))).toBe(answer);
      if (answer) tough += 1;
    }
    expect(tough / 2000).toBeGreaterThan(0.46);
    expect(tough / 2000).toBeLessThan(0.54);
  });

  it.each([
    [0, 1, 3],
    [2, 2, 6],
    [5, 4, 11],
  ])(
    "pays what a boss pays on top of its own on the last floor (D%i)",
    (selectedDifficultyLevel, usual, last) => {
      const paid = (floor: number) =>
        Object.values(
          guardianRewards(
            makeGuardianRun(false, { selectedDifficultyLevel, floor })
          ).biomeResources
        );
      expect(paid(1)).toEqual([usual]);
      expect(paid(2)).toEqual([usual]);
      expect(paid(3)).toEqual([last]);
    }
  );

  it("is only the last guardian in the antechamber of the last floor", () => {
    const run = makeRun(8, { currentRoom: antechamber(8), floor: 3 });
    expect(isLastGuardian(run)).toBe(true);
    expect(isLastGuardian({ ...run, floor: 2 })).toBe(false);
    expect(isLastGuardian({ ...run, currentRoom: 3 })).toBe(false);
    expect(
      isLastGuardian(makeRun(16, { currentRoom: antechamber(16), floor: 3 }))
    ).toBe(false);
  });

  it("is only looked for in the antechamber", () => {
    const run = makeGuardianRun(true);
    for (const currentRoom of [0, 3, 7]) {
      expect(isToughGuardian({ ...run, currentRoom })).toBe(false);
      expect(guardianHoldsRelic({ ...run, currentRoom })).toBeUndefined();
    }
  });

  it.each([0, 2, 5])(
    "has 40%% more HP and hits 30%% harder when it is tough in D%i, escort included",
    (selectedDifficultyLevel) => {
      const calm = open(
        makeGuardianRun(false, { selectedDifficultyLevel }),
        "ink_archon"
      );
      const tough = open(
        makeGuardianRun(true, { selectedDifficultyLevel }),
        "ink_archon"
      );
      expect(tough.enemies).toHaveLength(calm.enemies.length);
      tough.enemies.forEach((enemy, index) => {
        const ratio = enemy.maxHp / calm.enemies[index]!.maxHp;
        expect(ratio).toBeGreaterThan(1.35);
        expect(ratio).toBeLessThan(1.45);
      });
      expect(tough.enemyDamageScale).toBeCloseTo(calm.enemyDamageScale! * 1.3);
    }
  );

  it.each([0, 1, 2, 3, 4, 5])(
    "holds a relic when it is tough and an extra rare card otherwise in D%i",
    (selectedDifficultyLevel) => {
      const tough = makeGuardianRun(true, { selectedDifficultyLevel });
      const calm = makeGuardianRun(false, { selectedDifficultyLevel });
      for (let index = 0; index < 40; index += 1) {
        const [relic, ...others] = guardianRewards(
          tough,
          `t${index}`
        ).relicChoices;
        expect(others).toEqual([]);
        expect(["UNCOMMON", "RARE"]).toContain(relic?.rarity);
        const reward = guardianRewards(calm, `c${index}`);
        expect(reward.relicChoices).toEqual([]);
        expect(reward.cardChoices).toHaveLength(2);
        expect(reward.cardChoices[1]!.rarity).toBe("RARE");
      }
    }
  );
});

describe("bosses and enemies of an 8-room floor", () => {
  it.each([
    [1, 1, 0.75, 0.85],
    [2, 1.09, 0.95, 0.8],
    [3, 1.18, 1, 0.8],
  ])(
    "softens the growth and the boss of floor %i",
    (floor, growth, bossHpShare, bossDamageShare) => {
      // The infinite mode keeps the campaign finale out of this check.
      const at = (rooms: 8 | 16, currentRoom: number) =>
        makeRun(rooms, {
          floor,
          currentRoom,
          selectedDifficultyLevel: 3,
          selectedRunConditionId: "infinite_mode",
        });
      const oldGrowth = 1 + (floor - 1) * 0.15;
      const oldDamage = 1 + (floor - 1) * 0.18;
      const damage = 1 + (floor - 1) * 0.108;

      // What D3 adds on its own is set apart: only the floor counts here.
      const tuned = SHORT_FLOOR.tuningByDifficulty[3]!;
      const own = (kind: "elite" | "boss", stat: "hp" | "damage") =>
        tuned[kind]![stat][floor - 1]!;

      const boss = open(at(8, 7), "the_archivist");
      const oldBoss = open(at(16, 15), "the_archivist");
      expect(boss.enemies[0]!.maxHp / oldBoss.enemies[0]!.maxHp).toBeCloseTo(
        (growth * bossHpShare * own("boss", "hp")) / oldGrowth,
        1
      );
      expect(boss.enemyDamageScale! / oldBoss.enemyDamageScale!).toBeCloseTo(
        (damage * bossDamageShare * own("boss", "damage")) / oldDamage
      );

      const fight = open(at(8, 3), "tome_colossus");
      const oldFight = open(at(16, 3), "tome_colossus");
      expect(fight.enemies[0]!.maxHp / oldFight.enemies[0]!.maxHp).toBeCloseTo(
        (growth * own("elite", "hp")) / oldGrowth,
        1
      );
      expect(fight.enemyDamageScale! / oldFight.enemyDamageScale!).toBeCloseTo(
        (damage * (floor === 1 ? 1 : 0.95) * own("elite", "damage")) / oldDamage
      );
    }
  );

  it.each([0, 1, 2, 3, 4, 5])(
    "keeps ordinary enemies at their own HP or above in D%i",
    (selectedDifficultyLevel) => {
      for (const floor of [1, 2, 3]) {
        const run = makeRun(8, {
          floor,
          currentRoom: 3,
          selectedDifficultyLevel,
        });
        for (const id of ["ink_slime", "scroll_serpent"]) {
          expect(open(run, id).enemies[0]!.maxHp).toBeGreaterThanOrEqual(
            enemyDefs.get(id)!.maxHp
          );
        }
      }
    }
  );

  it.each([
    [1, "ink_archon", "the_archivist"],
    [2, "koschei_herald", "baba_yaga_hut"],
    [3, "quetzal_harbinger", "tezcatlipoca_echo"],
  ])(
    "keeps the tough guardian of floor %i below its boss",
    (floor, elite, boss) => {
      for (const selectedDifficultyLevel of [0, 1, 2, 3, 4, 5]) {
        const options = { floor, selectedDifficultyLevel };
        const guardian = open(makeGuardianRun(true, options), elite);
        const last = open(makeRun(8, { ...options, currentRoom: 7 }), boss);
        expect(guardian.enemies[0]!.maxHp).toBeLessThan(last.enemies[0]!.maxHp);
      }
    }
  );

  it("leaves a boss's companions and the guided first rooms as they were", () => {
    const d0 = { selectedDifficultyLevel: 0 };
    const inkwells = (rooms: 8 | 16) =>
      open(makeRun(rooms, { ...d0, currentRoom: rooms - 1 }), "the_archivist")
        .enemies.slice(1)
        .map((enemy) => enemy.maxHp);
    expect(inkwells(8)).toHaveLength(2);
    expect(inkwells(8)).toEqual(inkwells(16));

    const guided = (rooms: 8 | 16, currentRoom: number) =>
      open(
        makeRun(rooms, {
          ...d0,
          currentRoom,
          firstRunScript: { enabled: true, step: "FIRST_COMBAT" },
        }),
        currentRoom === 1 ? "tome_colossus" : "ink_slime"
      ).enemies[0]!.maxHp;
    expect(guided(8, 0)).toBe(guided(16, 0));
    expect(guided(8, 1)).toBe(guided(16, 1));
    expect(guided(8, 2)).toBeGreaterThan(guided(16, 2));
  });

  describe("tuning of one difficulty", () => {
    const enemyOf = {
      normal: "scroll_serpent",
      elite: "tome_colossus",
      boss: "the_archivist",
    };
    type Kind = keyof typeof enemyOf;
    const fight = (
      kind: Kind,
      rooms: 8 | 16,
      overrides: Partial<RunState> = {}
    ) => {
      const combat = open(
        makeRun(rooms, {
          currentRoom: kind === "boss" ? rooms - 1 : 3,
          ...overrides,
        }),
        enemyOf[kind]
      );
      return {
        hp: combat.enemies[0]!.maxHp,
        damage: combat.enemyDamageScale!,
      };
    };

    /** HP then damage, on floors 1, 2 and 3, against what the floor gives. */
    it.each<[number, Record<Kind, number[][]>]>([
      [
        0,
        {
          normal: [
            [1.6, 1.1, 1],
            [2.05, 1.5, 1.15],
          ],
          elite: [
            [1.2, 1.2, 1.2],
            [1.45, 1.35, 1.3],
          ],
          boss: [
            [1.25, 1.25, 1.25],
            [1.4, 1.4, 1.35],
          ],
        },
      ],
      [
        1,
        {
          normal: [
            [1.5, 1, 1],
            [1.3, 1.1, 1],
          ],
          elite: [
            [1, 1, 1],
            [0.9, 1.1, 1.15],
          ],
          boss: [
            [1.05, 1.1, 1],
            [0.98, 1.15, 1],
          ],
        },
      ],
      [
        2,
        {
          normal: [
            [1.25, 1, 1],
            [1.1, 1.06, 1.06],
          ],
          elite: [
            [1, 1.05, 1.08],
            [1.05, 1.1, 1.12],
          ],
          boss: [
            [1.19, 1.12, 1.05],
            [1.32, 1.22, 1.08],
          ],
        },
      ],
      [
        3,
        {
          normal: [
            [1.25, 1.05, 1.06],
            [1.05, 1.05, 0.95],
          ],
          elite: [
            [1.07, 1.06, 1.08],
            [1.04, 1.07, 1.08],
          ],
          boss: [
            [1.17, 1.17, 1.14],
            [1.26, 1.21, 1.13],
          ],
        },
      ],
      [
        4,
        {
          normal: [
            [1.17, 1.03, 1.03],
            [1.02, 1.04, 0.94],
          ],
          elite: [
            [1.03, 1.03, 1.03],
            [1.02, 1.04, 1.05],
          ],
          boss: [
            [1.12, 1.13, 1.03],
            [1.22, 1.2, 1.04],
          ],
        },
      ],
      [
        5,
        {
          normal: [
            [1.07, 1, 1],
            [1.01, 1.03, 0.93],
          ],
          elite: [
            [1, 1, 1],
            [1.01, 1.03, 1.04],
          ],
          boss: [
            [1.1, 1.1, 1],
            [1.19, 1.18, 1],
          ],
        },
      ],
    ])("follows the table in D%i", (selectedDifficultyLevel, expected) => {
      for (const kind of ["normal", "elite", "boss"] as const) {
        for (const floor of [1, 2, 3]) {
          const options = { floor, selectedDifficultyLevel };
          const { hpShare, minimumHp, damageShare } = SHORT_FLOOR;
          const strength = getFloorStrength(makeRun(8, options), kind);
          const [hp, damage] = expected[kind].map((row) => row[floor - 1]!);
          const share = (values: typeof hpShare) => values[kind][floor - 1]!;
          expect(strength.hpShare).toBeCloseTo(share(hpShare) * hp!);
          expect(strength.minimumHp).toBeCloseTo(share(minimumHp) * hp!);
          expect(strength.damageShare).toBeCloseTo(
            share(damageShare) * damage!
          );
        }
      }
    });

    it("reaches the fight itself", () => {
      const at = (kind: Kind, floor: number, selectedDifficultyLevel: number) =>
        fight(kind, 8, { floor, selectedDifficultyLevel });
      // The first two rooms of the guided run keep the base values: from the
      // third one, a first expedition is as hard as any other.
      const guided = (currentRoom: number) =>
        fight("normal", 8, {
          currentRoom,
          firstRunScript: { enabled: true, step: "FORCED_ELITE" as const },
          selectedDifficultyLevel: 0,
        });
      for (const currentRoom of [2, 3, 5]) {
        expect(guided(currentRoom)).toEqual(
          fight("normal", 8, { currentRoom, selectedDifficultyLevel: 0 })
        );
      }
      expect(guided(3).hp).toBeGreaterThan(guided(1).hp * 1.5);
      expect(guided(3).damage).toBeGreaterThan(guided(1).damage * 1.4);
      // The first boss is no softer in the guided run either.
      const guidedBoss = fight("boss", 8, {
        firstRunScript: { enabled: true, step: "FORCED_ELITE" as const },
        selectedDifficultyLevel: 0,
      });
      expect(guidedBoss).toEqual(at("boss", 1, 0));
      // On D1, the elites of floor 2 now hit harder than those of floor 1.
      expect(at("elite", 2, 1).damage).toBeGreaterThan(
        at("elite", 1, 1).damage
      );
    });

    it("never makes a fight weaker than on the difficulty before", () => {
      const at = (kind: Kind, floor: number, selectedDifficultyLevel: number) =>
        fight(kind, 8, {
          floor,
          selectedDifficultyLevel,
          rewriting: { fights: 0, fightsWithRewrite: 0, words: {} },
        });
      for (const kind of ["normal", "elite", "boss"] as const) {
        for (const floor of [1, 2, 3]) {
          for (const level of [1, 2, 3, 4, 5]) {
            const [before, now] = [level - 1, level].map((d) =>
              at(kind, floor, d)
            );
            // The first fights of D0 and D1 were made longer on purpose, and
            // D1 hits hard there too: only D3 and above answer to D2.
            if (kind === "normal" && floor === 1 && level < 3) continue;
            const name = `${kind}, floor ${floor}, D${level}`;
            expect(now!.hp, name).toBeGreaterThanOrEqual(before!.hp);
            // Softer from D3 on, in exchange for stronger bosses before it: such
            // a fight costs as much HP on D3 as on D2, no less.
            const softer = kind === "normal" && floor === 3 && level === 3;
            expect(now!.damage, name).toBeGreaterThanOrEqual(
              before!.damage * (softer ? 0.94 : 1)
            );
          }
        }
      }
    });

    it("keeps every D0 fight softer than the same fight on D1", () => {
      for (const kind of ["normal", "elite", "boss"] as const) {
        for (const floor of [1, 2, 3]) {
          const [d0, d1] = [0, 1].map((selectedDifficultyLevel) =>
            fight(kind, 8, {
              floor,
              selectedDifficultyLevel,
              rewriting: { fights: 0, fightsWithRewrite: 0, words: {} },
            })
          );
          expect(d0!.damage).toBeLessThan(d1!.damage);
          // Ordinary enemies come in larger groups from D1: only their hits
          // are compared.
          if (kind !== "normal") expect(d0!.hp).toBeLessThan(d1!.hp);
        }
      }
    });
  });

  it("keeps the first floor of a 16-room run as it was", () => {
    const fight = (firstRunScript: RunState["firstRunScript"]) => {
      const run = makeRun(16, {
        currentRoom: 3,
        selectedDifficultyLevel: 0,
        firstRunScript,
      });
      const combat = open(run, "scroll_serpent");
      return [combat.enemies[0]!.maxHp, combat.enemyDamageScale];
    };
    expect(fight(null)).toEqual(fight({ enabled: true, step: "FORCED_ELITE" }));
  });

  it("limits hits on the Chapter Guardian to 20, then 18 in phase 2", () => {
    const [guardian] = open(makeRun(8), "chapter_guardian").enemies;
    expect(getChapterGuardianDamageCap(guardian!)).toBe(20);
    expect(
      getChapterGuardianDamageCap({
        ...guardian!,
        mechanicFlags: {
          ...guardian!.mechanicFlags,
          chapter_guardian_phase2: 1,
        },
      })
    ).toBe(18);
  });

  it("weakens the bosses met on the way in Boss Rush, and only those", () => {
    const strength = (
      currentRoom: number,
      floor: number,
      selectedRunConditionId: string | null
    ) =>
      getFloorStrength(
        makeRun(8, { currentRoom, floor, selectedRunConditionId }),
        "boss"
      );
    const shares = [1, 2, 3].map((floor) => {
      const usual = strength(0, floor, null);
      const passing = strength(0, floor, "boss_rush");
      expect(strength(7, floor, "boss_rush")).toEqual(usual);
      return [
        passing.hpShare / usual.hpShare,
        passing.damageShare / usual.damageShare,
      ].map((share) => Math.round(share * 100) / 100);
    });
    expect(shares).toEqual([
      [0.55, 0.7],
      [0.6, 0.8],
      [0.65, 0.9],
    ]);
  });

  it("opens Boss Rush with a boss a starting deck can face", () => {
    const fight = (selectedRunConditionId: string | null) => {
      const run = makeRun(8, { currentRoom: 0, selectedRunConditionId });
      const combat = open(run, "medusa");
      return [combat.enemies[0]!.maxHp, combat.enemyDamageScale ?? 1] as const;
    };
    const [usualHp, usualDamage] = fight(null);
    const [hp, damage] = fight("boss_rush");
    expect(hp / usualHp).toBeCloseTo(0.55, 1);
    expect(damage / usualDamage).toBeCloseTo(0.7, 5);
  });
});

describe("merchant of an 8-room floor", () => {
  const rich = { gold: 1000, currentRoom: 3, relicIds: [] };

  it("sells one relic per visit, and anything else after it", () => {
    const first = buyShopItem(makeRun(8, rich), relicOffer(0))!;
    expect(isVisitRelicSold(first)).toBe(true);
    expect(buyShopItem(first, relicOffer(1))).toBeNull();
    expect(
      buyShopItem(first, { id: "hp", type: "max_hp", price: 50 })
    ).not.toBeNull();
    // Another merchant, on this floor or on the next one, sells again.
    for (const next of [{ currentRoom: 4 }, { floor: 2 }]) {
      expect(buyShopItem({ ...first, ...next }, relicOffer(1))).not.toBeNull();
    }
  });

  it("says so before mentioning the price", () => {
    const run = buyShopItem(makeRun(8, { ...rich, gold: 60 }), relicOffer(0))!;
    const state = {
      ...run,
      allySlots: 0,
      visitRelicSold: isVisitRelicSold(run),
    };
    expect(getShopUnavailableReason(state, relicOffer(1))).toBe("relicLimit");
  });

  it("remembers it in the saved run", () => {
    const run = buyShopItem(makeRun(8, rich), relicOffer(0))!;
    const reloaded = RunStateSchema.strict().parse(
      JSON.parse(JSON.stringify(run))
    );
    expect(buyShopItem(reloaded, relicOffer(1))).toBeNull();
  });
});

describe("reward sources slowed down with the floors", () => {
  it("offers three relics in the vault, the same ones after a reload", () => {
    const run = makeRun(8, { currentRoom: 4 });
    const relics = pickVaultRelics(run);
    expect(relics).toHaveLength(3);
    expect(new Set(relics.map((relic) => relic.id)).size).toBe(3);
    expect(pickVaultRelics(structuredClone(run))).toEqual(relics);
    for (const relic of relics) {
      expect(relic.rarity).not.toBe("BOSS");
      expect(run.relicIds).not.toContain(relic.id);
      expect(run.unlockedRelicIds).toContain(relic.id);
    }
    const others = new Set(
      Array.from({ length: 30 }, (_, index) =>
        pickVaultRelics({ ...run, seed: `vault-${index}` })
          .map((relic) => relic.id)
          .join()
      )
    );
    expect(others.size).toBeGreaterThan(20);
  });

  it("sells the vault relics by rarity, still below the merchant", () => {
    expect(
      (["COMMON", "UNCOMMON", "RARE"] as const).map((rarity) =>
        getVaultRelicPrice({ rarity })
      )
    ).toEqual([75, 100, 140]);

    const vault = EVENTS.find((event) => event.id === "forbidden_vault")!;
    // Seeds drawn until the three rarities have been on sale.
    const paid = new Map<string, number>();
    for (let index = 0; index < 60 && paid.size < 3; index++) {
      const run = makeRun(8, {
        currentRoom: 4,
        gold: 140,
        seed: `vault-${index}`,
      });
      for (const relic of pickVaultRelics(run)) {
        const next = applyEventChoice(run, vault, 0, relic.id);
        expect(next.relicIds).toEqual([...run.relicIds, relic.id]);
        expect(next.currentRoom).toBe(5);
        paid.set(relic.rarity, run.gold - next.gold);

        const price = getVaultRelicPrice(relic);
        const poor = { ...run, gold: price - 1 };
        expect(applyEventChoice(poor, vault, 0, relic.id)).toBe(poor);
      }
    }
    expect(Object.fromEntries(paid)).toEqual({
      COMMON: 75,
      UNCOMMON: 100,
      RARE: 140,
    });
  });

  it("sells no relic that the vault does not show", () => {
    const vault = EVENTS.find((event) => event.id === "forbidden_vault")!;
    const run = makeRun(8, { currentRoom: 4, gold: 500 });
    const shown = new Set(pickVaultRelics(run).map((relic) => relic.id));
    const hidden = relicDefinitions.find((relic) => !shown.has(relic.id))!;
    expect(applyEventChoice(run, vault, 0, hidden.id)).toBe(run);
    expect(applyEventChoice(run, vault, 0)).toBe(run);
  });

  it("doubles damage and Block with the Echoing Inkstone, not what feeds the next card", () => {
    const amplified = amplifyEffectsForInkRelic(
      { relicFlags: { echoing_inkstone_owned: true } },
      [
        { type: "DAMAGE", value: 5 },
        { type: "BLOCK", value: 4 },
        { type: "GAIN_STRENGTH", value: 2 },
        { type: "DRAW_CARDS", value: 1 },
        { type: "GAIN_INK", value: 2 },
      ],
      { amplifyAll: true }
    );
    expect(amplified.map((effect) => effect.value)).toEqual([10, 8, 2, 1, 2]);
  });
});

describe("runs started with 16-room floors", () => {
  it("keep them on every floor, whatever the realm or the run condition", () => {
    const run = makeRun(16);
    expect(run.map).toHaveLength(16);
    let next: RunState = { ...run, currentRoom: 15 };
    for (const floor of [2, 3]) {
      next = advanceFloor(next, "VIKING", createRNG(`floor-${floor}`));
      expect(next.floor).toBe(floor);
      expect(next.map).toHaveLength(16);
      next = { ...next, currentRoom: 15 };
    }

    const setup = {
      ...run,
      selectedRunConditionId: null,
      pendingRunConditionChoices: ["single_path"],
    };
    const conditioned = applyRunConditionToRun(
      setup,
      "single_path",
      createRNG("condition"),
      allCardDefinitions
    );
    expect(conditioned.selectedRunConditionId).toBe("single_path");
    expect(conditioned.map).toHaveLength(16);
    expect(
      advanceFloor(conditioned, "GREEK", createRNG("opening")).map
    ).toHaveLength(16);
  });

  it("give back part of the missing HP on 8-room floors, and only there", () => {
    const wounded = { playerCurrentHp: 20, playerMaxHp: 80 };
    const walk = (run: RunState) =>
      advanceFloor(run, "VIKING", createRNG("walk")).playerCurrentHp;
    const shares = getFloorFormat(makeRun(8).map).healBetweenFloors;
    const share = shares[0]!;
    expect(share).toBeGreaterThan(0);
    expect(walk(makeRun(8, { ...wounded, currentRoom: 7 }))).toBe(
      20 + Math.round(60 * share)
    );
    expect(walk(makeRun(16, { ...wounded, currentRoom: 15 }))).toBe(20);
    // From D4 on, nothing is given back.
    expect(shares).toHaveLength(6);
    for (const [level, expected] of shares.entries()) {
      const selectedDifficultyLevel = level;
      expect(
        walk(
          makeRun(8, { ...wounded, currentRoom: 7, selectedDifficultyLevel })
        )
      ).toBe(20 + Math.round(60 * expected));
      expect(expected > 0).toBe(level < 4);
    }
    // Choosing the first realm is not a walk between two floors.
    const opening = makeRun(8, {
      ...wounded,
      floor: 1,
      currentRoom: 0,
      pendingBiomeChoices: ["VIKING", "GREEK"],
    });
    expect(walk(opening)).toBe(20);
  });

  it("start with 8 rooms from now on", () => {
    const run = makeTestRunState();
    expect(run.map).toHaveLength(8);
    expect(advanceFloor(run, "GREEK", createRNG("opening")).map).toHaveLength(
      8
    );
  });

  it("keep their guardians, bosses, merchants and boss resources", () => {
    const run = makeRun(16, { currentRoom: antechamber(16), gold: 1000 });
    for (let index = 0; index < 40; index += 1) {
      expect(isToughGuardian({ ...run, seed: `old-${index}` })).toBe(false);
    }
    expect(guardianHoldsRelic(run)).toBeUndefined();
    expect(guardianRewards(run).relicChoices).toHaveLength(1);

    const d3 = { selectedDifficultyLevel: 3 };
    const boss = open({ ...run, ...d3, currentRoom: 15 }, "the_archivist");
    const soft = open(makeRun(8, { ...d3, currentRoom: 7 }), "the_archivist");
    // 8-room floors take a quarter off, then D3 adds its own share.
    const share = 0.75 * SHORT_FLOOR.tuningByDifficulty[3]!.boss!.hp[0];
    expect(soft.enemies[0]!.maxHp / boss.enemies[0]!.maxHp).toBeCloseTo(share);
    const slime = open({ ...run, selectedDifficultyLevel: 0 }, "ink_slime");
    expect(slime.enemies[0]!.maxHp).toBeLessThan(
      enemyDefs.get("ink_slime")!.maxHp
    );

    const first = buyShopItem(run, relicOffer(0))!;
    expect(buyShopItem(first, relicOffer(1))).not.toBeNull();

    expect(getFloorFormat(run.map).resourcesPerBoss).toEqual([
      4, 6, 8, 9, 11, 13,
    ]);
    expect(getFloorFormat(makeRun(8).map).resourcesPerBoss).toEqual([
      2, 3, 4, 5, 6, 7,
    ]);
  });
});
