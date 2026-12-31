import { describe, expect, it } from "vitest";
import { createGameReducer } from "./game-reducer";
import {
  createNewRun,
  getBossRoomIndexForMap,
  getReachableRoomChoiceIndexes,
  getRoomEvent,
} from "@/game/engine/run";
import type { CardDefinition } from "@/game/schemas/cards";
import { DEFAULT_META_BONUSES } from "@/game/schemas/meta";
import { createRNG } from "@/game/engine/rng";
import {
  buildAllyDefsMap,
  buildCardDefsMap,
  buildEnemyDefsMap,
} from "@/game/data";
import { getCharacterById } from "@/game/data/characters";
import {
  createFirstRunScriptedMap,
  isFirstRewardOfRun,
  shouldShowFirstRunMapTutorial,
} from "@/game/engine/first-run-script";
import { RunStateSchema } from "@/game/schemas/run-state";
import { canPlayCardInked } from "@/game/engine/cards";
import {
  FIRST_COMBAT_TUTORIAL_STEPS,
  getFirstCombatTutorialStep,
} from "@/game/engine/first-combat-tutorial";
import { canUseInkPower } from "@/game/engine/ink";
import { SCRIBE_SCENE_IDS } from "@/game/engine/scribe-memory";
import { makeTestCombat, makeTestRunState } from "@/test/factories/game-state";
import { deriveInitialPhase } from "../_services/run-phase";

function makeDeterministicRng(seed: string) {
  return {
    seed,
    next: () => 0,
    nextInt: (min: number, _max: number) => min,
    shuffle: <T>(arr: readonly T[]) => [...arr],
    pick: <T>(arr: readonly T[]) => arr[0]!,
  };
}

function getStarterCards(
  allCards: Map<string, CardDefinition>,
  characterId: string
): CardDefinition[] {
  return getCharacterById(characterId)
    .starterDeckIds.map((id) => allCards.get(id))
    .filter((card): card is NonNullable<typeof card> => card != null);
}

describe("gameReducer", () => {
  it("does not trigger the Griot's first attack relic on a rejected play", () => {
    const reducer = createGameReducer({
      cardDefs: buildCardDefsMap(),
      enemyDefs: buildEnemyDefsMap(),
      allyDefs: buildAllyDefsMap(),
      rng: createRNG("rejected-attack"),
    });
    const combat = makeTestCombat({
      hand: [
        { instanceId: "attack", definitionId: "heavy_strike", upgraded: false },
      ],
    });
    combat.player.energyCurrent = 0;
    const state = makeTestRunState({ combat, relicIds: ["bleeding_thistle"] });
    const next = reducer(state, {
      type: "PLAY_CARD",
      payload: { instanceId: "attack", targetId: "e1", useInked: false },
    });
    expect(next.combat?.player.block).toBe(0);
    expect(next).toBe(state);
  });

  it("ends the fight when an Ink power strikes down the last enemy", () => {
    const reducer = createGameReducer({
      cardDefs: buildCardDefsMap(),
      enemyDefs: buildEnemyDefsMap(),
      allyDefs: buildAllyDefsMap(),
      rng: createRNG("ink-power"),
    });
    const combat = makeTestCombat();
    combat.player.inkCurrent = combat.player.inkMax;
    combat.enemies = [{ ...combat.enemies[0]!, currentHp: 1, block: 0 }];
    const next = reducer(makeTestRunState({ combat }), {
      type: "USE_INK_POWER",
      payload: { power: "ENCRE_NOIRE", targetId: null },
    });
    expect(next.combat!.phase).toBe("COMBAT_WON");
  });

  it.each([
    [0, "SPECIAL"],
    [1, "MERCHANT"],
    [2, "COMBAT"],
  ] as const)("restores guided choice %i as %s", (choiceIndex, phase) => {
    const cardDefs = buildCardDefsMap();
    const rng = createRNG("guided-map");
    const reducer = createGameReducer({
      cardDefs,
      enemyDefs: buildEnemyDefsMap(),
      allyDefs: buildAllyDefsMap(),
      rng,
    });
    const run = createNewRun(
      "guided",
      rng.seed,
      getStarterCards(cardDefs, "scribe"),
      rng
    );
    const map = createFirstRunScriptedMap(run.map);
    map[0]![0]!.completed = true;
    const state = {
      ...run,
      map,
      currentRoom: 1,
      selectedDifficultyLevel: 0,
      firstRunScript: { enabled: true, step: "MAP_INTRO" as const },
    };
    expect(shouldShowFirstRunMapTutorial(state)).toBe(true);
    const selected = reducer(state, {
      type: "SELECT_ROOM",
      payload: { choiceIndex },
    });
    const room = selected.map[1]![choiceIndex]!;
    expect(room.completed).toBe(true);
    expect(selected.map[1]!.filter((entry) => entry.completed)).toHaveLength(1);
    if (phase === "SPECIAL") expect(room.specialType).toBe("EVENT");
    const next =
      phase === "COMBAT"
        ? reducer(selected, {
            type: "START_COMBAT",
            payload: { enemyIds: room.enemyIds! },
          })
        : selected;
    const resumed = RunStateSchema.parse(JSON.parse(JSON.stringify(next)));
    expect(deriveInitialPhase(resumed)).toBe(phase);
    expect(shouldShowFirstRunMapTutorial(resumed)).toBe(false);
    expect(resumed.firstRunScript?.step === "FORCED_ELITE").toBe(
      phase === "COMBAT"
    );
  });

  it("records the event on entering its room, then forgets it", () => {
    const reducer = createGameReducer({
      cardDefs: buildCardDefsMap(),
      enemyDefs: buildEnemyDefsMap(),
      allyDefs: buildAllyDefsMap(),
      rng: createRNG("event-room"),
    });
    const room = { index: 0, isElite: false, completed: false };
    const state = makeTestRunState({
      floor: 2,
      currentRoom: 0,
      seenEventIds: [SCRIBE_SCENE_IDS[0]],
      map: [
        [{ ...room, type: "SPECIAL", specialType: "EVENT" }],
        [{ ...room, index: 1, type: "SPECIAL", specialType: "HEAL" }],
      ],
    });
    const select = {
      type: "SELECT_ROOM" as const,
      payload: { choiceIndex: 0 },
    };
    const entered = reducer(state, select);
    expect(entered.pendingEvent).toEqual({
      floor: 2,
      room: 0,
      eventId: getRoomEvent(entered).id,
    });
    const reloaded = RunStateSchema.strict().parse(
      JSON.parse(JSON.stringify(entered))
    );
    expect(getRoomEvent(reloaded).id).toBe(entered.pendingEvent?.eventId);
    const resting = reducer({ ...entered, currentRoom: 1 }, select);
    expect(resting.pendingEvent).toBeUndefined();
  });

  it.each(["scribe", "bibliothecaire"])(
    "gives %s a free ink choice in the second guided fight only",
    (hero) => {
      const cardDefs = buildCardDefsMap();
      const rng = createRNG("practice");
      const reducer = createGameReducer({
        cardDefs,
        enemyDefs: buildEnemyDefsMap(),
        allyDefs: buildAllyDefsMap(),
        rng,
      });
      const run = createNewRun(
        "practice",
        rng.seed,
        getStarterCards(cardDefs, hero),
        rng
      );
      const state = {
        ...run,
        selectedDifficultyLevel: 0,
        currentRoom: 3, // A merchant or event can come before the second fight.
        firstRunScript: { enabled: true, step: "MAP_INTRO" as const },
        analytics: { ...run.analytics, combatsStarted: 1 },
      };
      const start = {
        type: "START_COMBAT" as const,
        payload: { enemyIds: ["ink_slime"] },
      };
      const second = reducer(state, start);
      const combat = second.combat!;
      expect(combat.player.inkCurrent).toBe(3);
      const power = getCharacterById(hero).powers[0];
      expect(canUseInkPower(combat, power)).toBe(true);
      expect(
        combat.hand.some((card) =>
          canPlayCardInked(combat, card.instanceId, cardDefs)
        )
      ).toBe(true);
      const third = reducer({ ...second, combat: null, currentRoom: 4 }, start);
      expect(third.combat!.player.inkCurrent).toBe(0);
      const regular = reducer({ ...state, firstRunScript: null }, start);
      expect(regular.combat!.player.inkCurrent).toBe(0);
    }
  );

  it.each(["scribe", "bibliothecaire"])(
    "lets %s play the whole first guide, whatever the draw",
    (hero) => {
      const cardDefs = buildCardDefsMap();
      const inkPower = getCharacterById(hero).powers[0];
      for (let draw = 0; draw < 25; draw++) {
        const rng = createRNG(`guide-${draw}`);
        const reducer = createGameReducer({
          cardDefs,
          enemyDefs: buildEnemyDefsMap(),
          allyDefs: buildAllyDefsMap(),
          rng,
        });
        const run = createNewRun(
          "guide",
          rng.seed,
          getStarterCards(cardDefs, hero),
          rng
        );
        const map = createFirstRunScriptedMap(run.map);
        let state = reducer(
          {
            ...run,
            map,
            selectedDifficultyLevel: 0,
            firstRunScript: { enabled: true, step: "FIRST_COMBAT" as const },
          },
          {
            type: "START_COMBAT",
            payload: { enemyIds: map[0]![0]!.enemyIds! },
          }
        );
        const asked: string[] = [];
        for (const _ of FIRST_COMBAT_TUTORIAL_STEPS) {
          state = reducer(state, {
            type: "SYNC_FIRST_COMBAT_TUTORIAL_STATE",
            payload: { inkPower: inkPower! },
          });
          const { step, card } = getFirstCombatTutorialStep(
            state.combat!,
            cardDefs,
            inkPower!
          )!;
          asked.push(step);
          const enemyId = state.combat!.enemies[0]!.instanceId;
          if (step === "endTurn") break;
          state = card
            ? reducer(state, {
                type: "PLAY_CARD",
                payload: {
                  instanceId: card.instanceId,
                  targetId: step === "attack" ? enemyId : null,
                  useInked: step === "inkedCard",
                },
              })
            : reducer(state, {
                type: "USE_INK_POWER",
                payload: { power: inkPower!, targetId: null },
              });
          // The lesson must not end the fight before its last gesture.
          expect(state.combat!.phase).toBe("PLAYER_TURN");
          expect(state.combat!.enemies[0]!.currentHp).toBeGreaterThan(0);
        }
        expect(asked).toEqual([...FIRST_COMBAT_TUTORIAL_STEPS]);
        expect(() =>
          RunStateSchema.strict().parse(JSON.parse(JSON.stringify(state)))
        ).not.toThrow();
      }
    }
  );

  it("recognizes the first reward once its fight is counted", () => {
    const reducer = createGameReducer({
      cardDefs: buildCardDefsMap(),
      enemyDefs: buildEnemyDefsMap(),
      allyDefs: buildAllyDefsMap(),
      rng: createRNG("first-reward"),
    });
    const win = (currentRoom: number) =>
      reducer(
        makeTestRunState({
          floor: 1,
          currentRoom,
          combat: makeTestCombat({ phase: "COMBAT_WON" }),
        }),
        { type: "COMPLETE_COMBAT", payload: { goldReward: 0 } }
      );
    expect(isFirstRewardOfRun(win(0))).toBe(true);
    expect(isFirstRewardOfRun(win(1))).toBe(false);
  });

  it("adds a combat reward as a base card, without a free upgrade", () => {
    const cardDefs = buildCardDefsMap();
    const state = createNewRun(
      "reward-base",
      "reward-base",
      getStarterCards(cardDefs, "bibliothecaire"),
      createRNG("reward-base")
    );
    const reducer = createGameReducer({
      cardDefs,
      enemyDefs: buildEnemyDefsMap(),
      allyDefs: buildAllyDefsMap(),
      rng: createRNG("reward-base"),
    });
    const next = reducer(state, {
      type: "PICK_CARD_REWARD",
      payload: { definitionId: "sphinx_riddle", combatReward: true },
    });
    expect(next.deck).toHaveLength(state.deck.length + 1);
    expect(next.deck.at(-1)).toMatchObject({
      definitionId: "sphinx_riddle",
      upgraded: false,
    });
    expect(next.deck.at(-1)?.upgradeBranch).toBeUndefined();
  });

  it("adds the selected starting uncommon card only when it matches the current character choice", () => {
    const allCards = buildCardDefsMap();
    const bibliStarterCards = getStarterCards(allCards, "bibliothecaire");
    const scribeUncommon = allCards.get("starborn_omen");
    const bibliUncommon = allCards.get("sphinx_riddle");
    expect(scribeUncommon).toBeDefined();
    expect(bibliUncommon).toBeDefined();
    if (!scribeUncommon || !bibliUncommon) return;

    const reducerCardDefs = new Map<string, CardDefinition>([
      [scribeUncommon.id, scribeUncommon],
      [bibliUncommon.id, bibliUncommon],
      ...bibliStarterCards.map((card) => [card.id, card] as const),
    ]);

    const reducer = createGameReducer({
      cardDefs: reducerCardDefs,
      enemyDefs: buildEnemyDefsMap(),
      allyDefs: buildAllyDefsMap(),
      rng: makeDeterministicRng("starting-uncommon-choice"),
    });

    const state = {
      ...createNewRun(
        "run-starting-uncommon",
        "run-starting-uncommon",
        bibliStarterCards,
        createRNG("run-starting-uncommon-base")
      ),
      metaBonuses: {
        ...DEFAULT_META_BONUSES,
        startingUncommonCardChoice: true,
      },
      unlockedCardIds: [scribeUncommon.id, bibliUncommon.id],
    };

    const invalid = reducer(state, {
      type: "ADD_STARTING_BONUS_CARD",
      payload: { definitionId: scribeUncommon.id },
    });
    expect(invalid.deck).toHaveLength(state.deck.length);
    expect(invalid.startingBonusCardApplied).toBe(false);

    const valid = reducer(state, {
      type: "ADD_STARTING_BONUS_CARD",
      payload: { definitionId: bibliUncommon.id },
    });
    expect(
      valid.deck.some((card) => card.definitionId === bibliUncommon.id)
    ).toBe(true);
    expect(valid.startingBonusCardApplied).toBe(true);

    const duplicate = reducer(valid, {
      type: "ADD_STARTING_BONUS_CARD",
      payload: { definitionId: bibliUncommon.id },
    });
    expect(duplicate.deck).toHaveLength(valid.deck.length);
  });

  it("filters starting rare card to the chosen character", () => {
    const allCards = buildCardDefsMap();
    const scribeStarterCards = getStarterCards(allCards, "scribe");
    const bibliStarterCards = getStarterCards(allCards, "bibliothecaire");
    const scribeRare = allCards.get("mythic_blow");
    const bibliRare = allCards.get("saga_keeper");
    expect(scribeRare).toBeDefined();
    expect(bibliRare).toBeDefined();
    if (!scribeRare || !bibliRare) return;

    const reducerCardDefs = new Map<string, CardDefinition>([
      [scribeRare.id, scribeRare],
      [bibliRare.id, bibliRare],
      ...scribeStarterCards.map((card) => [card.id, card] as const),
      ...bibliStarterCards.map((card) => [card.id, card] as const),
    ]);

    const reducer = createGameReducer({
      cardDefs: reducerCardDefs,
      enemyDefs: buildEnemyDefsMap(),
      allyDefs: buildAllyDefsMap(),
      rng: makeDeterministicRng("choose-character-starting-rare"),
    });

    const state = {
      ...createNewRun(
        "run-character-filter",
        "run-character-filter",
        scribeStarterCards,
        createRNG("run-character-filter-base")
      ),
      metaBonuses: {
        ...DEFAULT_META_BONUSES,
        startingRareCard: true,
      },
    };

    const next = reducer(state, {
      type: "CHOOSE_CHARACTER",
      payload: { characterId: "bibliothecaire" },
    });

    expect(next.characterId).toBe("bibliothecaire");
    expect(next.deck.some((card) => card.definitionId === bibliRare.id)).toBe(
      true
    );
    expect(next.deck.some((card) => card.definitionId === scribeRare.id)).toBe(
      false
    );
  });

  it("records biome unlock progress for the chosen character", () => {
    const allCards = buildCardDefsMap();
    const scribeStarterCards = getStarterCards(allCards, "scribe");
    const reducer = createGameReducer({
      cardDefs: allCards,
      enemyDefs: buildEnemyDefsMap(),
      allyDefs: buildAllyDefsMap(),
      rng: makeDeterministicRng("choose-character-unlock-progress"),
    });

    const state = createNewRun(
      "run-character-progress",
      "run-character-progress",
      scribeStarterCards,
      createRNG("run-character-progress-base"),
      undefined,
      [],
      undefined,
      undefined,
      [],
      [0],
      0,
      null,
      {},
      {},
      undefined,
      {},
      ["scribe", "bibliothecaire"],
      { scribe: 0, bibliothecaire: 0 }
    );

    expect(state.cardUnlockProgress.byCharacter).toEqual({});

    const next = reducer(state, {
      type: "CHOOSE_CHARACTER",
      payload: { characterId: "bibliothecaire" },
    });

    expect(state.relicIds).toContain("scribe_opening_glyph");
    expect(next.relicIds).toContain("bibliothecaire_margin_tabs");
    expect(next.relicIds).not.toContain("scribe_opening_glyph");

    expect(
      next.cardUnlockProgress.byCharacter?.bibliothecaire?.enteredBiomes.LIBRARY
    ).toBe(1);
    expect(next.cardUnlockProgress.enteredBiomes.LIBRARY).toBe(1);
  });

  it("dev skip to boss room moves the cursor and keeps the boss node reachable", () => {
    const allCards = buildCardDefsMap();
    const scribeStarterCards = getStarterCards(allCards, "scribe");
    const reducer = createGameReducer({
      cardDefs: allCards,
      enemyDefs: buildEnemyDefsMap(),
      allyDefs: buildAllyDefsMap(),
      rng: makeDeterministicRng("dev-skip-to-boss-room"),
    });

    const state = createNewRun(
      "run-dev-skip",
      "run-dev-skip",
      scribeStarterCards,
      createRNG("run-dev-skip-base")
    );
    const bossRoomIndex = getBossRoomIndexForMap(state.map);

    expect(state.currentRoom).toBeLessThan(bossRoomIndex);

    const next = reducer(state, {
      type: "DEV_SKIP_TO_BOSS_ROOM",
    });

    expect(next.currentRoom).toBe(bossRoomIndex);
    expect(getReachableRoomChoiceIndexes(next.map, next.currentRoom)).toContain(
      0
    );
  });
});
