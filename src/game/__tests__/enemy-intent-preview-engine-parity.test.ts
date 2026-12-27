import { describe, expect, it } from "vitest";

import { buildEnemyDefsMap } from "../data";
import {
  applyBabaYagaAbilityMechanics,
  initializeBabaYagaCombat,
} from "../engine/baba-yaga";
import { getEnemyIntentAbilityExtraEffects } from "../engine/enemy-intent-preview";
import {
  KOSCHEI_IMMORTAL_WARD_HEAL,
  applyKoscheiAbilityMechanics,
  initializeKoscheiCombat,
} from "../engine/koschei";
import { executeOneEnemyTurn } from "../engine/enemies";
import { createRNG } from "../engine/rng";
import {
  SHUB_BROOD_NEST_ID,
  resolveShubPostAbility,
} from "../engine/shub-spawn";
import type { CombatState } from "../schemas/combat-state";
import type { EnemyAbility, EnemyState } from "../schemas/entities";
import { makeTestCombat } from "@/test/factories/game-state";

const enemyDefs = buildEnemyDefsMap();

function makeEnemy(
  definitionId: string,
  overrides: Partial<EnemyState> = {}
): EnemyState {
  const definition = enemyDefs.get(definitionId);
  if (!definition) throw new Error(`Missing enemy definition: ${definitionId}`);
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

function getAbility(definitionId: string, abilityName: string): EnemyAbility {
  const ability = enemyDefs
    .get(definitionId)
    ?.abilities.find((candidate) => candidate.name === abilityName);
  if (!ability)
    throw new Error(`Missing ability ${definitionId}:${abilityName}`);
  return ability;
}

function previewOf(state: CombatState, enemy: EnemyState, abilityName: string) {
  return getEnemyIntentAbilityExtraEffects(
    state,
    enemy,
    getAbility(enemy.definitionId, abilityName)
  );
}

describe("enemy intent preview matches the engine", () => {
  it("koschei Immortal Ward previews the heal the engine applies", () => {
    let state = initializeKoscheiCombat(
      makeTestCombat({ enemies: [makeEnemy("koschei_deathless")] })
    );
    state = {
      ...state,
      enemies: state.enemies.map((enemy) =>
        enemy.definitionId === "koschei_deathless"
          ? { ...enemy, currentHp: enemy.maxHp - 40 }
          : enemy
      ),
    };
    const koschei = state.enemies.find(
      (enemy) => enemy.definitionId === "koschei_deathless"
    )!;

    const heal = previewOf(state, koschei, "Immortal Ward").find(
      (extra) => extra.type === "HEAL_SELF"
    );
    expect(heal).toMatchObject({ type: "HEAL_SELF", value: 6 });
    expect(KOSCHEI_IMMORTAL_WARD_HEAL).toBe(6);

    const after = applyKoscheiAbilityMechanics(
      state,
      koschei.instanceId,
      "Immortal Ward",
      "player",
      createRNG("koschei-ward-preview")
    );
    const healed =
      after.enemies.find((enemy) => enemy.instanceId === koschei.instanceId)!
        .currentHp - koschei.currentHp;
    expect(heal && "value" in heal ? heal.value : null).toBe(healed);
  });

  it.each([
    { phaseTwo: false, expectedBlock: 4 },
    { phaseTwo: true, expectedBlock: 6 },
  ])(
    "baba yaga Bones punishment previews the engine block (phase 2: $phaseTwo)",
    ({ phaseTwo, expectedBlock }) => {
      const state = initializeBabaYagaCombat(
        makeTestCombat({
          enemies: [
            makeEnemy("baba_yaga_hut", {
              mechanicFlags: {
                baba_yaga_hut_face: 1,
                baba_yaga_hut_turns_until_rotate: 2,
                ...(phaseTwo ? { baba_yaga_hut_phase2: 1 } : {}),
              },
            }),
          ],
        })
      );
      const baba = state.enemies[0]!;

      const preview = previewOf(state, baba, "Stomping Legs");
      expect(preview).toEqual([
        { source: "ability", type: "GAIN_BLOCK_SELF", value: expectedBlock },
      ]);

      const after = applyBabaYagaAbilityMechanics(state, baba.instanceId);
      expect(after.enemies[0]!.block - baba.block).toBe(expectedBlock);
    }
  );

  it("baba yaga Witchfire and Soul Stew have no phantom extras", () => {
    const state = initializeBabaYagaCombat(
      makeTestCombat({
        enemies: [
          makeEnemy("baba_yaga_hut", {
            mechanicFlags: {
              baba_yaga_hut_face: 0,
              baba_yaga_hut_turn_attacks: 2,
            },
          }),
        ],
      })
    );
    const baba = state.enemies[0]!;

    expect(previewOf(state, baba, "Witchfire")).toEqual([]);
    expect(previewOf(state, baba, "Soul Stew")).toEqual([]);
  });

  it("medusa Petrifying Gaze does not preview a Dazed the engine never adds", () => {
    const state = makeTestCombat({ enemies: [makeEnemy("medusa")] });
    const medusa = state.enemies[0]!;

    expect(
      previewOf(state, medusa, "Petrifying Gaze").some(
        (extra) => extra.type === "ADD_CARD_TO_DISCARD"
      )
    ).toBe(false);
  });

  it.each([
    { phaseTwo: false, expectedDazed: 0 },
    { phaseTwo: true, expectedDazed: 1 },
  ])(
    "shub Eldritch Veil previews the Dazed added in phase 2 (phase 2: $phaseTwo)",
    ({ phaseTwo, expectedDazed }) => {
      const state = makeTestCombat({
        discardPile: [],
        enemies: [
          makeEnemy("shub_spawn", {
            currentHp: 60,
            mechanicFlags: phaseTwo ? { shub_spawn_phase2: 1 } : {},
          }),
          makeEnemy(SHUB_BROOD_NEST_ID),
        ],
      });
      const shub = state.enemies[0]!;

      const previewDazed = previewOf(state, shub, "Eldritch Veil")
        .filter(
          (extra) =>
            extra.type === "ADD_CARD_TO_DISCARD" && extra.cardId === "dazed"
        )
        .reduce(
          (total, extra) => total + ("value" in extra ? extra.value : 0),
          0
        );
      expect(previewDazed).toBe(expectedDazed);

      const after = resolveShubPostAbility(
        state,
        shub.instanceId,
        "Eldritch Veil",
        enemyDefs
      );
      const engineDazed = after.discardPile.filter(
        (card) => card.definitionId === "dazed"
      ).length;
      expect(engineDazed).toBe(expectedDazed);
    }
  );

  const mirror = enemyDefs.get("tezcatlipoca_echo")!;
  it.each(mirror.abilities.map((ability, i) => [ability.name, i] as const))(
    "tezcatlipoca announces what its Attack echo takes after %s",
    (abilityName, intentIndex) => {
      for (const enemyDamageScale of [0.6, 0.85, 1, 1.5, 2.25])
        for (const weak of [false, true])
          for (const vulnerable of [false, true]) {
            const fight = (echo: number) => {
              const enemy = makeEnemy("tezcatlipoca_echo", {
                intentIndex,
                buffs: weak ? [{ type: "WEAK", stacks: 2 }] : [],
                mechanicFlags: {
                  tezcatlipoca_echo_slot_1_family: echo > 0 ? 1 : 0,
                  tezcatlipoca_echo_slot_1_value: echo,
                },
              });
              const state = makeTestCombat({
                enemies: [enemy],
                enemyDamageScale,
              });
              state.player = {
                ...state.player,
                currentHp: 300,
                maxHp: 300,
                block: 0,
                buffs: vulnerable ? [{ type: "VULNERABLE", stacks: 2 }] : [],
              };
              return { state, enemy };
            };
            const hpLost = (echo: number) => {
              const { state, enemy } = fight(echo);
              const after = executeOneEnemyTurn(
                state,
                enemy,
                mirror,
                createRNG("mirror-echo"),
                enemyDefs
              );
              return 300 - after.player.currentHp;
            };
            const { state, enemy } = fight(12);
            expect(previewOf(state, enemy, abilityName)).toEqual([
              {
                source: "ability",
                type: "TEZCATLIPOCA_MIRROR_ECHO",
                family: "ATTACK",
                value: hpLost(12) - hpLost(0),
              },
            ]);
          }
    }
  );
});
