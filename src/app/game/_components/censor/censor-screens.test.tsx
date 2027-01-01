import { existsSync } from "node:fs";
import type { ReactElement } from "react";
import {
  act,
  fireEvent,
  render as renderPlain,
  renderHook,
  screen,
} from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  buildAllyDefsMap,
  buildCardDefsMap,
  buildEnemyDefsMap,
} from "@/game/data";
import {
  MISBOUND_BOSS_IDS,
  MISBOUND_FINALE_INDEX,
  MISBOUND_ID,
} from "@/game/data/misbound";
import { CENSOR_STYLES } from "@/game/engine/elite-rules/the-censor";
import { SCRIBE_SCENE_IDS } from "@/game/engine/scribe-memory";
import { i18n } from "@/lib/i18n";
import { getRoomArtSrc } from "@/lib/room-art";
import { makeTestCombat, makeTestRunState } from "@/test/factories/game-state";
import { useCensorFight } from "../../_hooks/use-censor-fight";
import { GameProvider } from "../../_providers/game-provider";
import { CensorDoorPanel } from "./CensorDoor";
import { CensorEpilogue } from "./CensorEpilogue";
import { CensorFightScreen } from "./CensorFightScreen";
import { CensorRises } from "./CensorRises";
import { MisboundFaces } from "./MisboundFaces";

const recordFight = vi.hoisted(() => vi.fn());
vi.mock("@/server/actions/run", () => ({
  recordCensorFightAction: recordFight,
}));
vi.mock("@/lib/music", async (original) => ({
  ...(await original<typeof import("@/lib/music")>()),
  startMusic: vi.fn(),
  stopMusic: vi.fn(),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

const render = (screenShown: ReactElement) =>
  renderPlain(screenShown, {
    wrapper: ({ children }) => (
      <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
    ),
  });
const fight = { won: true, turns: 9, hpLeft: 12 };
const deck = Array.from({ length: 10 }, (_, i) => ({
  instanceId: `s${i}`,
  definitionId: "strike",
  upgraded: false,
}));
const run = makeTestRunState({ deck, status: "VICTORY" });
const bossIds = ["medusa", "fenrir", "anansi_weaver"];

beforeEach(async () => {
  recordFight.mockReset().mockResolvedValue({ success: true });
  await i18n.changeLanguage("fr");
});

describe("the door behind the last boss", () => {
  const door = (props: Partial<Parameters<typeof CensorDoorPanel>[0]>) => (
    <CensorDoorPanel
      door="OPEN"
      run={run}
      fight={null}
      difficulty={1}
      onEnter={vi.fn()}
      {...props}
    />
  );

  it("stays closed with fewer than five keys, with another sign each time", () => {
    const signs = [0, 1, 2, 3].map((selectedDifficultyLevel) => {
      const { container, unmount } = render(
        door({ door: "CLOSED", run: { ...run, selectedDifficultyLevel } })
      );
      const keys = selectedDifficultyLevel + 1;
      expect(
        screen.getByText(new RegExp(`^${keys} clés? sur 5$`))
      ).toBeInTheDocument();
      expect(document.querySelector("[data-censor-key]")).not.toBeNull();
      expect(screen.queryByRole("button")).toBeNull();
      expect(container.textContent).not.toMatch(/run\.censor|difficulté \d/);
      const sign = container.textContent;
      unmount();
      return sign;
    });
    expect(new Set(signs).size).toBe(4);
  });

  it("brings no key from a difficulty already won", () => {
    const again = {
      ...run,
      selectedDifficultyLevel: 0,
      winsByDifficultySnapshot: { "0": 1, "1": 1 },
    };
    render(door({ door: "CLOSED", run: again }));
    expect(screen.getByText("2 clés sur 5")).toBeInTheDocument();
    expect(document.querySelector("[data-censor-key]")).toBeNull();
  });

  it("says what the Scribe remembers, and nothing when it evens out", () => {
    const remembers = (scribeMemory: Record<string, number>) => {
      const { unmount } = render(door({ run: { ...run, scribeMemory } }));
      const line = document.querySelector("[data-censor-memory]")?.textContent;
      unmount();
      return line;
    };
    const [first, second] = SCRIBE_SCENE_IDS;
    expect(remembers({ [first]: 1, [second]: 1 })).toMatch(
      /4 % de PV en moins/
    );
    expect(remembers({ [first]: -1 })).toMatch(/2 % de PV en plus/);
    expect(remembers({ [first]: 1, [second]: -1 })).toBeUndefined();
  });

  it("names what he will copy, and waits for the save", async () => {
    let answer = (_saved: boolean) => {};
    const onEnter = vi.fn(
      () => new Promise<boolean>((resolve) => (answer = resolve))
    );
    render(door({ onEnter }));
    expect(screen.getByText(/Il recopiera d’abord v/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Pousser la porte" }));
    const button = screen.getByRole("button", { name: /s’ouvre/ });
    expect(button).toBeDisabled();
    // The victory could not be saved: the door can be tried again.
    await act(async () => answer(false));
    expect(
      screen.getByRole("button", { name: "Pousser la porte" })
    ).toBeEnabled();
  });

  it("says it is the last chance with the fifth key, and more in D5", () => {
    const { rerender } = render(
      door({ run: { ...run, selectedDifficultyLevel: 4 }, difficulty: 4 })
    );
    expect(screen.getByText(/dernière chance/)).toBeInTheDocument();
    const winsByDifficultySnapshot = { "4": 1 };
    rerender(
      door({
        run: { ...run, selectedDifficultyLevel: 5, winsByDifficultySnapshot },
        difficulty: 5,
      })
    );
    expect(screen.getByText(/gardé trois histoires/)).toBeInTheDocument();
    rerender(
      door({ run: { ...run, winsByDifficultySnapshot }, difficulty: 0 })
    );
    expect(screen.getByText(/C’est lui qui efface/)).toBeInTheDocument();
    expect(screen.queryByText(/dernière chance|trois histoires/)).toBeNull();
  });

  it("keeps only the result once the fight is over", () => {
    const { rerender } = render(door({ fight }));
    expect(screen.getByText(/vaincu en difficulté 1/)).toBeInTheDocument();
    rerender(door({ fight: { ...fight, won: false } }));
    expect(screen.getByText(/porte s’est refermée/)).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("the epilogue", () => {
  it.each(["fr", "en"])("has a text for each ending in %s", async (locale) => {
    await i18n.changeLanguage(locale);
    for (const ending of ["DEFEND", "NUANCE", "ERASE", "UNKNOWN"] as const)
      for (const won of [true, false]) {
        const { container, unmount } = render(
          <CensorEpilogue
            won={won}
            ending={ending}
            difficulty={3}
            bossIds={bossIds}
            onContinue={vi.fn()}
          />
        );
        expect(container.textContent).not.toMatch(/run\.censor|\{\{/);
        expect(container.textContent!.length).toBeGreaterThan(200);
        // Each ending has its own painting, in the three sizes.
        const art = container.querySelector("[data-room-art]")!;
        const scene = won ? `censor_${ending.toLowerCase()}` : "censor_lost";
        expect(art).toHaveAttribute("data-room-art", scene);
        for (const size of ["small", "scene", "full"] as const)
          expect(existsSync(`public${getRoomArtSrc(scene, size)}`)).toBe(true);
        unmount();
      }
    for (const style of CENSOR_STYLES) {
      expect(i18n.exists(`run.censor.style.${style}`)).toBe(true);
      for (const part of ["short", "label", "text"])
        expect(i18n.exists(`enemyCard.censor.${part}.${style}`)).toBe(true);
    }
  });
});

describe("what the Censor becomes in D5", () => {
  it.each(["fr", "en"])("tells it, with its three bosses, in %s", (locale) => {
    void i18n.changeLanguage(locale);
    const onContinue = vi.fn();
    render(<CensorRises isOpen bossIds={bossIds} onContinue={onContinue} />);
    const page = document.querySelector("[data-censor-rises]")!;
    expect(page.textContent).not.toMatch(/run\.censor|\{\{/);
    for (const name of [locale === "fr" ? "Méduse" : "Medusa", "Fenrir"])
      expect(page.textContent).toContain(name);
    fireEvent.click(screen.getByRole("button", { name: /combat|fight/ }));
    expect(onContinue).toHaveBeenCalled();
  });

  it("lets the stories go in D5 only, and shows the drawer before", () => {
    const epilogue = (difficulty: number) => (
      <CensorEpilogue
        won
        ending="DEFEND"
        difficulty={difficulty}
        bossIds={bossIds}
        onContinue={vi.fn()}
      />
    );
    const { rerender } = render(epilogue(4));
    expect(screen.getByText(/Un tiroir/)).toBeInTheDocument();
    expect(screen.queryByText(/coutures/)).toBeNull();
    rerender(epilogue(5));
    expect(screen.queryByText(/Un tiroir/)).toBeNull();
    expect(screen.getByText(/Méduse, Fenrir et/)).toBeInTheDocument();
  });

  it("shows the boss about to strike, or all three", () => {
    const enemy = {
      ...makeTestCombat().enemies[0]!,
      definitionId: MISBOUND_ID,
      mechanicFlags: Object.fromEntries(
        bossIds.map((id, i) => [
          `story${i + 1}`,
          MISBOUND_BOSS_IDS.indexOf(id) + 1,
        ])
      ),
    };
    const shown = (intentIndex: number, definitionId = MISBOUND_ID) => {
      const { container, unmount } = render(
        <MisboundFaces enemy={{ ...enemy, definitionId, intentIndex }} />
      );
      const faces = [...container.querySelectorAll("img")].map(
        (face) => face.dataset.boss
      );
      unmount();
      return faces;
    };
    expect(shown(MISBOUND_BOSS_IDS.indexOf("fenrir"))).toEqual(["fenrir"]);
    expect(shown(MISBOUND_FINALE_INDEX)).toEqual(bossIds);
    expect(shown(0, "fenrir")).toEqual([]);
  });
});

describe("the stages of the last fight", () => {
  const run = makeTestRunState({ runId: "run-1", selectedDifficultyLevel: 1 });

  it("fights only once the victory is saved, then keeps the outcome", async () => {
    const save = vi.fn().mockResolvedValueOnce(false).mockResolvedValue(true);
    const { result } = renderHook(() => useCensorFight(run, save));
    await act(async () => void (await result.current.enter()));
    expect(result.current.stage).toBe("DOOR");
    await act(async () => void (await result.current.enter()));
    expect(result.current.stage).toBe("FIGHT");
    await act(async () => result.current.end(fight));
    expect(result.current).toMatchObject({ stage: "EPILOGUE", fight });
    expect(recordFight).toHaveBeenCalledWith({ runId: "run-1", fight });
    act(() => result.current.close());
    expect(result.current.stage).toBe("OVER");
  });

  it("puts the hero before him, at full HP", async () => {
    render(
      <GameProvider
        initialState={{ ...run, deck, playerCurrentHp: 3, playerMaxHp: 77 }}
        cardDefs={buildCardDefsMap()}
        enemyDefs={buildEnemyDefsMap()}
        allyDefs={buildAllyDefsMap()}
      >
        <CensorFightScreen
          run={{ ...run, deck, playerCurrentHp: 3, playerMaxHp: 77 }}
          onEnd={vi.fn()}
        />
      </GameProvider>
    );
    expect((await screen.findAllByText("Le Censeur")).length).toBeGreaterThan(
      0
    );
    expect(document.body.textContent).toContain("77");
  });
});
