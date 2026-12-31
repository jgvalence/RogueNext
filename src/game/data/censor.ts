import type { EnemyDefinition } from "../schemas/entities";

/** The final boss, met after a victory and never on the way. */
export const CENSOR_ID = "the_censor";

export const censorDefinition: EnemyDefinition = {
  id: CENSOR_ID,
  name: "The Censor",
  maxHp: 430,
  speed: 4,
  tier: 3,
  biome: "LIBRARY",
  role: "HYBRID",
  isBoss: true,
  isElite: false,
  isScriptedOnly: true,
  abilities: [
    {
      name: "Red Pencil",
      weight: 2,
      target: "PLAYER",
      effects: [{ type: "DAMAGE", value: 21 }],
    },
    {
      name: "Struck Lines",
      weight: 2,
      target: "PLAYER",
      effects: [
        { type: "DAMAGE", value: 11 },
        { type: "DAMAGE", value: 11 },
      ],
    },
    {
      name: "Blackout",
      weight: 1,
      target: "PLAYER",
      effects: [
        { type: "BLOCK", value: 30 },
        { type: "APPLY_DEBUFF", value: 1, buff: "WEAK", duration: 2 },
      ],
    },
    {
      name: "Placed on the Index",
      weight: 1,
      target: "PLAYER",
      effects: [
        { type: "DAMAGE", value: 15 },
        { type: "APPLY_DEBUFF", value: 1, buff: "VULNERABLE", duration: 2 },
      ],
    },
    {
      name: "Ready for Press",
      weight: 1,
      target: "PLAYER",
      effects: [{ type: "DAMAGE", value: 29 }],
      conditionalWeights: [
        {
          condition: { type: "ENEMY_HP_BELOW_PCT", threshold: 34 },
          weightMultiplier: 3,
        },
      ],
    },
  ],
};
