import { describe, expect, it } from "vitest";

import { buildCardDefsMap, buildEnemyDefsMap } from "../data";
import { playCard } from "../engine/cards";
import {
  getCernunnosUiState,
  initializeCernunnosCombat,
  resolveCernunnosPostAbility,
  triggerCernunnosPhaseTwo,
} from "../engine/cernunnos-shade";
import {
  getDagdaUiState,
  initializeDagdaCombat,
  resolveDagdaPostAbility,
  synchronizeDagdaCombatState,
  triggerDagdaPhaseTwo,
} from "../engine/dagda-shadow";
import { CARD_HP_FLOOR_FLAG } from "../engine/damage";
import { resolveEffects } from "../engine/effects";
import { executeOneEnemyTurn } from "../engine/enemies";
import { getEnemyIntentAbilityExtraEffects } from "../engine/enemy-intent-preview";
import { createRNG } from "../engine/rng";
import type { CardDefinition } from "../schemas/cards";
import type { CombatState } from "../schemas/combat-state";
import type { EnemyState } from "../schemas/entities";

const enemyDefs = buildEnemyDefsMap();

function makeEnemyState(
  definitionId: string,
  overrides: Partial<EnemyState> = {}
): EnemyState {
  const definition = enemyDefs.get(definitionId);
  if (!definition) {
    throw new Error(`Missing enemy definition: ${definitionId}`);
  }

  return {
    instanceId: `${definitionId}-1`,
    definitionId,
    name: definition.name,
    isBoss: definition.isBoss,
    isElite: definition.isElite,
    currentHp: definition.maxHp,
    maxHp: definition.maxHp,
    block: 0,
    mechanicFlags: {},
    speed: definition.speed,
    buffs: [],
    intentIndex: 0,
    ...overrides,
  };
}

function makeCombatState(
  enemies: EnemyState[],
  overrides: Partial<CombatState> = {}
): CombatState {
  return {
    floor: 1,
    difficultyLevel: 0,
    enemyDamageScale: 1,
    turnNumber: 1,
    phase: "PLAYER_TURN",
    player: {
      currentHp: 80,
      maxHp: 80,
      block: 0,
      energyCurrent: 6,
      energyMax: 6,
      inkCurrent: 4,
      inkMax: 10,
      inkPerCardChance: 0,
      inkPerCardValue: 1,
      regenPerTurn: 0,
      firstHitDamageReductionPercent: 0,
      drawCount: 5,
      speed: 0,
      strength: 0,
      focus: 0,
      buffs: [],
    },
    allies: [],
    enemies,
    drawPile: [],
    hand: [],
    discardPile: [],
    exhaustPile: [],
    pendingHandOverflowExhaust: 0,
    drawDebugHistory: [],
    inkPowerUsedThisTurn: false,
    usedInkPowersThisTurn: [],
    firstHitReductionUsed: false,
    playerDisruption: {
      extraCardCost: 0,
      drawPenalty: 0,
      drawsToDiscardRemaining: 0,
      freezeNextDrawsRemaining: 0,
      frozenHandCardIds: [],
      disabledInkPowers: [],
    },
    nextPlayerDisruption: {
      extraCardCost: 0,
      drawPenalty: 0,
      drawsToDiscardRemaining: 0,
      freezeNextDrawsRemaining: 0,
      frozenHandCardIds: [],
      disabledInkPowers: [],
    },
    ...overrides,
  };
}

function getEnemy(state: CombatState, definitionId: string): EnemyState {
  const enemy = state.enemies.find(
    (entry) => entry.definitionId === definitionId
  );
  if (!enemy) {
    throw new Error(`Missing enemy in combat: ${definitionId}`);
  }
  return enemy;
}

describe("celtic bosses", () => {
  it("dagda starts combat with a cauldron in play", () => {
    const state = initializeDagdaCombat(
      makeCombatState([makeEnemyState("dagda_shadow")]),
      enemyDefs
    );

    expect(
      state.enemies.some((enemy) => enemy.definitionId === "dagda_cauldron")
    ).toBe(true);
    expect(
      getDagdaUiState(getEnemy(state, "dagda_shadow"))?.cauldronPresent
    ).toBe(true);
  });

  it("dagda feast brew resolves after two actions and then flips to famine", () => {
    const dagdaId = "dagda-shadow-test";
    let state = initializeDagdaCombat(
      makeCombatState([
        makeEnemyState("dagda_shadow", {
          instanceId: dagdaId,
          currentHp: 140,
        }),
      ]),
      enemyDefs
    );

    state = resolveDagdaPostAbility(state, dagdaId, "Club of Ruin", enemyDefs);
    expect(getDagdaUiState(getEnemy(state, "dagda_shadow"))?.progress).toBe(1);

    state = resolveDagdaPostAbility(state, dagdaId, "Famine Curse", enemyDefs);

    expect(getEnemy(state, "dagda_shadow").currentHp).toBe(132);
    expect(
      getEnemy(state, "dagda_shadow").buffs.find(
        (buff) => buff.type === "STRENGTH"
      )?.stacks
    ).toBe(2);
    expect(getDagdaUiState(getEnemy(state, "dagda_shadow"))?.brewType).toBe(
      "FAMINE"
    );
    expect(getDagdaUiState(getEnemy(state, "dagda_shadow"))?.progress).toBe(0);
  });

  it("destroying Dagda's cauldron cancels the brew until Cauldron Steam restores it", () => {
    const dagdaId = "dagda-shadow-test";
    let state = initializeDagdaCombat(
      makeCombatState([
        makeEnemyState("dagda_shadow", {
          instanceId: dagdaId,
          currentHp: 140,
        }),
      ]),
      enemyDefs
    );

    state = {
      ...state,
      enemies: state.enemies.map((enemy) =>
        enemy.definitionId === "dagda_cauldron"
          ? { ...enemy, currentHp: 0 }
          : enemy
      ),
    };
    state = synchronizeDagdaCombatState(state);
    state = resolveDagdaPostAbility(state, dagdaId, "Club of Ruin", enemyDefs);

    expect(
      state.enemies.some((enemy) => enemy.definitionId === "dagda_cauldron")
    ).toBe(false);
    expect(getEnemy(state, "dagda_shadow").currentHp).toBe(140);

    state = resolveDagdaPostAbility(
      state,
      dagdaId,
      "Cauldron Steam",
      enemyDefs
    );

    expect(
      state.enemies.some((enemy) => enemy.definitionId === "dagda_cauldron")
    ).toBe(true);
  });

  it("dagda's cauldron arrives armored and grows with him", () => {
    const small = initializeDagdaCombat(
      makeCombatState([makeEnemyState("dagda_shadow")]),
      enemyDefs
    );
    expect(getEnemy(small, "dagda_cauldron")).toMatchObject({
      currentHp: 20,
      maxHp: 20,
      block: 8,
    });
    const tall = initializeDagdaCombat(
      makeCombatState([
        makeEnemyState("dagda_shadow", { currentHp: 210, maxHp: 210 }),
      ]),
      enemyDefs
    );
    expect(getEnemy(tall, "dagda_cauldron")).toMatchObject({
      currentHp: 32,
      maxHp: 32,
      block: 8,
    });
  });

  it("dagda's cauldron always takes two cards to break", () => {
    const cardDefs = new Map<string, CardDefinition>([
      [
        "sweep",
        {
          ...buildCardDefsMap().get("strike")!,
          id: "sweep",
          energyCost: 0,
          targeting: "ALL_ENEMIES",
          effects: [
            { type: "DAMAGE", value: 60 },
            { type: "DAMAGE", value: 60 },
          ],
        },
      ],
    ]);
    const card = (instanceId: string) => ({
      instanceId,
      definitionId: "sweep",
      upgraded: false,
    });
    const rng = createRNG("cauldron");
    const start = initializeDagdaCombat(
      makeCombatState(
        [makeEnemyState("dagda_shadow", { currentHp: 900, maxHp: 1320 })],
        { hand: [card("a"), card("b")] }
      ),
      enemyDefs
    );
    expect(getEnemy(start, "dagda_cauldron").maxHp).toBe(200);
    const weak = {
      ...start,
      enemies: start.enemies.map((enemy) =>
        enemy.definitionId === "dagda_cauldron"
          ? { ...enemy, currentHp: 32, maxHp: 32 }
          : enemy
      ),
    };
    const once = playCard(weak, "a", null, false, cardDefs, rng);
    expect(getEnemy(once, "dagda_cauldron")).toMatchObject({
      currentHp: 16,
      block: 0,
    });
    // Dagda himself takes it all, and the limit is gone with the card.
    expect(getEnemy(once, "dagda_shadow").currentHp).toBe(780);
    expect(getEnemy(once, "dagda_cauldron").mechanicFlags).not.toHaveProperty(
      CARD_HP_FLOOR_FLAG
    );
    const twice = playCard(once, "b", null, false, cardDefs, rng);
    expect(
      twice.enemies.some(
        ({ definitionId }) => definitionId === "dagda_cauldron"
      )
    ).toBe(false);
  });

  it("dagda phase 2 brings the cauldron back a turn before it serves", () => {
    const dagda = makeEnemyState("dagda_shadow", { currentHp: 60 });
    const definition = enemyDefs.get("dagda_shadow")!;
    const strengthOf = (state: CombatState) =>
      getEnemy(state, "dagda_shadow").buffs.find(
        ({ type }) => type === "STRENGTH"
      )?.stacks ?? 0;
    const act = (state: CombatState) =>
      executeOneEnemyTurn(
        state,
        getEnemy(state, "dagda_shadow"),
        definition,
        createRNG("dagda-return"),
        enemyDefs
      );

    const back = act(makeCombatState([dagda]));
    expect(getEnemy(back, "dagda_cauldron").block).toBe(8);
    expect(strengthOf(back)).toBe(0);
    expect(getDagdaUiState(getEnemy(back, "dagda_shadow"))).toMatchObject({
      phaseTwo: true,
      progress: 1,
    });
    // From then on, every action serves.
    const served = act(back);
    expect(strengthOf(served)).toBe(3);
    expect(getDagdaUiState(getEnemy(served, "dagda_shadow"))).toMatchObject({
      brewType: "FAMINE",
      progress: 1,
    });
  });

  it("dagda announces the brew that the start of phase 2 makes stronger", () => {
    const flags = { dagda_shadow_brew_progress: 1 };
    const start = initializeDagdaCombat(
      makeCombatState([
        makeEnemyState("dagda_shadow", { currentHp: 60, mechanicFlags: flags }),
      ]),
      enemyDefs
    );
    const state = {
      ...start,
      enemies: start.enemies.map((enemy) =>
        enemy.definitionId === "dagda_cauldron"
          ? {
              ...enemy,
              mechanicFlags: {
                ...enemy.mechanicFlags,
                dagda_cauldron_brew_progress: 1,
              },
            }
          : enemy
      ),
    };
    const dagda = getEnemy(state, "dagda_shadow");
    const definition = enemyDefs.get("dagda_shadow")!;
    const announced = getEnemyIntentAbilityExtraEffects(
      state,
      dagda,
      definition.abilities[0]!,
      "player"
    );
    expect(announced).toContainEqual(
      expect.objectContaining({ type: "GAIN_STRENGTH_SELF", value: 3 })
    );
    const after = executeOneEnemyTurn(
      state,
      dagda,
      definition,
      createRNG("dagda-announced"),
      enemyDefs
    );
    expect(
      getEnemy(after, "dagda_shadow").buffs.find(
        ({ type }) => type === "STRENGTH"
      )?.stacks
    ).toBe(3);
  });

  it("dagda phase 2 brews on every action", () => {
    const dagdaId = "dagda-shadow-test";
    let state = initializeDagdaCombat(
      makeCombatState([
        makeEnemyState("dagda_shadow", {
          instanceId: dagdaId,
          mechanicFlags: {
            dagda_shadow_phase2: 1,
          },
        }),
      ]),
      enemyDefs
    );

    state = triggerDagdaPhaseTwo(state, dagdaId, enemyDefs);

    expect(getDagdaUiState(getEnemy(state, "dagda_shadow"))?.phaseTwo).toBe(
      true
    );
    expect(getDagdaUiState(getEnemy(state, "dagda_shadow"))?.progress).toBe(1);
  });

  it("cernunnos crown caps early hits, breaks after three hits, then exposes the boss", () => {
    const rng = createRNG("cernunnos-hits");
    const cernunnosId = "cernunnos-test";
    let state = initializeCernunnosCombat(
      makeCombatState([
        makeEnemyState("cernunnos_shade", { instanceId: cernunnosId }),
      ])
    );

    for (let index = 0; index < 3; index += 1) {
      state = resolveEffects(
        state,
        [{ type: "DAMAGE", value: 20 }],
        {
          source: "player",
          target: { type: "enemy", instanceId: cernunnosId },
        },
        rng
      );
    }

    expect(getEnemy(state, "cernunnos_shade").currentHp).toBe(93);
    expect(
      getCernunnosUiState(getEnemy(state, "cernunnos_shade"))?.exposed
    ).toBe(true);

    state = resolveEffects(
      state,
      [{ type: "DAMAGE", value: 10 }],
      {
        source: "player",
        target: { type: "enemy", instanceId: cernunnosId },
      },
      rng
    );

    expect(getEnemy(state, "cernunnos_shade").currentHp).toBe(78);
  });

  it("cernunnos regrows antlers faster in phase 2", () => {
    const cernunnosId = "cernunnos-test";
    let phaseOne = initializeCernunnosCombat(
      makeCombatState([
        makeEnemyState("cernunnos_shade", {
          instanceId: cernunnosId,
          mechanicFlags: {
            cernunnos_shade_antler_layers: 0,
          },
        }),
      ])
    );
    phaseOne = resolveCernunnosPostAbility(phaseOne, cernunnosId);
    expect(
      getCernunnosUiState(getEnemy(phaseOne, "cernunnos_shade"))?.antlerLayers
    ).toBe(1);

    let phaseTwo = initializeCernunnosCombat(
      makeCombatState([
        makeEnemyState("cernunnos_shade", {
          instanceId: cernunnosId,
          mechanicFlags: {
            cernunnos_shade_phase2: 1,
            cernunnos_shade_antler_layers: 0,
          },
        }),
      ])
    );
    phaseTwo = triggerCernunnosPhaseTwo(phaseTwo, cernunnosId, enemyDefs);
    phaseTwo = resolveCernunnosPostAbility(phaseTwo, cernunnosId);

    expect(
      phaseTwo.enemies.some((enemy) => enemy.definitionId === "amber_hound")
    ).toBe(true);
    expect(
      getCernunnosUiState(getEnemy(phaseTwo, "cernunnos_shade"))?.antlerLayers
    ).toBe(2);
  });
});
