/**
 * REJ-02 · Analyse statistique des itinéraires (lecture seule du moteur).
 *
 * Génère un grand nombre de cartes d'étage avec `generateFloorMap` (fonction pure,
 * graines variées) et mesure, à chaque embranchement, si les branches proposées
 * diffèrent réellement en risque (élites, combats), en récompense (élites, événements)
 * ou en accès au marchand / repos / atelier.
 *
 * Usage (depuis la racine du dépôt) :
 *   npx tsx --no-cache docs/passe-nuit-2026-12-22/outils/analyse-itineraires.ts [cartesParConfig] [sortie.json]
 */
import fs from "fs";
import {
  generateFloorMap,
  getPreBossRoomIndexForMap,
} from "../../../src/game/engine/run";
import { createRNG } from "../../../src/game/engine/rng";
import { GAME_CONSTANTS } from "../../../src/game/constants";
import { buildEnemyDefsMap } from "../../../src/game/data";
import type { RoomNode } from "../../../src/game/schemas/run-state";
import type { BiomeType } from "../../../src/game/schemas/enums";

const PER_CONFIG = parseInt(process.argv[2] ?? "300", 10);
const OUT =
  process.argv[3] ?? "docs/passe-nuit-2026-12-22/stats-itineraires.json";
const enemyDefs = buildEnemyDefsMap();

type Support = "MERCHANT" | "HEAL" | "UPGRADE" | "EVENT";
const SUPPORTS: Support[] = ["MERCHANT", "HEAL", "UPGRADE", "EVENT"];

function label(node: RoomNode): string {
  if (node.type === "MERCHANT") return "MERCHANT";
  if (node.type === "SPECIAL") return node.specialType ?? "SPECIAL";
  if (node.type === "PRE_BOSS") return "PRE_BOSS";
  if (node.isElite) return "ELITE";
  return "COMBAT";
}

interface Down {
  minElite: number;
  maxElite: number;
  minCombat: number;
  maxCombat: number;
  minEvent: number;
  maxEvent: number;
  minRest: number;
  maxRest: number; // HEAL+UPGRADE
  can: Set<Support>;
  must: Set<Support>;
  firstMerchantDepthMin: number; // profondeur du premier marchand atteignable (Infinity sinon)
}

function nodeId(node: RoomNode, i: number) {
  return node.nodeId ?? `${node.index}-${i}`;
}

function analyseMap(map: RoomNode[][]) {
  const pre = getPreBossRoomIndexForMap(map);
  const byId = new Map<string, RoomNode>();
  map.forEach((depth) => depth.forEach((n, i) => byId.set(nodeId(n, i), n)));
  const memo = new Map<RoomNode, Down>();
  const down = (node: RoomNode): Down => {
    const cached = memo.get(node);
    if (cached) return cached;
    let res: Down;
    if (node.index >= pre) {
      res = {
        minElite: 0,
        maxElite: 0,
        minCombat: 0,
        maxCombat: 0,
        minEvent: 0,
        maxEvent: 0,
        minRest: 0,
        maxRest: 0,
        can: new Set(),
        must: new Set(),
        firstMerchantDepthMin: Infinity,
      };
    } else {
      const kids = (node.nextNodeIds ?? [])
        .map((id) => byId.get(id))
        .filter((n): n is RoomNode => !!n)
        .map(down);
      const base: Down =
        kids.length === 0
          ? {
              minElite: 0,
              maxElite: 0,
              minCombat: 0,
              maxCombat: 0,
              minEvent: 0,
              maxEvent: 0,
              minRest: 0,
              maxRest: 0,
              can: new Set(),
              must: new Set(),
              firstMerchantDepthMin: Infinity,
            }
          : {
              minElite: Math.min(...kids.map((k) => k.minElite)),
              maxElite: Math.max(...kids.map((k) => k.maxElite)),
              minCombat: Math.min(...kids.map((k) => k.minCombat)),
              maxCombat: Math.max(...kids.map((k) => k.maxCombat)),
              minEvent: Math.min(...kids.map((k) => k.minEvent)),
              maxEvent: Math.max(...kids.map((k) => k.maxEvent)),
              minRest: Math.min(...kids.map((k) => k.minRest)),
              maxRest: Math.max(...kids.map((k) => k.maxRest)),
              can: new Set(kids.flatMap((k) => [...k.can])),
              must: new Set(
                SUPPORTS.filter((s) => kids.every((k) => k.must.has(s)))
              ),
              firstMerchantDepthMin: Math.min(
                ...kids.map((k) => k.firstMerchantDepthMin)
              ),
            };
      const l = label(node);
      const isElite = l === "ELITE" ? 1 : 0;
      const isCombat = l === "COMBAT" || l === "ELITE" ? 1 : 0;
      const isEvent = l === "EVENT" ? 1 : 0;
      const isRest = l === "HEAL" || l === "UPGRADE" ? 1 : 0;
      res = {
        minElite: base.minElite + isElite,
        maxElite: base.maxElite + isElite,
        minCombat: base.minCombat + isCombat,
        maxCombat: base.maxCombat + isCombat,
        minEvent: base.minEvent + isEvent,
        maxEvent: base.maxEvent + isEvent,
        minRest: base.minRest + isRest,
        maxRest: base.maxRest + isRest,
        can: new Set(base.can),
        must: new Set(base.must),
        firstMerchantDepthMin:
          l === "MERCHANT" ? node.index : base.firstMerchantDepthMin,
      };
      if ((SUPPORTS as string[]).includes(l)) {
        res.can.add(l as Support);
        res.must.add(l as Support);
      }
    }
    memo.set(node, res);
    return res;
  };

  const forks: Array<Record<string, unknown>> = [];
  for (const depth of map) {
    for (const node of depth) {
      if (node.index >= pre) continue;
      const kids = (node.nextNodeIds ?? [])
        .map((id) => byId.get(id))
        .filter((n): n is RoomNode => !!n);
      if (kids.length < 2) continue;
      const kd = kids.map(down);
      const labels = kids.map(label);
      const differs = (f: (d: Down) => number) => new Set(kd.map(f)).size > 1;
      const immediateDiff = new Set(labels).size > 1;
      const eliteRangeDiff =
        differs((d) => d.minElite) || differs((d) => d.maxElite);
      const combatRangeDiff =
        differs((d) => d.minCombat) || differs((d) => d.maxCombat);
      const riskDiff =
        eliteRangeDiff ||
        (labels.includes("ELITE") && !labels.every((l) => l === "ELITE"));
      const accessExclusive: Partial<Record<Support, boolean>> = {};
      const accessGuarantee: Partial<Record<Support, boolean>> = {};
      for (const s of SUPPORTS) {
        const can = kd.map((d) => d.can.has(s));
        const must = kd.map((d) => d.must.has(s));
        accessExclusive[s] = can.some(Boolean) && !can.every(Boolean);
        accessGuarantee[s] = must.some(Boolean) && !must.every(Boolean);
      }
      const accessDiff = (["MERCHANT", "HEAL", "UPGRADE"] as Support[]).some(
        (s) => accessExclusive[s]
      );
      const accessSoftDiff = (
        ["MERCHANT", "HEAL", "UPGRADE"] as Support[]
      ).some((s) => accessGuarantee[s]);
      const restRangeDiff =
        differs((d) => d.minRest) || differs((d) => d.maxRest);
      const rewardDiff =
        differs((d) => d.maxElite) ||
        differs((d) => d.minEvent) ||
        differs((d) => d.maxEvent);
      // Les branches mènent-elles exactement aux mêmes salles suivantes ?
      const nextSets = kids.map((k) =>
        [...(k.nextNodeIds ?? [])].sort().join(",")
      );
      const reconverge = new Set(nextSets).size === 1;
      const allCombat = labels.every((l) => l === "COMBAT");
      const groupSizes = allCombat
        ? kids.map((k) => k.enemyIds?.length ?? 0)
        : [];
      const tierSums = allCombat
        ? kids.map((k) =>
            (k.enemyIds ?? []).reduce(
              (s, id) => s + (enemyDefs.get(id)?.tier ?? 1),
              0
            )
          )
        : [];
      const meaningful =
        immediateDiff ||
        riskDiff ||
        accessDiff ||
        accessSoftDiff ||
        rewardDiff ||
        restRangeDiff;
      forks.push({
        depth: node.index,
        out: kids.length,
        labels,
        immediateDiff,
        riskDiff,
        eliteRangeDiff,
        combatRangeDiff,
        accessDiff,
        accessSoftDiff,
        accessExclusive,
        accessGuarantee,
        rewardDiff,
        restRangeDiff,
        reconverge,
        allCombat,
        groupSizeDiff: allCombat && new Set(groupSizes).size > 1,
        tierSumDiff: allCombat && new Set(tierSums).size > 1,
        meaningful,
      });
    }
  }

  // Chemins complets jusqu'au pré-boss
  const start = map[0]?.[0];
  const paths: RoomNode[][] = [];
  const visit = (n: RoomNode, acc: RoomNode[]) => {
    const next = [...acc, n];
    if (n.index >= pre || (n.nextNodeIds?.length ?? 0) === 0) {
      paths.push(next);
      return;
    }
    for (const id of n.nextNodeIds ?? []) {
      const k = byId.get(id);
      if (k) visit(k, next);
    }
  };
  if (start) visit(start, []);
  const forkSet = new Set(forks.map((f) => f));
  void forkSet;
  const forkByNode = new Map<RoomNode, Record<string, unknown>>();
  {
    let i = 0;
    for (const depth of map)
      for (const node of depth) {
        if (node.index >= pre) continue;
        const kids = (node.nextNodeIds ?? []).filter((id) => byId.has(id));
        if (kids.length >= 2) forkByNode.set(node, forks[i++]!);
      }
  }
  const pathStats = paths.map((p) => {
    const before = p.filter((n) => n.index < pre);
    const fs = before.map((n) => forkByNode.get(n)).filter(Boolean) as Array<
      Record<string, boolean>
    >;
    const labels = before.map(label);
    const merchantDepths = before
      .filter((n) => n.type === "MERCHANT")
      .map((n) => n.index);
    return {
      forks: fs.length,
      meaningfulForks: fs.filter((f) => f.meaningful).length,
      riskForks: fs.filter((f) => f.riskDiff).length,
      accessForks: fs.filter((f) => f.accessDiff).length,
      elites: labels.filter((l) => l === "ELITE").length,
      combats: labels.filter((l) => l === "COMBAT" || l === "ELITE").length,
      merchants: merchantDepths.length,
      firstMerchant: merchantDepths[0] ?? null,
      heal: labels.filter((l) => l === "HEAL").length,
      upgrade: labels.filter((l) => l === "UPGRADE").length,
      event: labels.filter((l) => l === "EVENT").length,
      identity:
        SUPPORTS.map((s) => labels.filter((l) => l === s).length).join("/") +
        "|e" +
        labels.filter((l) => l === "ELITE").length,
    };
  });
  return { forks, pathStats, nodes: map.flat().length };
}

interface Cfg {
  difficulty: number;
  floor: number;
  condition: string | null;
}
const configs: Cfg[] = [];
for (const condition of [null, "eventful_routes"])
  for (const difficulty of [0, 2, 5])
    for (const floor of [1, 2, 3])
      configs.push({ difficulty, floor, condition });

const mean = (xs: number[]) =>
  xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0;
const summary: Array<Record<string, unknown>> = [];
const t0 = Date.now();
for (const cfg of configs) {
  let fallback = 0,
    attemptsSum = 0;
  const allForks: Array<Record<string, any>> = [];
  const allPaths: Array<Record<string, any>> = [];
  const pathsPerMap: number[] = [];
  const identitiesPerMap: number[] = [];
  const distinctFirstMerchant: number[] = [];
  for (let i = 0; i < PER_CONFIG; i++) {
    const seed = `rej02-${cfg.condition ?? "std"}-d${cfg.difficulty}-f${cfg.floor}-${i}`;
    const rng = createRNG(seed);
    const biome: BiomeType =
      cfg.floor === 1 && cfg.difficulty === 0
        ? "LIBRARY"
        : rng.pick(GAME_CONSTANTS.AVAILABLE_BIOMES as BiomeType[]);
    const map = generateFloorMap(
      cfg.floor,
      rng,
      biome,
      cfg.condition,
      cfg.difficulty,
      {
        onGenerated: (fb, attempts) => {
          if (fb) fallback++;
          attemptsSum += attempts;
        },
      }
    );
    const { forks, pathStats } = analyseMap(map);
    allForks.push(...forks);
    allPaths.push(...pathStats);
    pathsPerMap.push(pathStats.length);
    identitiesPerMap.push(new Set(pathStats.map((p) => p.identity)).size);
    distinctFirstMerchant.push(
      new Set(pathStats.map((p) => p.firstMerchant)).size
    );
  }
  const n = allForks.length;
  const share = (pred: (f: Record<string, any>) => boolean) => ({
    n: allForks.filter(pred).length,
    total: n,
  });
  const pathShare = (pred: (p: Record<string, any>) => boolean) => ({
    n: allPaths.filter(pred).length,
    total: allPaths.length,
  });
  const row = {
    ...cfg,
    maps: PER_CONFIG,
    fallbackMaps: fallback,
    meanAttempts: attemptsSum / PER_CONFIG,
    meanPathsPerMap: mean(pathsPerMap),
    meanDistinctIdentitiesPerMap: mean(identitiesPerMap),
    forks: n,
    forksPerMap: n / PER_CONFIG,
    forkDepth0: share((f) => f.depth === 0),
    immediateDiff: share((f) => f.immediateDiff),
    riskDiff: share((f) => f.riskDiff),
    combatRangeDiff: share((f) => f.combatRangeDiff),
    rewardDiff: share((f) => f.rewardDiff),
    accessDiff: share((f) => f.accessDiff),
    accessSoftDiff: share((f) => f.accessSoftDiff),
    accessMerchantExclusive: share((f) => f.accessExclusive.MERCHANT),
    accessHealExclusive: share((f) => f.accessExclusive.HEAL),
    accessUpgradeExclusive: share((f) => f.accessExclusive.UPGRADE),
    accessMerchantGuarantee: share((f) => f.accessGuarantee.MERCHANT),
    restRangeDiff: share((f) => f.restRangeDiff),
    meaningful: share((f) => f.meaningful),
    cosmetic: share((f) => !f.meaningful),
    onlyImmediate: share(
      (f) =>
        f.immediateDiff &&
        !f.riskDiff &&
        !f.accessDiff &&
        !f.accessSoftDiff &&
        !f.rewardDiff &&
        !f.restRangeDiff
    ),
    lockIn: share((f) => f.accessDiff || f.eliteRangeDiff),
    startForkMeaningful: share((f) => f.depth === 0 && f.meaningful),
    cosmeticAllCombat: share((f) => !f.meaningful && f.allCombat),
    cosmeticCombatSameSize: share(
      (f) => !f.meaningful && f.allCombat && !f.groupSizeDiff
    ),
    reconvergeImmediately: share((f) => f.reconverge),
    reconvergeAndSameLabel: share((f) => f.reconverge && !f.immediateDiff),
    paths: allPaths.length,
    meanForksPerPath: mean(allPaths.map((p) => p.forks)),
    meanMeaningfulForksPerPath: mean(allPaths.map((p) => p.meaningfulForks)),
    meanRiskForksPerPath: mean(allPaths.map((p) => p.riskForks)),
    meanAccessForksPerPath: mean(allPaths.map((p) => p.accessForks)),
    pathElites: {
      0: pathShare((p) => p.elites === 0),
      1: pathShare((p) => p.elites === 1),
      2: pathShare((p) => p.elites >= 2),
    },
    pathMerchants: {
      0: pathShare((p) => p.merchants === 0),
      1: pathShare((p) => p.merchants === 1),
      2: pathShare((p) => p.merchants >= 2),
    },
    firstMerchantAt8: pathShare((p) => p.firstMerchant === 8),
    firstMerchantBefore8: pathShare(
      (p) => p.firstMerchant !== null && p.firstMerchant < 8
    ),
    pathNoHeal: pathShare((p) => p.heal === 0),
    pathNoUpgrade: pathShare((p) => p.upgrade === 0),
    pathNoHealNoUpgrade: pathShare((p) => p.heal === 0 && p.upgrade === 0),
    meanCombatsPerPath: mean(allPaths.map((p) => p.combats)),
    meanDistinctFirstMerchantDepths: mean(distinctFirstMerchant),
    forksByDepth: Object.fromEntries(
      Array.from({ length: 14 }, (_, d) => {
        const fd = allForks.filter((f) => f.depth === d);
        return [
          d,
          {
            forks: fd.length,
            meaningful: fd.filter((f) => f.meaningful).length,
            risk: fd.filter((f) => f.riskDiff).length,
            access: fd.filter((f) => f.accessDiff).length,
          },
        ];
      })
    ),
  };
  summary.push(row);
  const p = (x: { n: number; total: number }) =>
    `${x.n}/${x.total} (${x.total ? ((100 * x.n) / x.total).toFixed(1) : "—"} %)`;
  console.log(
    `${cfg.condition ?? "standard"} D${cfg.difficulty} étage ${cfg.floor} — ${PER_CONFIG} cartes, repli ${fallback}, ${row.forksPerMap.toFixed(2)} embranchements/carte, ${row.meanPathsPerMap.toFixed(1)} chemins/carte\n` +
      `  embranchements utiles ${p(row.meaningful)} | risque ${p(row.riskDiff)} | accès exclusif M/R/A ${p(row.accessDiff)} (marchand ${p(row.accessMerchantExclusive)}) | cosmétiques ${p(row.cosmetic)} (combat/combat même taille ${p(row.cosmeticCombatSameSize)})\n` +
      `  par chemin : ${row.meanForksPerPath.toFixed(2)} embranchements, ${row.meanMeaningfulForksPerPath.toFixed(2)} utiles, ${row.meanRiskForksPerPath.toFixed(2)} risque, ${row.meanAccessForksPerPath.toFixed(2)} accès | 1er marchand en 8 : ${p(row.firstMerchantAt8)} | sans marchand ${p(row.pathMerchants[0])} | sans repos ni atelier ${p(row.pathNoHealNoUpgrade)}`
  );
}
fs.writeFileSync(
  OUT,
  JSON.stringify(
    { perConfig: PER_CONFIG, generatedAt: new Date().toISOString(), summary },
    null,
    2
  )
);
console.log(`\n${((Date.now() - t0) / 1000).toFixed(1)} s · ${OUT}`);
