import { describe, expect, it } from "vitest";
import { makeTestCombat } from "@/test/factories/game-state";
import { i18n } from "@/lib/i18n";
import { localizeCardDescription } from "@/lib/i18n/card-text";
import { buildCardDefsMap } from "../data";
import { buildCardDamagePreview } from "../engine/card-damage-preview";
import { getCardPlayDetails, playCard } from "../engine/cards";
import { startPlayerTurn } from "../engine/combat";
import { drawCards } from "../engine/deck";
import { applyInkPower } from "../engine/ink";
import { createRNG } from "../engine/rng";
import type { CombatState } from "../schemas/combat-state";

const defs = buildCardDefsMap();
const HP = 500;

interface Play {
  id: string;
  upgraded?: boolean;
  branch?: "A" | "B";
  inked?: boolean;
}

function withCard(
  { id, upgraded = false, branch = "A" }: Play,
  { armor = 0, enemies = 1 } = {}
): CombatState {
  const state = makeTestCombat({
    hand: [
      { instanceId: "card", definitionId: id, upgraded, upgradeBranch: branch },
    ],
    drawPile: Array.from({ length: 10 }, (_, i) => ({
      instanceId: `draw-${i}`,
      definitionId: "defend",
      upgraded: false,
    })),
    discardPile: [
      { instanceId: "old", definitionId: "defend", upgraded: false },
    ],
  });
  const enemy = state.enemies[0]!;
  state.enemies = Array.from({ length: enemies }, (_, i) => ({
    ...enemy,
    instanceId: `e${i + 1}`,
    currentHp: HP,
    maxHp: HP,
    block: armor,
  }));
  state.player.energyCurrent = 20;
  state.player.inkCurrent = 15;
  state.player.inkMax = 30;
  return state;
}

/** Preview and real HP loss, with different seeds on purpose. */
function compare(state: CombatState, play: Play) {
  const targeting = getCardPlayDetails(
    state,
    defs.get(play.id)!,
    play.upgraded ?? false,
    play.inked ?? false,
    0,
    play.branch
  ).effectiveTargeting;
  const preview = buildCardDamagePreview({
    combat: state,
    cardInstanceId: "card",
    targeting,
    useInked: play.inked ?? false,
    attackBonus: 0,
    cardDefs: defs,
  });
  const rng = createRNG("the-real-play");
  // A coin toss is announced on its worse side, so it is played on that side.
  if (defs.get(play.id)!.effects.some(({ type }) => type === "COIN_FLIP"))
    rng.next = () => 0.999;
  const after = playCard(state, "card", "e1", play.inked ?? false, defs, rng);
  const lost = after.enemies.map(
    (e, i) => state.enemies[i]!.currentHp - e.currentHp
  );
  return {
    preview: state.enemies.map((e, i) =>
      targeting === "SINGLE_ENEMY" && i > 0
        ? 0
        : (preview.get(e.instanceId) ?? 0)
    ),
    lost: targeting === "SINGLE_ENEMY" ? lost.map((v, i) => (i ? 0 : v)) : lost,
  };
}

const variants: Array<Omit<Play, "id">> = [
  {},
  { upgraded: true, branch: "A" },
  { upgraded: true, branch: "B" },
  { inked: true },
  { upgraded: true, branch: "A", inked: true },
  { upgraded: true, branch: "B", inked: true },
];

describe("card damage preview", () => {
  it("matches the HP lost for every attack, upgrade branch and ink variant", () => {
    const gaps: string[] = [];
    let checked = 0;
    for (const def of defs.values()) {
      if (def.type !== "ATTACK") continue;
      for (const variant of variants) {
        if (variant.inked && !def.inkedVariant) continue;
        for (const armor of [0, 5]) {
          for (const enemies of [1, 3]) {
            const play = { id: def.id, ...variant };
            const { preview, lost } = compare(
              withCard(play, { armor, enemies }),
              play
            );
            checked++;
            if (preview.join() !== lost.join())
              gaps.push(
                `${JSON.stringify(play)} armor ${armor}: ${preview} / ${lost}`
              );
          }
        }
      }
    }
    expect(gaps).toEqual([]);
    expect(checked).toBeGreaterThan(2000);
  });

  it("shows the damage of the Fool's starter attack", () => {
    const { preview, lost } = compare(withCard({ id: "frappe_folle" }), {
      id: "frappe_folle",
    });
    expect(preview[0]).toBeGreaterThan(0);
    expect(preview).toEqual(lost);
  });

  it("never announces more than the HP left, and leaves the state untouched", () => {
    const state = withCard({ id: "strike" });
    state.enemies[0]!.currentHp = 2;
    const before = JSON.stringify(state);
    const preview = buildCardDamagePreview({
      combat: state,
      cardInstanceId: "card",
      targeting: "SINGLE_ENEMY",
      useInked: false,
      attackBonus: 3,
      cardDefs: defs,
    });
    expect(preview.get("e1")).toBe(2);
    expect(JSON.stringify(state)).toBe(before);
  });
});

describe("Librarian synergies read the same everywhere (VIS-06a)", () => {
  const vision = (state: CombatState) =>
    applyInkPower(state, "VISION", null, defs, createRNG("vision"));
  const index = (state: CombatState) =>
    applyInkPower(state, "INDEX", "old", defs, createRNG("index"));
  const text = (state: CombatState, id: string) =>
    localizeCardDescription(defs.get(id)!, i18n.t, state);
  /** Damage before Armor, read from what the enemy really loses. */
  const hit = (state: CombatState, play: Play) => {
    const { preview, lost } = compare(state, play);
    expect(preview).toEqual(lost);
    return lost[0];
  };

  it.each([0, 5])("Oral History and Vision, enemy Armor %i", (armor) => {
    const play = { id: "oral_history" };
    const upgraded = { ...play, upgraded: true };
    const base = withCard(play, { armor });
    expect(hit(base, play)).toBe(10 - armor);
    expect(text(vision(base), play.id)).toContain("10 + 4");
    expect(hit(vision(base), play)).toBe(14 - armor);
    expect(hit(vision(withCard(upgraded, { armor })), upgraded)).toBe(
      14 - armor
    );
  });

  it.each([0, 5])("Apollo's Archive and Index, enemy Armor %i", (armor) => {
    const play = { id: "apollos_archive" };
    const inked = { ...play, inked: true };
    const base = withCard(play, { armor });
    expect(hit(base, play)).toBe(6 - armor);
    expect(text(index(base), play.id)).toContain("6 + 6");
    expect(hit(index(base), play)).toBe(12 - armor);
    expect(hit(index(base), inked)).toBe(14 - armor);
  });

  it("drops both bonuses on the next turn", () => {
    const drawn = drawCards(
      withCard({ id: "oral_history" }),
      2,
      createRNG("draw"),
      "PLAYER"
    );
    expect(text(drawn, "oral_history")).toContain("10 + 4");
    const nextTurn = startPlayerTurn(drawn, createRNG("turn"));
    expect(text(nextTurn, "oral_history")).not.toContain("8 +");
    const nextIndexTurn = startPlayerTurn(
      index(withCard({ id: "apollos_archive" })),
      createRNG("turn")
    );
    expect(text(nextIndexTurn, "apollos_archive")).not.toContain("6 +");
  });
});
