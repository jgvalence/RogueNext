/**
 * NAR-02c : combien de parties pour voir les dix scènes du Scribe Effacé ?
 * Usage : npx tsx --no-cache docs/nuit-2026-12-23/scenes-scribe.ts [campagnes] [parties max]
 *
 * Une campagne = un compte qui garde ses souvenirs et monte d'un niveau après
 * chaque victoire. Chemins, biomes proposés et réponses tirés au hasard.
 * Victoires et étage de défaite repris de la courbe du 22/12 (hypothèse).
 */
import { GAME_CONSTANTS } from "../../src/game/constants";
import { allCardDefinitions, buildCardDefsMap } from "../../src/game/data";
import { getCharacterById } from "../../src/game/data/characters";
import { createRNG } from "../../src/game/engine/rng";
import {
  applyDifficultyToRun,
  createNewRun,
  drawRandomBiomeChoices,
  generateFloorMap,
} from "../../src/game/engine/run";
import { applyEventChoice, pickEvent } from "../../src/game/engine/run-events";
import {
  isScribeSceneId,
  SCRIBE_SCENE_IDS,
  writeScribeChoicesToResources,
} from "../../src/game/engine/scribe-memory";
import { DEFAULT_META_BONUSES } from "../../src/game/schemas/meta";
import type { BiomeType } from "../../src/game/schemas/enums";

const campaigns = Number(process.argv[2] ?? 300);
const maxRuns = Number(process.argv[3] ?? 40);
const WIN = [0.9, 0.97, 0.89, 0.73, 0.5, 0.26];
const defs = buildCardDefsMap();
const starters = getCharacterById("scribe").starterDeckIds.map(
  (id) => defs.get(id)!
);
const quantile = (values: number[], q: number) =>
  [...values].sort((a, b) => a - b)[Math.floor(q * (values.length - 1))]!;

{
  const reached: number[][] = SCRIBE_SCENE_IDS.map(() => []);
  let events = 0,
    scenes = 0,
    runs = 0,
    runsWithScene = 0;
  for (let c = 0; c < campaigns; c++) {
    let resources: Record<string, number> = {};
    let level = 0;
    for (let r = 1; r <= maxRuns; r++) {
      const seed = `nar02c-${c}-${r}`;
      const rng = createRNG(seed);
      let run = applyDifficultyToRun(
        createNewRun(
          seed,
          seed,
          starters,
          rng,
          DEFAULT_META_BONUSES,
          [],
          undefined,
          allCardDefinitions,
          [],
          [0, 1, 2, 3, 4, 5],
          0,
          null,
          resources,
          {},
          [],
          {},
          ["scribe"]
        ),
        level
      );
      const won = rng.next() < WIN[level]!;
      const lost = rng.next();
      const lastFloor = won ? 3 : lost < 0.1 ? 1 : lost < 0.45 ? 2 : 3;
      let seen = 0;
      for (let floor = 1; floor <= lastFloor; floor++) {
        const biome: BiomeType =
          floor === 1
            ? level === 0
              ? "LIBRARY"
              : rng.pick(
                  drawRandomBiomeChoices(createRNG(`${seed}-opening-biome`))
                )
            : rng.pick(
                floor === 2
                  ? drawRandomBiomeChoices(rng)
                  : (GAME_CONSTANTS.AVAILABLE_BIOMES as BiomeType[])
              );
        run = { ...run, floor, currentBiome: biome };
        const map = generateFloorMap(floor, rng, biome, null, level);
        // Défaite : l'étage s'arrête à mi-chemin.
        const stop =
          !won && floor === lastFloor ? Math.ceil(map.length / 2) : map.length;
        let node = rng.pick(map[0]!);
        for (let depth = 0; depth < stop; depth++) {
          if (node.type === "SPECIAL" && node.specialType === "EVENT") {
            events++;
            run = { ...run, playerCurrentHp: run.playerMaxHp, gold: 200 };
            const event = pickEvent(rng, level, run);
            const after = applyEventChoice(
              run,
              event,
              Math.floor(rng.next() * event.choices.length)
            );
            if (isScribeSceneId(event.id)) {
              scenes++;
              seen++;
              reached[SCRIBE_SCENE_IDS.indexOf(event.id)]!.push(r);
              run = after;
            } else run = { ...run, seenEventIds: after.seenEventIds };
          }
          const next = map[depth + 1];
          if (!next) break;
          const linked = next.filter((room) =>
            node.nextNodeIds?.includes(room.nodeId!)
          );
          node = rng.pick(linked.length > 0 ? linked : next);
        }
      }
      resources = writeScribeChoicesToResources(resources, run.scribeChoices);
      runs++;
      if (seen > 0) runsWithScene++;
      if (won && level < 5) level++;
    }
  }
  console.log(`\n${campaigns} comptes, ${maxRuns} parties`);
  console.log(
    `Salles d'événement par partie : ${(events / runs).toFixed(1)} · part donnée au Scribe : ${((100 * scenes) / events).toFixed(1)} % · parties avec une scène : ${Math.round((100 * runsWithScene) / runs)} %`
  );
  for (const [i, list] of reached.entries())
    console.log(
      `Scène ${i + 1} : vue par ${Math.round((100 * list.length) / campaigns)} % des comptes${list.length ? ` · partie médiane ${quantile(list, 0.5)}, 9 fois sur 10 avant la ${quantile(list, 0.9)}` : ""}`
    );
}
