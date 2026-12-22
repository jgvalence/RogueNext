import { describe, expect, it } from "vitest";
import {
  INFINITE_RUN_CONDITION_ID,
  VANILLA_RUN_CONDITION_ID,
} from "@/game/engine/run-conditions";
import { buildNormalConditionChoices } from "./run-condition-choices";

const offered = ["quiet_pockets", "tempered_flesh"];

describe("buildNormalConditionChoices", () => {
  it("puts 'no modifier' first, then the offered modifiers", () => {
    expect(buildNormalConditionChoices(offered, null)).toEqual([
      VANILLA_RUN_CONDITION_ID,
      "quiet_pockets",
      "tempered_flesh",
    ]);
  });

  it.each([VANILLA_RUN_CONDITION_ID, "quiet_pockets", "tempered_flesh"])(
    "keeps the same order when %s is selected",
    (selected) => {
      expect(buildNormalConditionChoices(offered, selected)).toEqual(
        buildNormalConditionChoices(offered, null)
      );
    }
  );

  it("never offers the infinite mode as a modifier", () => {
    expect(
      buildNormalConditionChoices([INFINITE_RUN_CONDITION_ID, ...offered], null)
    ).not.toContain(INFINITE_RUN_CONDITION_ID);
  });

  it("shows a selected modifier that is no longer offered in the last slot", () => {
    expect(buildNormalConditionChoices(offered, "open_grimoire")).toEqual([
      VANILLA_RUN_CONDITION_ID,
      "quiet_pockets",
      "open_grimoire",
    ]);
  });
});
