import { describe, expect, it } from "vitest";
import { initCombat } from "@/game/engine/combat";
import { previewEventChoice } from "@/game/engine/event-choice-preview";
import {
  applyEventChoice,
  EVENTS,
  isEventChoiceAvailable,
  pickEvent,
} from "@/game/engine/run-events";
import {
  canOfferScribeScene,
  decodeScribeMemoryValue,
  getCensorHpShare,
  getScribeAccountAttitude,
  getScribeRecallTextKey,
  getScribeSceneResponse,
  readScribeMemoryFromResources,
  SCRIBE_MEMORY_RESOURCE_KEYS,
  SCRIBE_SCENE_IDS,
  withScribeRecall,
  writeScribeChoicesToResources,
  type ScribeResponse,
} from "@/game/engine/scribe-memory";
import { createNewRun } from "@/game/engine/run";
import { createRNG } from "@/game/engine/rng";
import {
  buildAllyDefsMap,
  buildCardDefsMap,
  buildEnemyDefsMap,
} from "@/game/data";
import { getCharacterById } from "@/game/data/characters";
import { RunStateSchema, type RunState } from "@/game/schemas/run-state";
import { makeTestRunState } from "@/test/factories/game-state";
import { fr } from "@/lib/i18n/messages/fr";
import { en } from "@/lib/i18n/messages/en";

const SCENE_1 = "scribe_1_first_meeting";
const SCENE_2 = "scribe_2_lost_words";
const SCENE_3 = "scribe_3_familiar_face";
const scene1 = EVENTS.find((event) => event.id === SCENE_1)!;
const scene2 = EVENTS.find((event) => event.id === SCENE_2)!;
const scene3 = EVENTS.find((event) => event.id === SCENE_3)!;

// Index des réponses de chaque scène : 0 aider (coûte), 1 ne rien donner,
// 2 se servir (réponse hostile, pas une absence).
const SCENE_1_ANSWERS: {
  index: number;
  response: ScribeResponse;
  suffix: string;
}[] = [
  { index: 0, response: 1, suffix: "compassionate" },
  { index: 1, response: 0, suffix: "neutral" },
  { index: 2, response: -1, suffix: "hostile" },
];

function starterCards() {
  const cardDefs = buildCardDefsMap();
  return getCharacterById("scribe")
    .starterDeckIds.map((id) => cardDefs.get(id))
    .filter((card): card is NonNullable<typeof card> => card != null);
}

/** Départ d'une partie comme le serveur : ressources du compte en 13e argument. */
function startRun(
  resources: Record<string, number>,
  seed = "scribe-memory"
): RunState {
  return createNewRun(
    `run-${seed}`,
    seed,
    starterCards(),
    createRNG(seed),
    undefined,
    [],
    undefined,
    undefined,
    [],
    [0],
    0,
    null,
    resources
  );
}

/** Clôture côté serveur : seules les réponses passent dans les ressources. */
function closeRun(resources: Record<string, number>, run: RunState) {
  return writeScribeChoicesToResources(resources, run.scribeChoices);
}

function translate(messages: unknown, key: string): string | undefined {
  const value = key
    .split(".")
    .reduce<unknown>(
      (node, part) =>
        node && typeof node === "object"
          ? (node as Record<string, unknown>)[part]
          : undefined,
      messages
    );
  return typeof value === "string" ? value : undefined;
}

function isOffered(event: (typeof EVENTS)[number], state: RunState) {
  return Boolean(event.condition?.(state));
}

describe("NAR-02a · contrat de mémoire du Scribe", () => {
  it("décode 1, 2, 3 et traite toute autre valeur comme inconnue", () => {
    expect(decodeScribeMemoryValue(1)).toBe(-1);
    expect(decodeScribeMemoryValue(2)).toBe(0);
    expect(decodeScribeMemoryValue(3)).toBe(1);
    for (const raw of [undefined, null, 0, -1, 4, 2.5, "2", Number.NaN]) {
      expect(decodeScribeMemoryValue(raw), String(raw)).toBeNull();
    }
  });

  it("ne transforme jamais une absence en réponse neutre", () => {
    const memory = readScribeMemoryFromResources({
      PAGES: 12,
      __SCRIBE_1_ATT: 2,
      __SCRIBE_3_ATT: 0,
    });
    expect(memory).toEqual({ [SCENE_1]: 0 });
    expect(SCENE_2 in memory).toBe(false);
    expect(SCENE_3 in memory).toBe(false);

    const unknown = startRun({});
    expect(getScribeSceneResponse(unknown, SCENE_1)).toBeNull();
    expect(getScribeRecallTextKey(unknown, SCENE_2)).toBeNull();
    expect(isOffered(scene2, unknown)).toBe(false);

    const neutral = startRun({ __SCRIBE_1_ATT: 2 });
    expect(getScribeSceneResponse(neutral, SCENE_1)).toBe(0);
    expect(getScribeRecallTextKey(neutral, SCENE_2)).toBe(
      `events.${SCENE_2}.recall.neutral`
    );
    expect(isOffered(scene2, neutral)).toBe(true);
  });

  it("enregistre -1, 0 ou +1 selon la réponse, une seule fois par partie", () => {
    for (const answer of SCENE_1_ANSWERS) {
      const run = startRun({});
      const once = applyEventChoice(run, scene1, answer.index);
      expect(once.scribeChoices).toEqual({ [SCENE_1]: answer.response });
      expect(once.scribeAttitude).toBe(answer.response);
      // Une seconde validation de la même scène est ignorée.
      const twice = applyEventChoice(once, scene1, answer.index === 0 ? 1 : 0);
      expect(twice).toBe(once);
    }
  });

  it("répare une ancienne sauvegarde sans attitude au lieu d'écrire NaN", () => {
    const legacy = makeTestRunState() as Partial<RunState>;
    delete legacy.scribeAttitude;
    delete legacy.scribeChoices;
    delete legacy.scribeMemory;
    const result = applyEventChoice(legacy as RunState, scene1, 0);
    expect(result.scribeAttitude).toBe(1);
    expect(result.scribeChoices).toEqual({ [SCENE_1]: 1 });
  });

  it("écrit 1, 2 ou 3 et garde la première réponse d'une scène", () => {
    const first = writeScribeChoicesToResources(
      { PAGES: 3 },
      { [SCENE_1]: -1, [SCENE_2]: 0, [SCENE_3]: 1 }
    );
    expect(first).toEqual({
      PAGES: 3,
      __SCRIBE_1_ATT: 1,
      __SCRIBE_2_ATT: 2,
      __SCRIBE_3_ATT: 3,
    });
    // Répétition (ancienne partie en cours, seconde synchronisation) : rien ne change.
    const repeated = writeScribeChoicesToResources(first, {
      [SCENE_1]: 1,
      [SCENE_2]: 0,
    });
    expect(repeated).toBe(first);
  });

  it("ignore les scènes et valeurs inconnues et remplace une valeur illisible", () => {
    const resources = { __SCRIBE_1_ATT: 7 };
    const next = writeScribeChoicesToResources(resources, {
      wandering_scribe: 1,
      scribe_11_unknown: 1,
      [SCENE_2]: 5,
      [SCENE_3]: Number.NaN,
      [SCENE_1]: 1,
    });
    expect(next).toEqual({ __SCRIBE_1_ATT: 3 });
    expect(writeScribeChoicesToResources(resources, undefined)).toBe(resources);
  });

  it("garde dans scribeAttitude les seules réponses de la partie", () => {
    const run = startRun({ __SCRIBE_1_ATT: 3 });
    expect(run.scribeAttitude).toBe(0);
    expect(getScribeAccountAttitude(run)).toBe(1);
    const helped = applyEventChoice({ ...run, floor: 1 }, scene2, 0);
    expect(helped.scribeAttitude).toBe(1);
    expect(getScribeAccountAttitude(helped)).toBe(2);
  });

  it("compte une scène une seule fois même si elle est rejouée", () => {
    // Une ancienne partie peut encore proposer une scène déjà mémorisée.
    const run = startRun({ __SCRIBE_1_ATT: 3 });
    const replayed = applyEventChoice(run, scene1, 2);
    expect(replayed.scribeChoices).toEqual({ [SCENE_1]: -1 });
    expect(getScribeSceneResponse(replayed, SCENE_1)).toBe(1);
    expect(getScribeAccountAttitude(replayed)).toBe(1);
    expect(closeRun({ __SCRIBE_1_ATT: 3 }, replayed)).toEqual({
      __SCRIBE_1_ATT: 3,
    });
  });

  it("couvre les dix scènes et leurs clés de compte", () => {
    expect(SCRIBE_SCENE_IDS).toHaveLength(10);
    for (const [index, sceneId] of SCRIBE_SCENE_IDS.entries()) {
      expect(
        EVENTS.some((event) => event.id === sceneId),
        sceneId
      ).toBe(true);
      expect(SCRIBE_MEMORY_RESOURCE_KEYS[sceneId]).toBe(
        `__SCRIBE_${index + 1}_ATT`
      );
    }
  });

  it("accepte le souvenir dans le schéma strict des sauvegardes", () => {
    const run = startRun({ __SCRIBE_1_ATT: 1 });
    const roundTrip = JSON.parse(JSON.stringify(run));
    const parsed = RunStateSchema.strict().parse(roundTrip);
    expect(parsed.scribeMemory).toEqual({ [SCENE_1]: -1 });
  });
});

describe("NAR-02b · premier lien entre deux parties", () => {
  it.each(SCENE_1_ANSWERS)(
    "la scène 2 reconnaît la réponse $suffix de la partie précédente",
    ({ index, response, suffix }) => {
      // Partie 1 : rencontre et réponse, puis clôture.
      const first = startRun({}, `link-${suffix}-1`);
      expect(isOffered(scene1, first)).toBe(true);
      expect(isOffered(scene2, first)).toBe(false);
      const answered = applyEventChoice(first, scene1, index);
      const account = closeRun({}, answered);
      expect(account[SCRIBE_MEMORY_RESOURCE_KEYS[SCENE_1]]).toBe(response + 2);

      // Partie 2 : la scène 1 n'est plus proposée, la scène 2 l'est.
      const second = startRun(account, `link-${suffix}-2`);
      expect(second.scribeMemory).toEqual({ [SCENE_1]: response });
      expect(second.scribeAttitude).toBe(0);
      expect(isOffered(scene1, second)).toBe(false);
      expect(isOffered(scene2, second)).toBe(true);
      expect(isOffered(scene3, second)).toBe(false);

      const shown = withScribeRecall(scene2, second);
      const key = `events.${SCENE_2}.recall.${suffix}`;
      expect(shown.description).toBe(key);
      expect(shown.choices).toBe(scene2.choices);
      const frText = translate(fr, key);
      const enText = translate(en, key);
      expect(frText, "fr").toBeTruthy();
      expect(enText, "en").toBeTruthy();
      expect(frText).not.toBe(translate(fr, scene2.description));
      expect(enText).not.toBe(translate(en, scene2.description));

      // Le souvenir n'est pas additionné une seconde fois à la clôture.
      const afterSecond = closeRun(account, applyEventChoice(second, shown, 0));
      expect(afterSecond[SCRIBE_MEMORY_RESOURCE_KEYS[SCENE_1]]).toBe(
        response + 2
      );
      expect(afterSecond[SCRIBE_MEMORY_RESOURCE_KEYS[SCENE_2]]).toBe(3);
    }
  );

  it("donne trois rappels distincts dans chaque langue", () => {
    for (const messages of [fr, en]) {
      const texts = SCENE_1_ANSWERS.map(({ suffix }) =>
        translate(messages, `events.${SCENE_2}.recall.${suffix}`)
      );
      expect(new Set(texts).size).toBe(3);
    }
  });

  it("le tirage présente la scène 2 avec le rappel", () => {
    const run = { ...startRun({ __SCRIBE_1_ATT: 1 }), floor: 2 };
    let found: ReturnType<typeof pickEvent> | null = null;
    for (let i = 0; i < 500 && !found; i++) {
      const event = pickEvent(createRNG(`scribe-pick-${i}`), 0, run);
      if (event.id === SCENE_2) found = event;
      expect(event.id).not.toBe(SCENE_1);
    }
    expect(found?.description).toBe(`events.${SCENE_2}.recall.hostile`);
  });

  it("préserve la découverte initiale d'un compte sans souvenir", () => {
    const run = startRun({ PAGES: 40 });
    expect(run.scribeMemory).toEqual({});
    expect(isOffered(scene1, run)).toBe(true);
    expect(isOffered(scene2, run)).toBe(false);
    expect(withScribeRecall(scene1, run)).toBe(scene1);
    expect(withScribeRecall(scene2, run)).toBe(scene2);
  });

  it("reconnaît aussi la réponse donnée plus tôt dans la même partie", () => {
    const run = applyEventChoice(startRun({}), scene1, 0);
    expect(isOffered(scene2, run)).toBe(true);
    expect(withScribeRecall(scene2, run).description).toBe(
      `events.${SCENE_2}.recall.compassionate`
    );
  });

  it("conserve les paliers : la scène 3 reste à l'étage 2 au moins", () => {
    const account = { __SCRIBE_1_ATT: 3, __SCRIBE_2_ATT: 3 };
    const run = { ...startRun(account), selectedDifficultyLevel: 1 };
    expect(isOffered(scene2, run)).toBe(false);
    expect(canOfferScribeScene(run, SCENE_3)).toBe(true);
    expect(isOffered(scene3, run)).toBe(false);
    expect(isOffered(scene3, { ...run, floor: 2 })).toBe(true);
    // Elle attend aussi la D1 : l'histoire s'étale sur les difficultés.
    expect(
      isOffered(scene3, { ...run, floor: 2, selectedDifficultyLevel: 0 })
    ).toBe(false);
  });
});

describe("NAR-02d · deux suites de même attitude totale", () => {
  it("garde des souvenirs distincts par scène", () => {
    const sequence = (first: number, second: number) => {
      const run = startRun({});
      const afterFirst = applyEventChoice(run, scene1, first);
      const afterSecond = applyEventChoice(afterFirst, scene2, second);
      return { run: afterSecond, account: closeRun({}, afterSecond) };
    };
    // A : aider (+1) puis se servir (-1). B : ne rien donner, deux fois.
    const a = sequence(0, 2);
    const b = sequence(1, 1);
    expect(a.run.scribeAttitude).toBe(0);
    expect(b.run.scribeAttitude).toBe(0);
    expect(a.account).toEqual({ __SCRIBE_1_ATT: 3, __SCRIBE_2_ATT: 1 });
    expect(b.account).toEqual({ __SCRIBE_1_ATT: 2, __SCRIBE_2_ATT: 2 });

    const nextA = startRun(a.account);
    const nextB = startRun(b.account);
    expect(getScribeAccountAttitude(nextA)).toBe(0);
    expect(getScribeAccountAttitude(nextB)).toBe(0);
    expect(getScribeSceneResponse(nextA, SCENE_2)).toBe(-1);
    expect(getScribeSceneResponse(nextB, SCENE_2)).toBe(0);
    expect(getScribeRecallTextKey(nextA, SCENE_2)).not.toBe(
      getScribeRecallTextKey(nextB, SCENE_2)
    );
  });
});

describe("ce que coûte et rapporte chaque scène", () => {
  const scenes = EVENTS.filter(({ id }) => id.startsWith("scribe_"));
  const run = {
    ...startRun({}),
    floor: 3,
    selectedDifficultyLevel: 1,
    playerCurrentHp: 60,
    playerMaxHp: 80,
    gold: 200,
  };
  const preview = (scene: (typeof EVENTS)[number], index: number) =>
    previewEventChoice(run, scene.choices[index]!);

  it.each(scenes.map((scene) => [scene.id, scene] as const))(
    "%s : aider coûte, ne rien donner est gratuit, se servir rapporte",
    (_id, scene) => {
      const help = preview(scene, 0);
      expect(help.gold < 0 || help.hp < 0 || help.maxHp < 0).toBe(true);
      // Une malédiction resterait dans le deck face au Censeur.
      expect(help.addedCards).toEqual([]);
      expect(help.gold <= 0 && help.hp <= 0 && help.relics === 0).toBe(true);
      expect(help.scribeResponse).toBe(1);

      const free = preview(scene, 1);
      expect(free).toMatchObject({ hp: 0, gold: 0, maxHp: 0, relics: 0 });
      expect(free.addedCards).toEqual([]);
      expect(free.scribeResponse).toBe(0);
      expect(
        isEventChoiceAvailable({ ...run, gold: 0 }, scene.choices[1]!)
      ).toBe(true);

      const take = preview(scene, 2);
      const { rewardArchetypeTag, requiresPurge } = scene.choices[2]!;
      expect(
        take.gold > 0 ||
          take.maxHp > 0 ||
          take.relics > 0 ||
          Boolean(rewardArchetypeTag ?? requiresPurge)
      ).toBe(true);
      expect(take.gold >= 0 && take.hp >= 0).toBe(true);
      expect(take.scribeResponse).toBe(-1);
    }
  );

  it("avance d'une seule salle : un retrait de carte s'en charge après", () => {
    for (const scene of scenes)
      scene.choices.forEach((choice, index) => {
        const after = applyEventChoice(run, scene, index);
        const isPending = choice.requiresPurge ?? false;
        expect([scene.id, index, after.currentRoom]).toEqual([
          scene.id,
          index,
          run.currentRoom + (isPending ? 0 : 1),
        ]);
        expect(after.pendingEventPurge ?? false).toBe(isPending);
      });
  });

  it("n'est jamais mortel, et le dit quand les PV ou l'or manquent", () => {
    const poor = { ...run, playerCurrentHp: 8, gold: 0 };
    for (const scene of scenes) {
      const help = scene.choices[0]!;
      if (help.goldCost || preview(scene, 0).hp < 0)
        expect(isEventChoiceAvailable(poor, help)).toBe(false);
    }
  });

  it("laisse toujours les trois réponses dont dépend la fin", () => {
    const question = scenes.find(({ id }) => id === "scribe_9_the_choice")!;
    const spent = { ...run, playerCurrentHp: 1, gold: 0 };
    for (const choice of question.choices)
      expect(isEventChoiceAvailable(spent, choice)).toBe(true);
  });

  it("annonce les PV max perdus une seule fois, blessé ou non", () => {
    const search = scenes.find(({ id }) => id === "scribe_5_the_name")!;
    for (const [current, left] of [
      [80, 74],
      [77, 74],
      [40, 40],
    ] as const) {
      const hurt = { ...run, playerCurrentHp: current };
      expect(previewEventChoice(hurt, search.choices[0]!)).toMatchObject({
        maxHp: -6,
        hp: 0,
        hpAfter: left,
        fullHpCost: null,
      });
    }
  });

  it("ouvre deux scènes de plus à chaque difficulté, jusqu'à la D4", () => {
    const offered = (level: number) =>
      scenes.filter((scene, index) =>
        isOffered(scene, {
          ...run,
          // Les deux premières se vivent aux étages 1 et 2.
          floor: index < 2 ? 1 : 3,
          currentBiome: "LIBRARY",
          selectedDifficultyLevel: level,
          seenEventIds: SCRIBE_SCENE_IDS.slice(0, index),
        })
      ).length;
    expect([0, 1, 2, 3, 4, 5].map(offered)).toEqual([2, 4, 6, 8, 10, 10]);
  });
});

describe("la mémoire du Scribe face au Censeur", () => {
  const share = (answers: ScribeResponse[]) =>
    getCensorHpShare({
      ...startRun({}),
      scribeMemory: Object.fromEntries(
        answers.map((response, i) => [SCRIBE_SCENE_IDS[i], response])
      ),
    });

  it("lui retire 2 % de PV par scène aidée, et en rend autant sinon", () => {
    expect(share([])).toBe(1);
    expect(share([1, 1, 0])).toBeCloseTo(0.96);
    expect(share([-1, 0, -1])).toBeCloseTo(1.04);
    expect(share(Array(10).fill(1))).toBeCloseTo(0.8);
  });

  it("ne change les PV d'aucun autre ennemi", () => {
    const hp = (enemyId: string, response: ScribeResponse) =>
      initCombat(
        { ...startRun({}), scribeMemory: { [SCENE_1]: response } },
        [enemyId],
        buildEnemyDefsMap(),
        buildAllyDefsMap(),
        buildCardDefsMap(),
        createRNG("hp")
      ).enemies[0]!.maxHp;
    expect(hp("the_archivist", 1)).toBe(hp("the_archivist", -1));
    expect(hp("the_censor", 1)).toBeLessThan(hp("the_censor", -1));
  });
});

describe("une rencontre du Scribe par partie (NAR-02c)", () => {
  const draws = (run: RunState) =>
    Array.from({ length: 40 }, (_, i) =>
      pickEvent(createRNG(`nar02c-${i}`), 0, run)
    );
  const library = { floor: 1, currentBiome: "LIBRARY" as const };
  const elsewhere = { floor: 1, currentBiome: "GREEK" as const };

  it("réserve la première salle d'événement possible", () => {
    const run = { ...startRun({}), ...library };
    expect(draws(run).every((event) => event.id === SCENE_1)).toBe(true);
  });

  it("rend les salles suivantes au tirage ordinaire", () => {
    const met = applyEventChoice({ ...startRun({}), ...library }, scene1, 0);
    const ids = draws(met).map((event) => event.id);
    expect(ids).not.toContain(SCENE_1);
    expect(ids.filter((id) => id === SCENE_2).length).toBeLessThan(10);
  });

  it("réserve une seconde rencontre au dernier étage", () => {
    const met = {
      ...startRun({}),
      ...elsewhere,
      selectedDifficultyLevel: 2,
      seenEventIds: SCRIBE_SCENE_IDS.slice(0, 1),
      scribeMemory: Object.fromEntries(
        SCRIBE_SCENE_IDS.slice(0, 5).map((id) => [id, 1])
      ),
    };
    const isScene6 = (floor: number) =>
      draws({ ...met, floor }).every(({ id }) => id === SCRIBE_SCENE_IDS[5]);
    expect(isScene6(2)).toBe(false);
    expect(isScene6(3)).toBe(true);
    const twice = {
      ...met,
      floor: 3,
      seenEventIds: [SCRIBE_SCENE_IDS[0], SCRIBE_SCENE_IDS[1]],
    };
    expect(draws(twice).every(({ id }) => id === SCRIBE_SCENE_IDS[5])).toBe(
      false
    );
  });

  it("en garde une de plus quand l'histoire est en retard sur la difficulté", () => {
    const met = {
      ...startRun({}),
      ...elsewhere,
      floor: 2,
      seenEventIds: SCRIBE_SCENE_IDS.slice(0, 1),
      scribeMemory: Object.fromEntries(
        SCRIBE_SCENE_IDS.slice(0, 5).map((id) => [id, 1])
      ),
    };
    const isKept = (selectedDifficultyLevel: number) =>
      draws({ ...met, selectedDifficultyLevel }).every(
        ({ id }) => id === SCRIBE_SCENE_IDS[5]
      );
    expect([2, 3, 4].map(isKept)).toEqual([false, true, true]);
  });

  it("ne raconte plus rien après l'étage 3 d'une partie infinie", () => {
    const run = {
      ...startRun({}),
      ...elsewhere,
      selectedDifficultyLevel: 5,
      scribeMemory: { [SCRIBE_SCENE_IDS[0]]: 1, [SCRIBE_SCENE_IDS[1]]: 1 },
    };
    const isTold = (floor: number) =>
      draws({ ...run, floor }).some(({ id }) => id === SCRIBE_SCENE_IDS[2]);
    expect([2, 3, 4, 9].map(isTold)).toEqual([true, true, false, false]);
  });

  it("n'impose rien quand aucune scène n'est possible", () => {
    const run = { ...startRun({}), ...elsewhere };
    expect(draws(run).some((event) => event.id.startsWith("scribe_"))).toBe(
      false
    );
  });

  it("laisse la scène 2 hors de la Bibliothèque seulement aux parties suivantes", () => {
    const first = applyEventChoice({ ...startRun({}), ...library }, scene1, 0);
    expect(scene2.condition!({ ...first, ...elsewhere })).toBe(false);

    const next = { ...startRun(closeRun({}, first)), ...elsewhere };
    const events = draws(next);
    expect(events.every((event) => event.id === SCENE_2)).toBe(true);
    expect(events[0]!.description).toBe(
      `events.${SCENE_2}.recall.compassionate`
    );
  });
});
