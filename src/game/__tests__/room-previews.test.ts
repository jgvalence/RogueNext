import { buyShopReroll, getShopRerollPrice } from "../engine/merchant";
import { describe, expect, it } from "vitest";
import { allCardDefinitions } from "../data";
import { createRNG } from "../engine/rng";
import {
  getEventChoiceBlock,
  previewEventChoice,
} from "../engine/event-choice-preview";
import { applyHealRoom, createNewRun, getHpAfterHealRoom } from "../engine/run";
import {
  EVENTS,
  applyEventChoice,
  getVaultRelicPrice,
  isEventChoiceAvailable,
  pickVaultRelics,
} from "../engine/run-events";
import type { RunState } from "../schemas/run-state";

function makeRun(overrides: Partial<RunState> = {}): RunState {
  const starters = allCardDefinitions.filter((card) => card.isStarterCard);
  return {
    ...createNewRun("run", "previews", starters, createRNG("previews")),
    playerCurrentHp: 40,
    playerMaxHp: 80,
    gold: 200,
    ...overrides,
  };
}

const states: Array<[string, RunState]> = [
  ["wounded", makeRun()],
  ["full HP", makeRun({ playerCurrentHp: 80 })],
  ["nearly dead and poor", makeRun({ playerCurrentHp: 3, gold: 5 })],
];

describe("event choices announce what they do", () => {
  it.each(EVENTS.map((event) => [event.id, event] as const))(
    "%s",
    (_id, event) => {
      for (const [label, state] of states) {
        event.choices.forEach((choice, index) => {
          const where = `${event.id}/${index} (${label})`;
          const available = isEventChoiceAvailable(state, choice);
          expect(getEventChoiceBlock(state, choice) === null, where).toBe(
            available
          );
          const shown = previewEventChoice(state, choice);
          if (!available) {
            expect(shown.hpAfter, where).toBeNull();
            return;
          }

          const relic = choice.requiresRelicChoice
            ? pickVaultRelics(state)[0]!
            : undefined;
          const after = applyEventChoice(state, event, index, relic?.id);
          expect(shown.hpAfter, where).toBe(after.playerCurrentHp);
          // HP above a lowered maximum belong to the max HP price.
          expect(shown.hp, where).toBe(
            after.playerCurrentHp -
              Math.min(state.playerCurrentHp, after.playerMaxHp)
          );
          expect(shown.maxHp, where).toBe(
            after.playerMaxHp - state.playerMaxHp
          );
          // The relic comes with its own price, shown when it is chosen.
          const extraPrice = relic
            ? getVaultRelicPrice(relic) - choice.goldCost!
            : 0;
          expect(shown.gold - extraPrice, where).toBe(after.gold - state.gold);
          expect(shown.relics + (relic ? 1 : 0), where).toBe(
            after.relicIds.length - state.relicIds.length
          );
          expect(shown.allies, where).toBe(
            after.allyIds.length - state.allyIds.length
          );
          expect(
            shown.addedCards.reduce((total, card) => total + card.count, 0),
            where
          ).toBe(after.deck.length - state.deck.length);
        });
      }
    }
  );

  it("does not change the run while previewing it", () => {
    const state = makeRun();
    const before = JSON.stringify(state);
    for (const event of EVENTS)
      for (const choice of event.choices) previewEventChoice(state, choice);
    expect(JSON.stringify(state)).toBe(before);
  });

  it("says why a choice is closed", () => {
    const paid = EVENTS.flatMap((event) => event.choices).find(
      (choice) => (choice.goldCost ?? 0) > 0
    )!;
    expect(getEventChoiceBlock(makeRun({ gold: 0 }), paid)).toBe("gold");
  });

  it("charges a pending purge only once after a reload", () => {
    const event = EVENTS.find((entry) =>
      entry.choices.some(
        (choice) =>
          choice.requiresPurge && isEventChoiceAvailable(makeRun(), choice)
      )
    )!;
    const index = event.choices.findIndex((choice) => choice.requiresPurge);
    const paid = applyEventChoice(makeRun(), event, index);
    const reloaded = JSON.parse(JSON.stringify(paid)) as RunState;
    expect(reloaded.pendingEventPurge).toBe(true);
    expect(applyEventChoice(reloaded, event, index)).toBe(reloaded);
  });
});

describe("rest preview", () => {
  it.each([
    [40, []],
    [70, []],
    [80, []],
    [40, ["russian_frost_ledger"]],
  ])("from %i HP with %j", (playerCurrentHp, relicIds) => {
    const state = makeRun({ playerCurrentHp, relicIds });
    expect(applyHealRoom(state).playerCurrentHp).toBe(
      getHpAfterHealRoom(state)
    );
  });

  it("counts the Frost Ledger in the shown healing", () => {
    expect(getHpAfterHealRoom(makeRun({ relicIds: [] }))).toBe(64);
    expect(
      getHpAfterHealRoom(makeRun({ relicIds: ["russian_frost_ledger"] }))
    ).toBe(68);
  });
});

describe("shop reroll price", () => {
  it("shows the Legba Key reroll as free and lets an empty purse use it", () => {
    const relicIds = ["african_legba_key"];
    expect(getShopRerollPrice(1, 0, 0, relicIds)).toBe(0);
    expect(getShopRerollPrice(1, 1, 0, relicIds)).toBeGreaterThan(0);
    expect(getShopRerollPrice(1, 0, 0, [])).toBeGreaterThan(0);
    expect(buyShopReroll(makeRun({ gold: 0, relicIds }))?.gold).toBe(0);
    expect(buyShopReroll(makeRun({ gold: 0, relicIds: [] }))).toBeNull();
  });
});
