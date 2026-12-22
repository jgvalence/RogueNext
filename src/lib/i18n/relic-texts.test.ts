import { describe, expect, it } from "vitest";
import { relicDefinitions } from "@/game/data/relics";
import { applyRelicsOnCombatStart } from "@/game/engine/relics";
import { createRNG } from "@/game/engine/rng";
import type { CombatState } from "@/game/schemas/combat-state";
import { RELIC_TEXTS } from "@/lib/i18n/relic-texts";

const ids = relicDefinitions.map((relic) => relic.id);

describe("relic texts", () => {
  it("covers every relic, and only existing relics", () => {
    expect(Object.keys(RELIC_TEXTS).sort()).toEqual([...ids].sort());
  });

  it.each(ids)("writes %s cleanly in both languages", (id) => {
    const { fr, en } = RELIC_TEXTS[id]!;
    const frText = fr.join(" ");
    const enText = en.join(" ");

    // Engine keywords and English words must not leak into French.
    expect(frText).not.toMatch(
      /\b(Block|Energy|Ink|Strength|Focus|Thorns?|Weak|Vulnerable|draw|turn|combat start|gain|stacks?|SKILL|ATTACK|CURSE|STATUS|HP)\b/
    );
    // Words that were shipped without their accents.
    expect(frText).not.toMatch(
      /\b(degats?|debut|premiere|jouees?|epuisee?s?|defausse|recuperez|etage|cle|tresor|etoile|etendard|ecaille|eclat|oeil|coeur|noeud|scelle[es]*|competence|malediction|epines?|energie)\b/i
    );
    expect(enText).not.toMatch(
      /\b(Encre|Armure|Force|Concentration|tour|les|des|une|vous|carte)\b|[éèêàçœ]/i
    );
    // Both languages must give the same numbers.
    const numbers = (text: string) => (text.match(/\d+/g) ?? []).sort();
    const frNumbers = numbers(fr[1]);
    for (const value of new Set(numbers(en[1]))) {
      expect(frNumbers, `${id}: ${value}`).toContain(value);
    }
    for (const text of [fr[1], en[1]]) expect(text).toMatch(/\.$/);
  });

  // Old descriptions stayed on screen long after the effects had changed.
  it.each(ids)("states the real combat-start effect of %s", (id) => {
    const enemy = { instanceId: "e", currentHp: 100, maxHp: 100, buffs: [] };
    const before = {
      floor: 2,
      turnNumber: 1,
      hand: [],
      discardPile: [],
      drawPile: [],
      exhaustPile: [],
      enemies: [{ ...enemy, isElite: true }],
      player: {
        currentHp: 40,
        maxHp: 80,
        block: 0,
        strength: 0,
        focus: 0,
        energyCurrent: 3,
        energyMax: 3,
        drawCount: 5,
        inkCurrent: 0,
        inkMax: 20,
        inkPerCardValue: 1,
        buffs: [],
      },
    } as unknown as CombatState;
    const after = applyRelicsOnCombatStart(before, [id], createRNG(id));
    const text = RELIC_TEXTS[id]!.fr[1];
    const expectGain = (value: number, label: RegExp) => {
      if (value === 0) return;
      const amounts = [
        ...text.matchAll(new RegExp(`(\\d+) (?:${label.source})`, "g")),
      ].map((match) => Number(match[1]));
      expect(amounts, `${id}: ${value} ${label.source}`).toContain(
        Math.abs(value)
      );
    };
    const delta = (key: keyof CombatState["player"]) =>
      Number(after.player[key]) - Number(before.player[key]);
    const stacks = (buffs: { type: string; stacks: number }[], type: string) =>
      buffs
        .filter((buff) => buff.type === type)
        .reduce((total, buff) => total + buff.stacks, 0);

    expectGain(delta("strength"), /Force/);
    expectGain(delta("focus"), /Concentration/);
    expectGain(delta("block"), /Armure/);
    expectGain(delta("inkCurrent"), /Encre/);
    expectGain(delta("inkMax"), /Encre max/);
    expectGain(delta("energyCurrent"), /Énergie/);
    expectGain(delta("drawCount"), /cartes?/);
    expectGain(delta("maxHp"), /PV max/);
    expectGain(delta("currentHp"), /PV/);
    expectGain(stacks(after.player.buffs, "THORNS"), /Épines?/);
    expectGain(stacks(after.player.buffs, "WEAK"), /Faiblesse/);
    const enemyAfter = after.enemies[0]!;
    expectGain(stacks(enemyAfter.buffs, "POISON"), /Poison/);
    expectGain(stacks(enemyAfter.buffs, "BLEED"), /Saignement/);
    expectGain(stacks(enemyAfter.buffs, "WEAK"), /Faiblesse/);
    expectGain(stacks(enemyAfter.buffs, "VULNERABLE"), /Vulnérable/);
    expectGain(100 - enemyAfter.currentHp, /% de PV en moins/);
    if (after.discardPile.length > 0) expect(text).toMatch(/défausse/);
  });
});
