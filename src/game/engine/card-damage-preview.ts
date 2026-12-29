import type { CardDefinition } from "../schemas/cards";
import type { CombatState } from "../schemas/combat-state";
import { playCard } from "./cards";
import { createRNG } from "./rng";

interface CardDamagePreviewInput {
  combat: CombatState;
  cardInstanceId: string;
  /** Targeting of the variant being previewed (an inked card can differ). */
  targeting: CardDefinition["targeting"];
  useInked: boolean;
  attackBonus: number;
  cardDefs: Map<string, CardDefinition>;
}

/**
 * HP each living enemy would lose if the card were played on it now.
 *
 * The engine plays the card on the immutable state, so every damage effect,
 * Armor, debuff and boss rule counts without being described twice. Hits are
 * read from the feedback journal rather than from the final HP, so a heal set
 * off by the same play cannot hide them. The loss never exceeds the HP left.
 * Relics that react to a played card are applied by the reducer afterwards and
 * are not included.
 */
export function buildCardDamagePreview({
  combat,
  cardInstanceId,
  targeting,
  useInked,
  attackBonus,
  cardDefs,
}: CardDamagePreviewInput): Map<string, number> {
  const result = new Map<string, number>();
  if (targeting !== "SINGLE_ENEMY" && targeting !== "ALL_ENEMIES")
    return result;

  const previousSequence = combat.feedback?.sequence ?? 0;
  // A separate seed: the preview must neither consume nor reveal the run's RNG.
  // A coin toss always falls on its worse side: only sure damage is announced.
  const rng = () => ({
    ...createRNG("card-damage-preview"),
    next: () => 0.999,
  });
  const play = (targetId: string | null) =>
    playCard(combat, cardInstanceId, targetId, useInked, cardDefs, rng(), {
      attackBonus,
    });
  const hpLost = (after: CombatState, enemyId: string) =>
    (after.feedback?.events ?? []).reduce(
      (total, event) =>
        event.id > previousSequence &&
        event.kind === "hit" &&
        event.target === enemyId
          ? total + (event.amount ?? 0)
          : total,
      0
    );

  const groupResult = targeting === "ALL_ENEMIES" ? play(null) : null;
  for (const enemy of combat.enemies) {
    if (enemy.currentHp <= 0) continue;
    const lost = hpLost(
      groupResult ?? play(enemy.instanceId),
      enemy.instanceId
    );
    if (lost > 0) result.set(enemy.instanceId, lost);
  }
  return result;
}
