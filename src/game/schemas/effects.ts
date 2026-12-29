import { z } from "zod";
import { BuffType, EffectType, InkPowerType } from "./enums";

export const EffectSchema = z.object({
  type: EffectType,
  value: z.number(),
  /** Highest total a BLOCK_PER_DEBUFF effect may grant, before Focus. */
  limit: z.number().int().positive().optional(),
  /** Stacks a DRAW_IF_TARGET_HAS_DEBUFF effect waits for. */
  threshold: z.number().int().positive().optional(),
  buff: BuffType.optional(),
  scalingBuff: BuffType.optional(),
  damageBonus: z
    .discriminatedUnion("trigger", [
      z.object({
        trigger: z.literal("PLAYER_DRAW"),
        value: z.number(),
        limit: z.number().int().positive(),
      }),
      z.object({ trigger: z.literal("ARCHIVE"), value: z.number() }),
    ])
    .optional(),
  /** What a COIN_FLIP gives when the coin falls on its other side. */
  otherwise: z
    .object({
      damage: z.number().int().nonnegative(),
      energy: z.number().int().nonnegative(),
    })
    .optional(),
  duration: z.number().optional(),
  cardId: z.string().optional(),
  copySourceCard: z.boolean().optional(),
  inkPower: z.union([InkPowerType, z.literal("ALL")]).optional(),
});
export type Effect = z.infer<typeof EffectSchema>;
