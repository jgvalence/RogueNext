import { render, screen } from "@testing-library/react";
import type { ComponentProps } from "react";
import { describe, expect, it, vi } from "vitest";
import { GAME_CONSTANTS } from "@/game/constants";
import { BiomeSelectScreen } from "./BiomeSelectScreen";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (
      key: string,
      options?: {
        defaultValue?: string;
        floor?: number;
        total?: number;
      }
    ) =>
      options?.defaultValue ??
      [key, options?.floor, options?.total].filter(Boolean).join(" "),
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

    expect(screen.getByText("The Forbidden Library")).toBeInTheDocument();
    expect(screen.getAllByRole("button")).toHaveLength(
      GAME_CONSTANTS.ALL_BIOMES.length
    );

    const grid = getByTestId("biome-select-grid");
    expect(grid.className).toContain("md:grid-cols-2");
    expect(grid.className).toContain("xl:grid-cols-3");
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

  it("claims no cleared floor when the expedition starts", () => {
    renderScreen({ clearedFloor: null });
    expect(screen.queryByText(/floorCleared/)).toBeNull();
    expect(screen.getByText("biomeSelect.nextFloor 1 3")).toBeInTheDocument();
  });

  it("announces no last floor in Infinite mode", () => {
    renderScreen({ clearedFloor: 4, totalFloors: null });
    expect(
      screen.getByText("biomeSelect.nextFloorInfinite 5")
    ).toBeInTheDocument();
  });
});
