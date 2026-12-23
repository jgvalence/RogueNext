import { fireEvent, render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { i18n } from "@/lib/i18n";
import { enemyDefinitions } from "@/game/data/enemies";
import { localizeEnemyName } from "@/lib/i18n/entity-text";
import { BestiaryClient, type BestiaryEnemyRow } from "./BestiaryClient";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

const rows: BestiaryEnemyRow[] = enemyDefinitions
  .filter((enemy) => !enemy.isScriptedOnly)
  .slice(0, 40)
  .map((enemy, index) => ({
    id: enemy.id,
    name: enemy.name,
    loreEntries: [],
    biome: enemy.biome,
    type: "NORMAL",
    maxHp: enemy.maxHp,
    speed: enemy.speed,
    imageSrc: null,
    discovered: index !== 1,
    killCount: 1,
  }));
const search = () => screen.getByLabelText("Rechercher une créature");
const cards = () => screen.queryAllByText(/^(Découverte|Verrouillée)$/).length;

describe("BestiaryClient", () => {
  beforeEach(async () => {
    sessionStorage.clear();
    await i18n.changeLanguage("fr");
    render(
      <I18nextProvider i18n={i18n}>
        <BestiaryClient enemies={rows} />
      </I18nextProvider>
    );
  });

  it("shows the list in batches", () => {
    expect(cards()).toBe(24);
    fireEvent.click(
      screen.getByRole("button", { name: "Afficher 16 de plus (16 restants)" })
    );
    expect(cards()).toBe(40);
    expect(screen.queryByRole("button", { name: /de plus/ })).toBeNull();
  });

  it("offers a way out of an empty search", () => {
    fireEvent.change(search(), { target: { value: "zzz" } });
    expect(cards()).toBe(0);
    expect(screen.getByRole("status")).toHaveTextContent("0 résultat");
    fireEvent.click(
      screen.getByRole("button", { name: "Effacer les filtres" })
    );
    expect(search()).toHaveValue("");
    expect(cards()).toBe(24);
    expect(screen.getByRole("status")).toHaveFocus();
  });

  it("does not reveal a creature never met", () => {
    const [known, hidden] = rows.map((row) =>
      localizeEnemyName(row.id, row.name)
    );
    fireEvent.change(search(), { target: { value: known } });
    expect(cards()).toBeGreaterThan(0);
    fireEvent.change(search(), { target: { value: hidden } });
    expect(cards()).toBe(0);
  });
});
