import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { RoomNode } from "@/game/schemas/run-state";
import { FloorMap, getMapLayout } from "./FloorMap";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

function renderMap(map: RoomNode[][], currentRoom: number, tutorial = false) {
  return render(
    <FloorMap
      map={map}
      currentRoom={currentRoom}
      floor={1}
      currentBiome="LIBRARY"
      enemyDefs={new Map()}
      showFirstMapTutorial={tutorial}
      onSelectRoom={vi.fn()}
    />
  );
}

beforeEach(() => {
  Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
    configurable: true,
    value: vi.fn(),
    writable: true,
  });
});

describe("FloorMap connections", () => {
  it("dismisses the map guide without picking a route", () => {
    const map: RoomNode[][] = [
      [{ index: 0, type: "COMBAT", completed: true, isElite: false }],
      [{ index: 1, type: "MERCHANT", completed: false, isElite: false }],
      [{ index: 2, type: "COMBAT", completed: false, isElite: false }],
    ];
    renderMap(map, 1, true);
    fireEvent.click(screen.getByText("map.firstMapTutorial.gotIt"));
    expect(screen.queryByText("map.firstMapTutorial.tip")).toBeNull();
    expect(screen.getByText("map.choosePath")).toBeInTheDocument();
  });

  it("keeps the full route structure visible without projecting active highlights from current choices", () => {
    const map: RoomNode[][] = [
      [{ index: 0, type: "COMBAT", completed: true, isElite: false }],
      [{ index: 1, type: "COMBAT", completed: false, isElite: false }],
      [{ index: 2, type: "COMBAT", completed: false, isElite: false }],
    ];

    const { container } = renderMap(map, 1);

    expect(
      container.querySelectorAll('[data-connection-layer="structure"]')
    ).toHaveLength(2);
    expect(
      container.querySelectorAll(
        '[data-connection-layer="status"][data-connection-state="active"]'
      )
    ).toHaveLength(1);
  });

  it("only highlights the first projection when the run starts", () => {
    const map: RoomNode[][] = [
      [{ index: 0, type: "COMBAT", completed: false, isElite: false }],
      [{ index: 1, type: "COMBAT", completed: false, isElite: false }],
      [{ index: 2, type: "COMBAT", completed: false, isElite: false }],
    ];

    const { container } = renderMap(map, 0);

    expect(
      container.querySelectorAll('[data-connection-layer="structure"]')
    ).toHaveLength(2);
    expect(
      container.querySelectorAll(
        '[data-connection-layer="status"][data-connection-state="active"]'
      )
    ).toHaveLength(1);
  });
});

describe("FloorMap gains", () => {
  const gainsOf = (
    room: Partial<RoomNode>,
    { isBoss = false, isLastFight = false } = {}
  ) => {
    const node = (index: number, patch: Partial<RoomNode> = {}): RoomNode => ({
      index,
      type: "COMBAT",
      completed: false,
      isElite: false,
      ...patch,
    });
    const map = isBoss ? [[node(0, room)]] : [[node(0, room)], [node(1)]];
    const { container } = render(
      <FloorMap
        map={map}
        currentRoom={0}
        floor={3}
        currentBiome="LIBRARY"
        enemyDefs={new Map()}
        getResourceReward={() => 1}
        getGoldRange={() => ({ min: 10, max: 16 })}
        isLastFight={isLastFight}
        onSelectRoom={vi.fn()}
      />
    );
    return [...container.querySelectorAll("button .ant-tag")].map(
      (tag) => tag.textContent
    );
  };
  const resource = "+1 reward.resources.PAGES";
  const gold = "map.reward.goldRange";

  it("says what a fight and an elite leave to choose", () => {
    expect(gainsOf({})).toEqual([resource, gold, "map.reward.card"]);
    expect(gainsOf({ isElite: true })).toEqual([
      resource,
      gold,
      "map.reward.cardOrRelic",
    ]);
    expect(gainsOf({ type: "MERCHANT" })).toEqual([]);
  });

  it("promises a boss only what it gives", () => {
    expect(gainsOf({}, { isBoss: true })).toEqual([
      resource,
      gold,
      "map.reward.rareCard",
      "map.reward.relicChoice",
    ]);
    expect(gainsOf({}, { isBoss: true, isLastFight: true })).toEqual([
      resource,
      "map.reward.lastFight",
    ]);
  });
});

describe("FloorMap auto-scroll", () => {
  it("recenters the view on the current map depth", () => {
    const map: RoomNode[][] = [
      [{ index: 0, type: "COMBAT", completed: true, isElite: false }],
      [
        { index: 1, type: "COMBAT", completed: false, isElite: false },
        { index: 1, type: "MERCHANT", completed: false, isElite: false },
      ],
      [{ index: 2, type: "COMBAT", completed: false, isElite: false }],
    ];

    renderMap(map, 1);

    expect(HTMLElement.prototype.scrollIntoView).toHaveBeenCalledWith({
      block: "center",
      inline: "center",
      behavior: "auto",
    });
  });
});

describe("FloorMap readability", () => {
  it.each([320, 360, 390, 430])("fits its five lanes in %i px", (width) => {
    const layout = getMapLayout(width, 780);
    const used =
      4 * layout.laneWidth +
      layout.nodeSize +
      2 * (layout.paddingX + layout.frame);
    expect(used).toBeLessThanOrEqual(width);
    expect(layout.nodeSize).toBeGreaterThanOrEqual(44);
  });

  it.each([
    [1920, 855, true],
    [1366, 768, true],
    [1000, 700, true],
    [844, 390, false],
    [768, 1024, false],
  ])("at %i × %i, choices beside the map: %s", (width, height, beside) => {
    const layout = getMapLayout(width, height);
    const used =
      4 * layout.laneWidth +
      layout.nodeSize +
      2 * (layout.paddingX + layout.frame);
    expect(layout.sideChoices).toBe(beside);
    expect(used + (beside ? 336 : 0)).toBeLessThanOrEqual(width);
  });

  it("separates visited, open, later and closed rooms", () => {
    const room = (
      id: string,
      index: number,
      lane: number,
      next: string[],
      completed = false
    ): RoomNode => ({
      index,
      type: "COMBAT",
      completed,
      isElite: false,
      nodeId: id,
      lane,
      nextNodeIds: next,
    });
    const { container } = renderMap(
      [
        [room("a", 0, 1, ["c"], true), room("b", 0, 3, ["d"])],
        [room("c", 1, 1, ["e"]), room("d", 1, 3, ["f"])],
        [room("e", 2, 1, []), room("f", 2, 3, [])],
      ],
      1
    );
    const states = [...container.querySelectorAll("[data-room-state]")].map(
      (node) => node.getAttribute("data-room-state")
    );
    expect(states.sort()).toEqual(
      ["visited", "closed", "open", "closed", "later", "closed"].sort()
    );
  });
});
