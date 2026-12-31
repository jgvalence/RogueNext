import { act, fireEvent, render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { buildEnemyDefsMap } from "@/game/data";
import { CENSOR_ID } from "@/game/data/censor";
import { MISBOUND_BOSS_IDS, MISBOUND_ID } from "@/game/data/misbound";
import type { CombatState } from "@/game/schemas/combat-state";
import { CENSOR_FALL_MS, bossPhaseDuration } from "@/lib/boss-phase-timing";
import { i18n } from "@/lib/i18n";
import { makeTestCombat } from "@/test/factories/game-state";
import { BossPhaseSceneLayer } from "./BossPhaseSceneLayer";
import { useBossPhaseScene } from "./use-boss-phase-scene";

// No audio in the test browser.
vi.mock("@/lib/music");
vi.mock("@/lib/sound");

const enemyDefs = buildEnemyDefsMap();
type Enemy = CombatState["enemies"][number];

const boss = (
  definitionId: string,
  mechanicFlags: Record<string, number> = {},
  currentHp = 50
): Enemy => ({
  ...makeTestCombat().enemies[0]!,
  instanceId: "boss",
  definitionId,
  isBoss: true,
  currentHp,
  maxHp: 150,
  mechanicFlags,
});

function Fight({ enemies, onSeen }: { enemies: Enemy[]; onSeen: () => void }) {
  const combat = makeTestCombat({ enemies });
  const { scene, goOn, skip } = useBossPhaseScene(combat, onSeen);
  if (!scene) return null;
  return (
    <BossPhaseSceneLayer
      scene={scene}
      combat={combat}
      enemyDefs={enemyDefs}
      getEnemyDisplayName={(enemy) => enemy.name}
      onContinue={goOn}
      onSkip={skip}
    />
  );
}

const onSeen = vi.fn();
const view = (...enemies: Enemy[]) => (
  <I18nextProvider i18n={i18n}>
    <Fight enemies={enemies} onSeen={onSeen} />
  </I18nextProvider>
);
const scene = () => document.querySelector("[data-boss-phase-scene]");
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

beforeEach(async () => {
  await i18n.changeLanguage("fr");
  vi.useFakeTimers();
  onSeen.mockClear();
});
afterEach(() => vi.useRealTimers());

it("names the phase and what changes, then lets the fight go on", () => {
  const { rerender } = render(view(boss("medusa")));
  expect(scene()).toBeNull();
  const hound = { ...boss("draugr"), instanceId: "new", name: "Limier" };
  rerender(view(boss("medusa", { medusa_phase2: 1 }), hound));
  expect(scene()).toHaveTextContent("Méduse · phase 2");
  expect(scene()).toHaveTextContent("Le double regard");
  expect(scene()).toHaveTextContent("Elle interdit deux enchaînements");
  expect(scene()).toHaveTextContent("En renfort : Limier.");
  expect(scene()!.textContent).not.toMatch(/phaseScene|\{\{/);
  expect(onSeen).not.toHaveBeenCalled();
  wait(bossPhaseDuration());
  expect(scene()).toBeNull();
  expect(onSeen).toHaveBeenCalledOnce();
});

it("can be skipped, but not by the click that came before it", () => {
  const onShortcut = vi.fn();
  window.addEventListener("keydown", onShortcut);
  const { rerender } = render(view(boss("fenrir")));
  rerender(view(boss("fenrir", { fenrir_phase2: 1 })));
  fireEvent.click(scene()!);
  expect(scene()).not.toBeNull();
  wait(600);
  fireEvent.keyDown(document.body, { key: "e" });
  expect(scene()).toBeNull();
  expect(onShortcut).not.toHaveBeenCalled();
  window.removeEventListener("keydown", onShortcut);
});

it("tells both other phases of the Censor", () => {
  const { rerender } = render(view(boss(CENSOR_ID, { censorPhase: 1 })));
  for (const [phase, title] of [
    [2, "Il prend des notes"],
    [3, "Il rature"],
  ] as const) {
    rerender(view(boss(CENSOR_ID, { censorPhase: phase })));
    expect(scene()).toHaveTextContent(title);
    wait(bossPhaseDuration());
    expect(scene()).toBeNull();
  }
});

it("lets the Censor fall, tells it on a page, then shows him rise", () => {
  const { rerender } = render(view(boss(CENSOR_ID, { censorPhase: 3 }, 4)));
  const stories = Object.fromEntries(
    ["medusa", "fenrir", "anansi_weaver"].map((id, i) => [
      `story${i + 1}`,
      MISBOUND_BOSS_IDS.indexOf(id) + 1,
    ])
  );
  rerender(view(boss(MISBOUND_ID, stories)));
  expect(scene()).toHaveAttribute("data-boss-phase-scene", "FALL");
  expect(scene()).toHaveTextContent("Le Censeur tombe.");
  wait(CENSOR_FALL_MS);
  // Still black behind the page: his new shape comes after it.
  expect(scene()).toHaveAttribute("data-boss-phase-scene", "PAGE");
  expect(document.querySelector("[data-censor-rises]")).not.toBeNull();
  // The page waits for the player, however long it takes to read.
  wait(60_000);
  fireEvent.click(screen.getByRole("button", { name: /combat/ }));
  expect(scene()).toHaveAttribute("data-boss-phase-scene", "RISE");
  expect(scene()).toHaveTextContent("Trois histoires, un seul corps");
  wait(bossPhaseDuration());
  expect(scene()).toBeNull();
  expect(onSeen).toHaveBeenCalledOnce();
});

it("stays silent for a fight reopened in phase 2, or a boss that falls", () => {
  const { rerender } = render(view(boss("medusa", { medusa_phase2: 1 })));
  expect(scene()).toBeNull();
  rerender(view(boss("medusa", { medusa_phase2: 1 }, 0)));
  expect(scene()).toBeNull();
});
