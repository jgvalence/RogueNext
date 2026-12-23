/**
 * META-02 : combien de parties avant les pouvoirs 2 et 3, qui coûtent des Glyphes ?
 * Usage : npx tsx --no-cache docs/nuit-2026-12-23/pouvoirs-egypte.ts [comptes] [parties max]
 *
 * Trois façons de choisir sa route : au hasard, l'Égypte dès qu'elle est
 * proposée, l'Égypte jamais. Achats de Glyphes réservés aux pouvoirs et à leurs
 * prérequis. Mêmes hypothèses de victoire que scenes-scribe.ts.
 */
import { GAME_CONSTANTS } from "../../src/game/constants";
import { histoireDefinitions } from "../../src/game/data/histoires";
import { getResourcesForCombat } from "../../src/game/engine/meta";
import { createRNG } from "../../src/game/engine/rng";
import {
  drawRandomBiomeChoices,
  generateFloorMap,
} from "../../src/game/engine/run";
import type { BiomeType } from "../../src/game/schemas/enums";

const accounts = Number(process.argv[2] ?? 300);
const maxRuns = Number(process.argv[3] ?? 60);
const WIN = [0.9, 0.97, 0.89, 0.73, 0.5, 0.26];
const cost = (id: string) =>
  histoireDefinitions.find((story) => story.id === id)!.cout.GLYPHES ?? 0;
const slot2 = cost("livre_des_morts") + cost("textes_des_pyramides");
const slot3 = slot2 + cost("le_rituel_du_soleil");
const q = (values: number[], p: number) =>
  [...values].sort((a, b) => a - b)[Math.floor(p * (values.length - 1))];

// Glyphes d'un étage égyptien, chemin au hasard, étage terminé ou arrêté à mi-chemin.
const samples = [1, 2, 3].map((floor) =>
  [false, true].map((half) =>
    Array.from({ length: 40 }, (_, i) => {
      const rng = createRNG(`meta02-${floor}-${i}`);
      const map = generateFloorMap(floor, rng, "EGYPTIAN", null, 2);
      const stop = half ? Math.ceil(map.length / 2) : map.length;
      let node = rng.pick(map[0]!);
      let total = 0;
      for (let depth = 0; depth < stop; depth++) {
        if (
          node.type === "COMBAT" ||
          node.type === "PRE_BOSS" ||
          depth === map.length - 1
        )
          total +=
            getResourcesForCombat(
              "EGYPTIAN",
              node.isElite ?? false,
              depth === map.length - 1,
              floor
            ).GLYPHES ?? 0;
        const next = map[depth + 1];
        if (!next) break;
        const linked = next.filter((room) =>
          node.nextNodeIds?.includes(room.nodeId!)
        );
        node = rng.pick(linked.length > 0 ? linked : next);
      }
      return total;
    })
  )
);
console.log(
  `Pouvoir 2 : ${slot2} Glyphes avec ses prérequis · pouvoir 3 : ${slot3}`
);
console.log(
  `Glyphes médians par étage égyptien terminé : ${samples.map(([full]) => q(full!, 0.5)).join(", ")} (étages 1, 2, 3)`
);

for (const style of ["au hasard", "Égypte dès que possible"]) {
  const runs2: number[] = [],
    runs3: number[] = [];
  let floors = 0,
    egypt = 0,
    proposed = 0;
  for (let a = 0; a < accounts; a++) {
    const rng = createRNG(`meta02-${style}-${a}`);
    let glyphs = 0,
      level = 0,
      got2 = false;
    for (let r = 1; r <= maxRuns; r++) {
      const won = rng.next() < WIN[level]!;
      const lost = rng.next();
      const last = won ? 3 : lost < 0.1 ? 1 : lost < 0.45 ? 2 : 3;
      for (let floor = 1; floor <= last; floor++) {
        if (floor === 1 && level === 0) continue; // D0 commence toujours en Bibliothèque
        const offered: BiomeType[] =
          floor < 3
            ? drawRandomBiomeChoices(rng)
            : (
                rng.shuffle([...GAME_CONSTANTS.AVAILABLE_BIOMES]) as BiomeType[]
              ).slice(0, 2);
        floors++;
        if (offered.includes("EGYPTIAN")) proposed++;
        const biome =
          style !== "au hasard" && offered.includes("EGYPTIAN")
            ? "EGYPTIAN"
            : rng.pick(offered);
        if (biome !== "EGYPTIAN") continue;
        egypt++;
        glyphs += rng.pick(
          samples[floor - 1]![!won && floor === last ? 1 : 0]!
        );
      }
      if (won && level < 5) level++;
      if (!got2 && glyphs >= slot2) {
        got2 = true;
        runs2.push(r);
      }
      if (glyphs >= slot3) {
        runs3.push(r);
        break;
      }
    }
  }
  const line = (name: string, list: number[]) =>
    `${name} : ${Math.round((100 * list.length) / accounts)} % des comptes en ${maxRuns} parties · médiane ${q(list, 0.5) ?? "—"}, 9 fois sur 10 avant ${q(list, 0.9) ?? "—"}`;
  console.log(
    `\n## ${style} · Égypte proposée ${Math.round((100 * proposed) / floors)} % des choix, jouée ${Math.round((100 * egypt) / floors)} %`
  );
  console.log(line("Pouvoir 2", runs2));
  console.log(line("Pouvoir 3", runs3));
}
