import { fireEvent, render, screen, within } from "@testing-library/react";
import type { ComponentProps } from "react";
import { describe, expect, it, vi } from "vitest";
import { GAME_CONSTANTS } from "@/game/constants";
import { enemyDefinitions } from "@/game/data/enemies";
import { localizeEnemyName } from "@/lib/i18n/entity-text";
import { BiomeSelectScreen } from "./BiomeSelectScreen";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (
      key: string,
      options?: {
        defaultValue?: string;
        floor?: number;
        total?: number;
        hp?: number;
        names?: string;
      }
    ) =>
      options?.defaultValue ??
      [key, options?.floor, options?.total, options?.hp, options?.names]
        .filter(Boolean)
        .join(" "),
  }),
}));

function renderScreen(
  props: Partial<ComponentProps<typeof BiomeSelectScreen>> = {}
) {
  return render(
    <BiomeSelectScreen
      choices={["VIKING", "GREEK"]}
      clearedFloor={1}
      totalFloors={3}
      isSaved
      onSaveAndQuit={async () => true}
      onChoose={vi.fn()}
      {...props}
    />
  );
}

describe("BiomeSelectScreen", () => {
  it("renders the full biome list in a readable responsive grid", () => {
    const { getByTestId } = renderScreen({
      choices: GAME_CONSTANTS.ALL_BIOMES,
    });

    const grid = getByTestId("biome-select-grid");
    expect(screen.getByText("The Forbidden Library")).toBeInTheDocument();
    expect(within(grid).getAllByRole("button")).toHaveLength(
      GAME_CONSTANTS.ALL_BIOMES.length
    );

    expect(grid.className).toContain("md:grid-cols-2");
    expect(grid.className).toContain("wide:!grid-cols-3");
  });

  it("keeps no empty third column when only two realms are offered", () => {
    const { getByTestId } = renderScreen();
    const grid = getByTestId("biome-select-grid");
    expect(grid.className).toContain("md:grid-cols-2");
    expect(grid.className).not.toContain("grid-cols-3");
  });

  it("tells the cleared floor from the next one", () => {
    renderScreen();
    expect(screen.getByText("biomeSelect.floorCleared 1")).toBeInTheDocument();
    expect(screen.getByText("biomeSelect.nextFloor 2 3")).toBeInTheDocument();
  });

  it("says the run is saved only once it is, and lets the player leave", () => {
    const onSaveAndQuit = vi.fn(async () => true);
    const { rerender } = renderScreen({ isSaved: false, onSaveAndQuit });
    expect(screen.getByRole("status")).toHaveTextContent("layout.saving");
    rerender(
      <BiomeSelectScreen
        choices={["VIKING", "GREEK"]}
        clearedFloor={1}
        totalFloors={3}
        isSaved
        onSaveAndQuit={onSaveAndQuit}
        onChoose={vi.fn()}
      />
    );
    expect(screen.getByRole("status")).toHaveTextContent("biomeSelect.saved");
    fireEvent.click(screen.getByRole("button", { name: /saveAndQuit/ }));
    expect(onSaveAndQuit).toHaveBeenCalledTimes(1);
  });

  it("shows each realm, and puts entering it before leaving the game", () => {
    const { getByTestId, container } = renderScreen();
    const scenes = [
      ...getByTestId("biome-select-grid").querySelectorAll("img"),
    ];
    expect(scenes.map((scene) => scene.getAttribute("src"))).toEqual([
      "/images/scenes/viking-v2.webp",
      "/images/scenes/greek-v2.webp",
    ]);
    expect(container.querySelectorAll("[data-enter-realm]")).toHaveLength(2);
    expect(
      screen.getByRole("button", { name: /saveAndQuit/ }).className
    ).not.toContain("ant-btn-primary");
  });

  it("says how much the walk to the next floor heals, when it does", () => {
    const { unmount } = renderScreen({ healedHp: 12 });
    expect(screen.getByText("biomeSelect.healed 12")).toBeInTheDocument();
    unmount();
    renderScreen({ healedHp: 0 });
    expect(screen.queryByText(/biomeSelect.healed/)).toBeNull();
  });

  it("names every boss the realm may hold", () => {
    const { container } = renderScreen({ choices: ["EGYPTIAN"] });
    const bosses = enemyDefinitions.filter(
      ({ isBoss, biome }) => isBoss && biome === "EGYPTIAN"
    );
    expect(bosses).toHaveLength(2);
    const line = container.querySelector("[data-realm-bosses]")!;
    for (const { id, name } of bosses)
      expect(line).toHaveTextContent(localizeEnemyName(id, name));
  });

  it("leaves the failed save to the page's alert", () => {
    renderScreen({ isSaved: false, onSaveAndQuit: undefined });
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("claims no cleared floor when the expedition starts", () => {
    renderScreen({ clearedFloor: null });
    expect(screen.queryByText(/floorCleared/)).toBeNull();
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.getByText("biomeSelect.nextFloor 1 3")).toBeInTheDocument();
  });

  it("announces no last floor in Infinite mode", () => {
    renderScreen({ clearedFloor: 4, totalFloors: null });
    expect(
      screen.getByText("biomeSelect.nextFloorInfinite 5")
    ).toBeInTheDocument();
  });
});
