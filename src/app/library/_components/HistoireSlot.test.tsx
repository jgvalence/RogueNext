import { render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { describe, expect, it, vi } from "vitest";
import { i18n } from "@/lib/i18n";
import { histoireDefinitions } from "@/game/data/histoires";
import { computeMetaBonuses, getStoryBonusGain } from "@/game/engine/meta";
import { MetaProgressSchema } from "@/game/schemas/meta";
import { formatBonus, formatStoryBonus, formatStoryGain } from "./format-bonus";
import { HistoireSlot } from "./HistoireSlot";
import { getMissingPrerequisites, getSlotState } from "./story-state";

const story = (id: string) => histoireDefinitions.find((h) => h.id === id)!;

describe("library stories", () => {
  it("states only what a story really adds under the cap", () => {
    expect(getStoryBonusGain([], story("byliny_de_ilya"))).toEqual({
      type: "EXTRA_HP",
      value: 12,
    });
    expect(
      getStoryBonusGain(["livre_des_morts"], story("byliny_de_ilya"))
    ).toEqual({ type: "EXTRA_HP", value: 5 });
    expect(
      getStoryBonusGain(["edda_des_berserkers"], story("byliny_de_ilya"))
    ).toBeNull();
  });

  it("says so when a cap reduces the bonus", async () => {
    await i18n.changeLanguage("fr");
    const t = i18n.t.bind(i18n) as unknown as Parameters<typeof formatBonus>[1];
    const ilya = story("byliny_de_ilya");
    const read = (owned: string[]) =>
      formatStoryGain(ilya, getStoryBonusGain(owned, ilya)!, t);
    expect(read([])).toBe("+12 PV max");
    expect(read(["livre_des_morts"])).toBe(
      "+5 PV max au lieu de 12 : plafond atteint"
    );
  });

  it("agrees with the engine for every story on a full account", () => {
    const all = histoireDefinitions.map((h) => h.id);
    for (const h of histoireDefinitions) {
      const others = all.filter((id) => id !== h.id);
      const changes =
        JSON.stringify(computeMetaBonuses(others)) !==
        JSON.stringify(computeMetaBonuses([...others, h.id]));
      expect(getStoryBonusGain(others, h) !== null, h.id).toBe(changes);
    }
  });

  it.each(["fr", "en"] as const)("names every bonus in %s", async (locale) => {
    await i18n.changeLanguage(locale);
    const t = i18n.t.bind(i18n) as unknown as Parameters<typeof formatBonus>[1];
    for (const h of histoireDefinitions) {
      for (const text of [
        formatBonus(h.bonus, t),
        formatStoryBonus(h, h.bonus, t),
      ]) {
        expect(text, h.id).not.toBe(t("library.permanentBonus"));
        expect(text, h.id).not.toMatch(/library\.|\{\{/);
      }
    }
  });

  it("says that the first ally story brings allies in", async () => {
    await i18n.changeLanguage("fr");
    const t = i18n.t.bind(i18n) as unknown as Parameters<typeof formatBonus>[1];
    const text = (id: string) =>
      formatStoryBonus(story(id), story(id).bonus, t);
    expect(text("epopee_de_soundiata")).toBe("Débloque les alliés (1 place)");
    expect(text("le_griot_immortel")).toBe("+1 place d’allié");
  });

  it("names on a locked tile only the stories still to restore", async () => {
    await i18n.changeLanguage("fr");
    const banquet = story("le_banquet");
    const tile = (unlockedStoryIds: string[]) => {
      const progression = MetaProgressSchema.parse({ unlockedStoryIds });
      return (
        <I18nextProvider i18n={i18n}>
          <HistoireSlot
            histoire={banquet}
            state={getSlotState(banquet, progression)}
            missingPrerequisites={getMissingPrerequisites(
              banquet,
              progression,
              histoireDefinitions
            )}
            gain={banquet.bonus}
            onClick={vi.fn()}
          />
        </I18nextProvider>
      );
    };
    const { rerender } = render(tile([]));
    expect(
      screen.getByText("Après : Les Travaux d'Héraclès, Hymnes Homériques")
    ).toBeInTheDocument();

    rerender(tile(["les_travaux_d_heracles"]));
    expect(screen.getByText("Après : Hymnes Homériques")).toBeInTheDocument();

    rerender(tile(["les_travaux_d_heracles", "hymnes_homeriques"]));
    expect(screen.getByText("Fragments manquants")).toBeInTheDocument();
  });

  it("warns on the tile when the cap is reached", async () => {
    await i18n.changeLanguage("fr");
    render(
      <I18nextProvider i18n={i18n}>
        <HistoireSlot
          histoire={story("byliny_de_ilya")}
          state="AVAILABLE"
          missingPrerequisites={[]}
          gain={null}
          onClick={vi.fn()}
        />
      </I18nextProvider>
    );
    expect(screen.getByText("Plafond de bonus atteint")).toBeInTheDocument();
  });
});
