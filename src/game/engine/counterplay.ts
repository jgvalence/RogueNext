import { getReplacedAttack } from "../data/signature-attacks";
import type { Effect } from "../schemas/effects";

/** The second blow of an attack that exists because the hero has allies. */
export function getCounterplayStrike(
  abilityName: string,
  livingAllies: number
): { target: "player" | "all_allies"; effects: Effect[] } | null {
  if (livingAllies <= 0) return null;
  const strikeAllies = (value: number) => ({
    target: "all_allies" as const,
    effects: [{ type: "DAMAGE" as const, value }],
  });
  switch (getReplacedAttack(abilityName)) {
    case "Split Assault":
      return strikeAllies(4);
    case "Predator Formation":
      return strikeAllies(6);
    case "Dominion Sweep":
    case "Struck Lines":
      return strikeAllies(8);
    case "Ally Reckoning":
    case "Placed on the Index":
      return {
        target: "player",
        effects: [
          { type: "DAMAGE", value: livingAllies * 3 },
          {
            type: "APPLY_DEBUFF",
            value: Math.min(2, livingAllies),
            buff: "VULNERABLE",
            duration: 2,
          },
        ],
      };
    default:
      return null;
  }
}
