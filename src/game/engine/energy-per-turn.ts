import { GAME_CONSTANTS } from "../constants";
import type { RunState } from "../schemas/run-state";

/** Relics that give 1 Energy on every turn, or on every turn but the first. */
export const ENERGY_RELIC_IDS = [
  "energy_crystal",
  "cursed_diacrit",
  "philosophers_tome",
  "deathless_bone",
  "solar_disc",
  "beast_bog_heart",
];

/** Energy the hero can count on each turn, before playing any card. */
export function getEnergyPerTurn({
  metaBonuses,
  relicIds,
}: Pick<RunState, "metaBonuses" | "relicIds">): number {
  return (
    GAME_CONSTANTS.STARTING_ENERGY +
    (metaBonuses?.extraEnergyMax ?? 0) +
    ENERGY_RELIC_IDS.filter((id) => relicIds.includes(id)).length
  );
}
