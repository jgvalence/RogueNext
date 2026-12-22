/**
 * Analyse des traces produites par sim-traces.ts (BAL-05, REJ-03, REL-01).
 *
 * Usage (racine du dépôt) :
 *   npx tsx --no-cache docs/passe-nuit-2026-12-22/outils/analyse-traces.ts docs/passe-nuit-2026-12-22/stats-sim-*.json
 *
 * Toutes les proportions sont imprimées avec leur dénominateur.
 */
import fs from "fs";
import path from "path";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Any = any;

const files = process.argv.slice(2).filter((f) => f.endsWith(".json"));
interface Series {
  name: string;
  difficulty: number;
  hero: string;
  build: string;
  meta: string;
  traces: Any[];
}
const series: Series[] = files.map((f) => {
  const j = JSON.parse(fs.readFileSync(f, "utf8"));
  return {
    name: path.basename(f).replace(/^stats-sim-|\.json$/g, ""),
    difficulty: j.config.difficulty,
    hero: j.config.character,
    build: j.config.buildType,
    meta: j.config.metaPreset + (j.config.fullCollection ? "+collection" : ""),
    traces: j.traces,
  };
});

const pct = (n: number, d: number) =>
  d === 0 ? "—" : `${((100 * n) / d).toFixed(1)} %`;
const frac = (n: number, d: number) => `${n}/${d} (${pct(n, d)})`;
const mean = (xs: number[]) =>
  xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN;
const f1 = (x: number) => (Number.isFinite(x) ? x.toFixed(1) : "—");
const median = (xs: number[]) => {
  if (!xs.length) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)]!;
};
const quant = (xs: number[], q: number) => {
  if (!xs.length) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.floor(q * s.length))]!;
};
const out: string[] = [];
const log = (s = "") => {
  out.push(s);
  console.log(s);
};

function table(header: string[], rows: (string | number)[][]) {
  log(`| ${header.join(" | ")} |`);
  log(`| ${header.map((_, i) => (i === 0 ? "---" : "---:")).join(" | ")} |`);
  for (const r of rows) log(`| ${r.join(" | ")} |`);
  log();
}

const groups: Array<{ label: string; ss: Series[] }> = [];
for (const d of [...new Set(series.map((s) => s.difficulty))].sort()) {
  const strong = series.filter(
    (s) => s.difficulty === d && s.meta === "strong"
  );
  if (strong.length)
    groups.push({
      label: `D${d} · méta strong (${strong.map((s) => s.name).join(", ")})`,
      ss: strong,
    });
  const other = series.filter((s) => s.difficulty === d && s.meta !== "strong");
  if (other.length)
    groups.push({
      label: `D${d} · ${[...new Set(other.map((s) => s.meta))].join("/")} (${other.map((s) => s.name).join(", ")})`,
      ss: other,
    });
}

// ─── Synthèse des séries ─────────────────────────────────────────────────────
log("# Analyse des traces simulées");
log();
log("## Séries");
table(
  [
    "Série",
    "Victoires",
    "Morts ét. 1",
    "Morts ét. 2",
    "Morts ét. 3",
    "Combats/partie",
    "Tours/partie",
  ],
  series.map((s) => {
    const t = s.traces;
    const w = t.filter((x: Any) => x.won).length;
    const df = (f: number) =>
      t.filter((x: Any) => !x.won && x.defeatedAtFloor === f).length;
    return [
      s.name,
      frac(w, t.length),
      df(1),
      df(2),
      df(3),
      f1(mean(t.map((x: Any) => x.combats.length))),
      f1(
        mean(
          t.map((x: Any) =>
            x.combats.reduce((a: number, c: Any) => a + c.turns, 0)
          )
        )
      ),
    ];
  })
);

// ─── BAL-05 ─────────────────────────────────────────────────────────────────
log("## BAL-05 · Rencontres ordinaires par taille de groupe");
for (const g of groups) {
  const combats: Any[] = g.ss.flatMap((s) =>
    s.traces.flatMap((t: Any) =>
      t.combats.map((c: Any) => ({ ...c, series: s.name }))
    )
  );
  log(`### ${g.label}`);
  log();
  for (const floor of [1, 2, 3, 0]) {
    const pool = combats.filter(
      (c) => c.kind === "ordinary" && (floor === 0 || c.floor === floor)
    );
    if (!pool.length) continue;
    log(
      `**${floor === 0 ? "Tous étages" : `Étage ${floor}`}** — salles ordinaires`
    );
    log();
    table(
      [
        "Taille",
        "Rencontres",
        "Morts",
        "Morts / rencontre",
        "Part des morts ordinaires",
        "Perte PV moy. (% PV max)",
        "Perte T1 moy.",
        "Annoncé T1 (brut)",
        "Min. inévitable T1",
        "T1 inévitable > 0",
        "Attaquants T1 moy.",
        "Tours moy.",
        "Actions avant mort (moy.)",
      ],
      [1, 2, 3, 4].map((size) => {
        const p = pool.filter((c) => c.size === size);
        const deaths = p.filter((c) => !c.won);
        const allDeaths = pool.filter((c) => !c.won).length;
        return [
          size === 1
            ? "Solo"
            : size === 2
              ? "Duo"
              : size === 3
                ? "Trio"
                : "Quatuor",
          p.length,
          deaths.length,
          pct(deaths.length, p.length),
          pct(deaths.length, allDeaths),
          `${f1(mean(p.map((c) => c.startHp - c.endHp)))} (${f1(mean(p.map((c) => (100 * (c.startHp - c.endHp)) / c.maxHp)))} %)`,
          f1(mean(p.map((c) => c.hpLossPerTurn[0] ?? 0))),
          f1(mean(p.map((c) => c.opening.announcedTotal))),
          f1(mean(p.map((c) => c.opening.minUnavoidable))),
          frac(p.filter((c) => c.opening.minUnavoidable > 0).length, p.length),
          f1(mean(p.map((c) => c.opening.attackersT1))),
          f1(mean(p.map((c) => c.turns))),
          deaths.length
            ? f1(mean(deaths.map((c) => c.cardsPlayed + c.powersUsed))) +
              ` (${f1(mean(deaths.map((c) => c.turns)))} t.)`
            : "—",
        ];
      })
    );
  }
  // Intentions du premier tour
  const ord = combats.filter((c) => c.kind === "ordinary");
  const cats: Record<string, number> = {};
  let totalIntents = 0;
  for (const c of ord)
    for (const i of c.opening.intents) {
      const k = i.category.startsWith("AUTRE") ? "AUTRE" : i.category;
      cats[k] = (cats[k] ?? 0) + 1;
      totalIntents++;
    }
  log(
    `Intentions du premier tour (salles ordinaires, ${totalIntents} ennemis) : ` +
      Object.entries(cats)
        .map(([k, v]) => `${k} ${frac(v, totalIntents)}`)
        .join(" · ")
  );
  log();
  const bySizeAllAttack = [2, 3, 4].map((size) => {
    const p = ord.filter((c) => c.size === size);
    return `${size} ennemis : tous attaquent au T1 ${frac(p.filter((c) => c.opening.attackersT1 === size).length, p.length)}`;
  });
  log(
    "Groupes dont tous les membres attaquent au tour 1 : " +
      bySizeAllAttack.join(" · ")
  );
  log();
  const searchOk = ord.filter((c) => c.opening.searchComplete).length;
  log(
    `Recherche du minimum inévitable complète : ${frac(searchOk, ord.length)} (sinon borne haute).`
  );
  const gap = ord.map(
    (c) => (c.hpLossPerTurn[0] ?? 0) - c.opening.minUnavoidable
  );
  log(
    `Écart pilote − minimum au T1 (PV) : moyenne ${f1(mean(gap))}, médiane ${f1(median(gap))}, p90 ${f1(quant(gap, 0.9))}. (La perte du pilote inclut les effets de fin de tour et les choix de préparation ; le minimum ignore les pouvoirs d'Encre et potions.)`
  );
  log();
  // Diversité des compositions
  for (const floor of [1, 2, 3]) {
    const p = ord.filter((c) => c.floor === floor);
    if (!p.length) continue;
    const comp: Record<string, { n: number; deaths: number }> = {};
    for (const c of p) {
      const k = [...c.enemyIds].sort().join("+");
      const e = (comp[k] ??= { n: 0, deaths: 0 });
      e.n++;
      if (!c.won) e.deaths++;
    }
    const entries = Object.entries(comp).sort((a, b) => b[1].n - a[1].n);
    const lethal = Object.entries(comp)
      .filter(([, v]) => v.deaths > 0)
      .sort((a, b) => b[1].deaths - a[1].deaths)
      .slice(0, 5);
    log(
      `Étage ${floor} : ${entries.length} compositions distinctes pour ${p.length} rencontres ; la plus fréquente ${entries[0]![0]} (${entries[0]![1].n}). Plus meurtrières : ${lethal.map(([k, v]) => `${k} ${v.deaths}/${v.n}`).join(" ; ") || "aucune"}`
    );
  }
  log();
  // Élites / pré-boss / boss pour comparaison
  table(
    [
      "Type",
      "Rencontres",
      "Morts",
      "Morts / rencontre",
      "Perte PV moy.",
      "Tours moy.",
    ],
    ["elite", "preboss", "boss"].map((k) => {
      const p = combats.filter((c) => c.kind === k);
      return [
        k,
        p.length,
        p.filter((c) => !c.won).length,
        pct(p.filter((c) => !c.won).length, p.length),
        f1(mean(p.map((c) => c.startHp - c.endHp))),
        f1(mean(p.map((c) => c.turns))),
      ];
    })
  );
  // Par héros
  table(
    [
      "Série",
      "Ordinaires",
      "Morts ordinaires",
      "Duo morts/renc.",
      "Trio morts/renc.",
      "Quatuor morts/renc.",
      "Min. inévitable T1 moy. (quatuor)",
    ],
    g.ss.map((s) => {
      const c = s.traces
        .flatMap((t: Any) => t.combats)
        .filter((c: Any) => c.kind === "ordinary");
      const r = (size: number) => {
        const p = c.filter((x: Any) => x.size === size);
        return frac(p.filter((x: Any) => !x.won).length, p.length);
      };
      return [
        s.name,
        c.length,
        c.filter((x: Any) => !x.won).length,
        r(2),
        r(3),
        r(4),
        f1(
          mean(
            c
              .filter((x: Any) => x.size === 4)
              .map((x: Any) => x.opening.minUnavoidable)
          )
        ),
      ];
    })
  );
}

// ─── REJ-03 ─────────────────────────────────────────────────────────────────
log("## REJ-03 · Rythme et longueur");
for (const g of groups) {
  log(`### ${g.label}`);
  log();
  const traces: Any[] = g.ss.flatMap((s) =>
    s.traces.map((t: Any) => ({ ...t, series: s.name }))
  );
  table(
    [
      "Étage",
      "Parties présentes",
      "Combats/partie (ord.+élite+boss)",
      "Tours/partie",
      "Tours/combat ord.",
      "Tours/combat élite",
      "Tours/boss",
      "Deck en fin d'étage (survivants)",
    ],
    [1, 2, 3].map((floor) => {
      const present = traces.filter((t) =>
        t.combats.some((c: Any) => c.floor === floor)
      );
      const cs = present.flatMap((t) =>
        t.combats.filter((c: Any) => c.floor === floor)
      );
      const ends = traces.flatMap((t) =>
        t.floorEnds.filter((e: Any) => e.floor === floor)
      );
      return [
        floor,
        present.length,
        f1(cs.length / Math.max(1, present.length)),
        f1(
          cs.reduce((a: number, c: Any) => a + c.turns, 0) /
            Math.max(1, present.length)
        ),
        f1(
          mean(
            cs
              .filter((c: Any) => c.kind === "ordinary")
              .map((c: Any) => c.turns)
          )
        ),
        f1(
          mean(
            cs
              .filter((c: Any) => c.kind === "elite" || c.kind === "preboss")
              .map((c: Any) => c.turns)
          )
        ),
        f1(
          mean(
            cs.filter((c: Any) => c.kind === "boss").map((c: Any) => c.turns)
          )
        ),
        `${f1(mean(ends.map((e: Any) => e.deckSize)))} (n=${ends.length})`,
      ];
    })
  );
  const wins = traces.filter((t) => t.won),
    losses = traces.filter((t) => !t.won);
  const totTurns = (t: Any) =>
    t.combats.reduce((a: number, c: Any) => a + c.turns, 0);
  log(
    `Deck final : victoires ${f1(mean(wins.map((t) => t.finalDeckSize)))} cartes (n=${wins.length}), défaites ${f1(mean(losses.map((t) => t.finalDeckSize)))} (n=${losses.length}). Tours totaux : victoires médiane ${f1(median(wins.map(totTurns)))} [p10 ${f1(quant(wins.map(totTurns), 0.1))} · p90 ${f1(quant(wins.map(totTurns), 0.9))}], défaites médiane ${f1(median(losses.map(totTurns)))}.`
  );
  const rewards = traces.flatMap((t) => t.cardRewards);
  const refused = rewards.filter((r: Any) => r.picked === null);
  log(
    `Récompenses de cartes : ${rewards.length} offres, ${rewards.length - refused.length} prises, ${refused.length} refusées (${[...new Set(refused.map((r: Any) => r.reason))].join(", ") || "—"}). Retraits : ${traces.reduce((a, t) => a + t.purges.length, 0)} (marchand, uniquement Statut/Malédiction) sur ${traces.length} parties. Taille moyenne d'une offre : ${f1(mean(rewards.map((r: Any) => r.offered.length)))}.`
  );
  log();
  // Combats gagnés d'avance qui s'éternisent
  const ordWon = traces.flatMap((t) =>
    t.combats.filter((c: Any) => c.kind === "ordinary" && c.won)
  );
  const longSafe = ordWon.filter(
    (c: Any) => c.turns >= 6 && c.startHp - c.endHp <= 0.1 * c.maxHp
  );
  const tailTurns = (c: Any) => {
    let k = 0;
    for (
      let i = c.hpLossPerTurn.length - 1;
      i >= 0 && c.hpLossPerTurn[i] === 0;
      i--
    )
      k++;
    return k;
  };
  const totalOrdTurns = ordWon.reduce((a: number, c: Any) => a + c.turns, 0);
  const tail = ordWon.reduce(
    (a: number, c: Any) => a + Math.max(0, tailTurns(c) - 1),
    0
  );
  log(
    `Combats ordinaires gagnés : ${ordWon.length}. ≥ 6 tours avec ≤ 10 % des PV max perdus : ${frac(longSafe.length, ordWon.length)} ; ces combats représentent ${frac(
      longSafe.reduce((a: number, c: Any) => a + c.turns, 0),
      totalOrdTurns
    )} des tours ordinaires gagnés.`
  );
  log(
    `Tours « sans enjeu » en fin de combat ordinaire gagné (tours finaux consécutifs sans perte de PV, hors tour du coup final) : ${frac(tail, totalOrdTurns)} des tours.`
  );
  const bySize = [1, 2, 3, 4].map((s) => {
    const p = ordWon.filter((c: Any) => c.size === s);
    return `${s} : ${frac(p.filter((c: Any) => c.turns >= 6 && c.startHp - c.endHp <= 0.1 * c.maxHp).length, p.length)}`;
  });
  log(`Combats longs et sûrs par taille de groupe : ${bySize.join(" · ")}`);
  const examples = [...longSafe]
    .sort((a: Any, b: Any) => b.turns - a.turns)
    .slice(0, 5);
  log(
    `Exemples les plus longs : ${examples.map((c: Any) => `ét.${c.floor} salle ${c.room} [${c.enemyIds.join("+")}] ${c.turns} tours, −${c.startHp - c.endHp} PV, ${c.cardsPlayed} cartes, PV ennemis/tour ${c.enemyHpPerTurn.slice(0, 8).join(">")}`).join(" ; ")}`
  );
  const bosses = traces.flatMap((t) =>
    t.combats.filter((c: Any) => c.kind === "boss" && c.won)
  );
  log(
    `Boss gagnés : ${bosses.length}, tours médiane ${f1(median(bosses.map((c: Any) => c.turns)))}, p90 ${f1(
      quant(
        bosses.map((c: Any) => c.turns),
        0.9
      )
    )}, perte PV moyenne ${f1(mean(bosses.map((c: Any) => c.startHp - c.endHp)))}.`
  );
  log();
  // Trois parties types
  const shortWin = [...wins].sort((a, b) => totTurns(a) - totTurns(b))[0];
  const longWin = [...wins].sort((a, b) => totTurns(b) - totTurns(a))[0];
  const lateLoss = [...losses]
    .filter((t) => t.defeatedAtFloor === 3)
    .sort((a, b) => totTurns(b) - totTurns(a))[0];
  for (const [label, t] of [
    ["Victoire courte", shortWin],
    ["Victoire longue", longWin],
    ["Défaite tardive", lateLoss],
  ] as const) {
    if (!t) {
      log(`- ${label} : aucune`);
      continue;
    }
    const perFloor = [1, 2, 3]
      .map((f) => {
        const cs = t.combats.filter((c: Any) => c.floor === f);
        return `ét.${f} ${cs.length} comb./${cs.reduce((a: number, c: Any) => a + c.turns, 0)} t.`;
      })
      .join(", ");
    const last = t.combats.at(-1);
    log(
      `- ${label} — ${t.series} graine ${t.seed} : ${totTurns(t)} tours, ${t.combats.length} combats (${perFloor}), deck final ${t.finalDeckSize}, ${t.finalRelicIds.length} reliques, ${t.cardRewards.filter((r: Any) => r.picked).length} cartes prises. Dernier combat : ${last.kind} [${last.enemyIds.join("+")}] ${last.turns} tours, PV ${last.startHp}→${last.endHp}.`
    );
  }
  log();
}

// ─── REJ-02 (partie simulée) : choix de route du pilote ─────────────────────
log(
  "## REJ-02 · Embranchements rencontrés par le pilote (choix uniforme au hasard)"
);
{
  const traces = series.flatMap((s) => s.traces);
  const rc = traces.flatMap((t: Any) => t.routeChoices);
  const sameAll = rc.filter((r: Any) => new Set(r.options).size === 1);
  log(
    `${rc.length} embranchements rencontrés (≥ 2 salles accessibles) sur ${traces.length} parties ; options toutes du même type : ${frac(sameAll.length, rc.length)} (dont combat/combat ${sameAll.filter((r: Any) => r.options[0] === "COMBAT").length}).`
  );
  const merch = traces.flatMap((t: Any) =>
    t.rooms.filter((r: Any) => r.type === "MERCHANT")
  );
  log(
    `Marchands visités : ${merch.length} ; profondeur : ${JSON.stringify(Object.fromEntries(Object.entries(merch.reduce((a: Any, r: Any) => ((a[r.room] = (a[r.room] ?? 0) + 1), a), {}))))}.`
  );
  log();
}

// ─── REL-01 ─────────────────────────────────────────────────────────────────
const TARGETS = [
  "bookmark",
  "spectral_inkwell",
  "arcane_reservoir",
  "energy_crystal",
  "philosophers_tome",
  "eternal_flow",
];
log("## REL-01 · Reliques examinées");
for (const g of [...groups, { label: "Toutes séries", ss: series }]) {
  const traces: Any[] = g.ss.flatMap((s) => s.traces);
  log(`### ${g.label} — ${traces.length} parties`);
  log();
  table(
    [
      "Relique",
      "Parties où offerte",
      "Offres (É/B/M)",
      "Prise quand offerte",
      "M : abordable non prise",
      "Détenue en fin",
      "Étage d'obtention (1/2/3)",
      "Vict. si détenue fin ét.1",
      "Vict. sans, fin ét.1",
      "Vict. si détenue fin ét.2",
      "Vict. sans, fin ét.2",
    ],
    TARGETS.map((id) => {
      const offers = traces.flatMap((t) =>
        t.relicOffers.filter((o: Any) => o.offered.includes(id))
      );
      const bySrc = (s: string) =>
        offers.filter((o: Any) => o.source === s).length;
      const taken = offers.filter((o: Any) => o.taken === id).length;
      const merchAffNot = offers.filter(
        (o: Any) =>
          o.source === "MERCHANT" &&
          o.affordable?.includes(id) &&
          o.taken !== id
      ).length;
      const runsOffered = traces.filter((t) =>
        t.relicOffers.some((o: Any) => o.offered.includes(id))
      ).length;
      const held = traces.filter((t) => t.finalRelicIds.includes(id)).length;
      const acq = traces.flatMap((t) =>
        t.relicAcquisitions.filter((a: Any) => a.relicId === id)
      );
      const stage = (f: number) => {
        const alive = traces.filter((t) =>
          t.floorEnds.some((e: Any) => e.floor === f)
        );
        const w = alive.filter((t) =>
          t.floorEnds.find((e: Any) => e.floor === f).relicIds.includes(id)
        );
        const wo = alive.filter(
          (t) =>
            !t.floorEnds.find((e: Any) => e.floor === f).relicIds.includes(id)
        );
        return [
          frac(w.filter((t) => t.won).length, w.length),
          frac(wo.filter((t) => t.won).length, wo.length),
        ];
      };
      const [w1, wo1] = stage(1),
        [w2, wo2] = stage(2);
      return [
        id,
        runsOffered,
        `${bySrc("ELITE")}/${bySrc("BOSS")}/${bySrc("MERCHANT")}`,
        frac(taken, offers.length),
        merchAffNot,
        held,
        [1, 2, 3]
          .map((f) => acq.filter((a: Any) => a.floor === f).length)
          .join("/"),
        w1!,
        wo1!,
        w2!,
        wo2!,
      ];
    })
  );
}
// Classement général : reliques les plus prises et écart de victoire au même stade
{
  log(
    "### Toutes reliques, toutes séries : écart de victoire au même stade (fin d'étage 2, n ≥ 12 détenteurs)"
  );
  log();
  const traces: Any[] = series.flatMap((s) => s.traces);
  const alive2 = traces.filter((t) =>
    t.floorEnds.some((e: Any) => e.floor === 2)
  );
  const ids = [
    ...new Set(
      alive2.flatMap(
        (t) => t.floorEnds.find((e: Any) => e.floor === 2).relicIds
      )
    ),
  ] as string[];
  const rows = ids
    .map((id) => {
      const w = alive2.filter((t) =>
        t.floorEnds.find((e: Any) => e.floor === 2).relicIds.includes(id)
      );
      const wo = alive2.filter(
        (t) =>
          !t.floorEnds.find((e: Any) => e.floor === 2).relicIds.includes(id)
      );
      const rw = w.filter((t) => t.won).length / Math.max(1, w.length),
        rwo = wo.filter((t) => t.won).length / Math.max(1, wo.length);
      return { id, n: w.length, rw, rwo, d: rw - rwo, w, wo };
    })
    .filter((r) => r.n >= 12)
    .sort((a, b) => b.d - a.d);
  table(
    [
      "Relique",
      "Détenteurs vivants fin ét.2",
      "Victoires avec",
      "Victoires sans",
      "Écart (points)",
    ],
    rows
      .slice(0, 12)
      .concat(rows.slice(-5))
      .map((r) => [
        r.id,
        r.n,
        frac(r.w.filter((t: Any) => t.won).length, r.w.length),
        frac(r.wo.filter((t: Any) => t.won).length, r.wo.length),
        (100 * r.d).toFixed(1),
      ])
  );
  // Prises les plus fréquentes
  const takeCount: Record<string, { offered: number; taken: number }> = {};
  for (const t of traces)
    for (const o of t.relicOffers)
      for (const id of o.offered) {
        const e = (takeCount[id] ??= { offered: 0, taken: 0 });
        e.offered++;
        if (o.taken === id) e.taken++;
      }
  const top = Object.entries(takeCount)
    .filter(([, v]) => v.offered >= 10)
    .sort((a, b) => b[1].taken / b[1].offered - a[1].taken / a[1].offered)
    .slice(0, 12);
  log(
    "Taux de prise quand offerte (≥ 10 offres) : " +
      top.map(([k, v]) => `${k} ${frac(v.taken, v.offered)}`).join(" · ")
  );
  log();
  // Combats du 3e étage avec et sans relique cible
  for (const id of TARGETS) {
    const cs = traces.flatMap((t) =>
      t.combats.filter(
        (c: Any) =>
          c.floor === 3 && (c.kind === "ordinary" || c.kind === "boss")
      )
    );
    const w = cs.filter((c: Any) => c.relicIds.includes(id)),
      wo = cs.filter((c: Any) => !c.relicIds.includes(id));
    if (w.length < 5) continue;
    const bossW = w.filter((c: Any) => c.kind === "boss"),
      bossWo = wo.filter((c: Any) => c.kind === "boss");
    log(
      `- ${id} — étage 3 : perte PV moyenne par combat ordinaire ${f1(mean(w.filter((c: Any) => c.kind === "ordinary").map((c: Any) => c.startHp - c.endHp)))} avec (n=${w.filter((c: Any) => c.kind === "ordinary").length}) vs ${f1(mean(wo.filter((c: Any) => c.kind === "ordinary").map((c: Any) => c.startHp - c.endHp)))} sans ; boss final gagné ${frac(bossW.filter((c: Any) => c.won).length, bossW.length)} avec vs ${frac(bossWo.filter((c: Any) => c.won).length, bossWo.length)} sans ; tours/boss ${f1(mean(bossW.map((c: Any) => c.turns)))} vs ${f1(mean(bossWo.map((c: Any) => c.turns)))}.`
    );
  }
  log();
}

const outPath = process.env.ANALYSE_OUT;
if (outPath) fs.writeFileSync(outPath, out.join("\n"));
