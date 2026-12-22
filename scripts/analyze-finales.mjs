// BAL-04c — Classe les finales issues de scripts/trace-finale.ts.
// Usage : node scripts/analyze-finales.mjs fichier1.json [fichier2.json ...]
// Chaque finale reçoit des marqueurs (plusieurs possibles) et, si elle est
// perdue, une cause principale selon l'ordre chronologique ci-dessous.
import fs from "fs";

const PAYOFFS = ["oral_history", "obsidian_ward", "apollos_archive", "necronomicon_page"];
const isPayoff = (id) => PAYOFFS.some((p) => id.startsWith(p));

function flagsOf(run) {
  const f = run.final;
  const trace = f.trace;
  const deckPayoffs = f.deck.filter(isPayoff);
  const handIds = trace.flatMap((t) => [...t.start.hand, ...(t.end?.hand ?? [])].map((c) => c.id));
  const plays = trace.flatMap((t) => t.actions.filter((a) => a.payoffBonus != null).map((a) => ({ ...a, turn: t.turn })));
  const seen = handIds.some(isPayoff) || plays.length > 0;
  const missed = plays.filter((a) => a.missedChain);
  const noBonus = plays.filter((a) => a.payoffBonus === 0);
  const withBonus = plays.filter((a) => a.payoffBonus > 0);
  const last = trace.at(-1);
  const lethal = last && !f.outcome.won
    ? {
        turn: last.turn,
        hp: last.start.hp,
        blockAtPass: last.end?.block ?? null,
        visibleAtPass: last.end?.incoming?.total ?? null,
        counterDamage: last.challengeAtPass?.counterDamage ?? 0,
        stalemate: f.outcome.turns >= 60,
      }
    : null;
  const chainsUnaffordable = trace.some((t) => t.chains.length > 0 && !t.chains.some((c) => c.affordable));
  return {
    lowHp: f.entryHp <= f.maxHp * 0.5,
    noPayoff: deckPayoffs.length === 0,
    neverOffered: run.payoffOffers.offered === 0,
    neverDrawn: deckPayoffs.length > 0 && !seen,
    missedPrep: missed.length > 0,
    prepWins: !!f.replays?.prep?.won && !f.outcome.won,
    attackWins: !!f.replays?.attack?.won && !f.outcome.won,
    defiWins: !!f.replays?.defi?.won && !f.outcome.won,
    challengeFailed: trace[0]?.challengeAtPass?.prevented === false,
    setupCost: seen && (chainsUnaffordable || (noBonus.length > 0 && missed.length === 0)),
    deckPayoffs: deckPayoffs.length,
    plays: plays.length,
    withBonus: withBonus.length,
    missed: missed.length,
    lethal,
    turn1BossDamage: trace[0]?.bossDamageThisTurn ?? 0,
    counterGuard: trace[1]?.start?.challenge?.counterGuard ?? 0,
    counterAtPass: trace[1]?.challengeAtPass?.counterDamage ?? 0,
    prevented: trace[0]?.challengeAtPass?.prevented ?? null,
  };
}

function primaryCause(fl) {
  if (fl.lowHp) return "PV perdus avant la finale";
  if (fl.noPayoff) return fl.neverOffered ? "absence d'offre" : "offre écartée par le pilote";
  if (fl.neverDrawn) return "attaque jamais piochée";
  // Un enchaînement manqué n'est retenu comme cause que si le rejeu « prep » gagne.
  if (fl.prepWins) return "préparation non reconnue par le pilote";
  if (fl.setupCost) return "coût d'installation";
  if (fl.lethal?.stalemate) return "combat trop long (60 tours)";
  return "riposte impossible à absorber";
}

const rows = [];
for (const path of process.argv.slice(2)) {
  const data = JSON.parse(fs.readFileSync(path, "utf8"));
  for (const run of data.runs) {
    if (!run.final) continue;
    const fl = flagsOf(run);
    rows.push({
      file: path.split(/[\\/]/).at(-1),
      build: data.config.buildType,
      index: run.index,
      boss: run.final.bossId,
      won: run.final.outcome.won,
      entry: `${run.final.entryHp}/${run.final.maxHp}`,
      bossLeft: `${run.final.outcome.bossHpLeft}/${run.final.outcome.bossMaxHp}`,
      turns: run.final.outcome.turns,
      cause: run.final.outcome.won ? "" : primaryCause(fl),
      replays: run.final.replays ?? null,
      ...fl,
    });
  }
}

const by = (key) => {
  const groups = {};
  for (const r of rows) (groups[key(r)] ??= []).push(r);
  return groups;
};
const pct = (a, b) => (b ? `${((100 * a) / b).toFixed(0)} %` : "—");

console.log("\n## Finales par voie et par boss (gagnées / atteintes)");
for (const [k, list] of Object.entries(by((r) => `${r.build} · ${r.boss}`)).sort()) {
  console.log(`${k.padEnd(40)} ${list.filter((r) => r.won).length}/${list.length}`);
}
console.log("\n## Marqueurs : finales atteintes avec le marqueur → gagnées");
for (const flag of ["lowHp", "noPayoff", "neverDrawn", "missedPrep", "setupCost", "challengeFailed"]) {
  for (const build of [...new Set(rows.map((r) => r.build))]) {
    const list = rows.filter((r) => r.build === build && r[flag]);
    const all = rows.filter((r) => r.build === build);
    console.log(
      `${build.padEnd(8)} ${flag.padEnd(11)} ${String(list.length).padStart(3)} finales sur ${all.length}, gagnées ${list.filter((r) => r.won).length} (${pct(list.filter((r) => r.won).length, list.length)})` +
        ` · sans le marqueur ${all.filter((r) => !r[flag] && r.won).length}/${all.filter((r) => !r[flag]).length}`
    );
  }
}
console.log("\n## Cause principale des finales perdues");
for (const [k, list] of Object.entries(by((r) => `${r.build}`))) {
  const lost = list.filter((r) => !r.won);
  const causes = {};
  for (const r of lost) causes[r.cause] = (causes[r.cause] ?? 0) + 1;
  console.log(`${k} : ${lost.length} perdues sur ${list.length} atteintes →`, causes);
}
console.log("\n## Rejeu de la finale depuis l'entrée (même état, même RNG)");
// Toutes les finales rejouées de la voie, quel que soit le lot (fichier) d'origine.
for (const [k, list] of Object.entries(by((r) => r.build))) {
  const finals = list.filter((r) => r.replays?.base);
  const count = (policy) => finals.filter((r) => r.replays[policy]?.won).length;
  const flips = (policy) => ({
    gagne: finals.filter((r) => !r.replays.base.won && r.replays[policy]?.won).map((r) => r.index),
    perd: finals.filter((r) => r.replays.base.won && !r.replays[policy]?.won).map((r) => r.index),
  });
  console.log(`${k} : base ${count("base")}/${finals.length} · ` + ["attack", "prep", "defi"].map((p) => `${p} ${count(p)} ${JSON.stringify(flips(p))}`).join(" · "));
}
console.log("\n## Détail des finales perdues");
for (const r of rows.filter((r) => !r.won)) {
  console.log(
    `${r.build} #${r.index} ${r.boss} entrée ${r.entry} boss restant ${r.bossLeft} T${r.turns} · payoffs deck ${r.deckPayoffs} joués ${r.plays} (bonus ${r.withBonus}, manqués ${r.missed})` +
      ` · T1 boss -${r.turn1BossDamage} → garde ${r.counterGuard}, riposte au passage T2 +${r.counterAtPass}, défi évité ${r.prevented}` +
      ` · mort T${r.lethal?.turn} PV ${r.lethal?.hp} armure ${r.lethal?.blockAtPass} menace visible ${r.lethal?.visibleAtPass} → ${r.cause}`
  );
}
if (process.env.CSV) {
  const cols = ["file", "build", "index", "boss", "won", "entry", "bossLeft", "turns", "cause", "lowHp", "noPayoff", "neverOffered", "neverDrawn", "missedPrep", "prepWins", "attackWins", "defiWins", "challengeFailed", "setupCost", "deckPayoffs", "plays", "withBonus", "missed", "turn1BossDamage", "counterGuard", "counterAtPass", "prevented"];
  fs.writeFileSync(process.env.CSV, [cols.join(","), ...rows.map((r) => cols.map((c) => r[c]).join(","))].join("\n"));
}
