import { act, renderHook } from "@testing-library/react";
import { createRef, type ReactNode } from "react";
import { I18nextProvider } from "react-i18next";
import { afterEach, expect, it, vi } from "vitest";
import { buildAllyDefsMap } from "@/game/data";
import { i18n } from "@/lib/i18n";
import { localizeAllyName } from "@/lib/i18n/entity-text";
import { makeTestCombat } from "@/test/factories/game-state";
import { useCombatVisualEffects } from "./use-combat-visual-effects";

afterEach(() => vi.useRealTimers());

const ally = [...buildAllyDefsMap().values()][0]!;

function combatWithAlly(currentHp: number) {
  return makeTestCombat({
    allies: [
      {
        instanceId: "ally",
        definitionId: ally.id,
        name: ally.name,
        currentHp,
        maxHp: ally.maxHp,
        block: 0,
        speed: ally.speed,
        buffs: [],
        intentIndex: 0,
      },
    ],
  });
}

it("says that a dead ally leaves the run, long enough to be read", async () => {
  await i18n.changeLanguage("fr");
  vi.useFakeTimers();
  const { result, rerender } = renderHook(
    ({ hp }: { hp: number }) =>
      useCombatVisualEffects({
        combat: combatWithAlly(hp),
        actingEnemyId: null,
        drawBtnRef: createRef<HTMLButtonElement>(),
        discardBtnRef: createRef<HTMLButtonElement>(),
        getEnemyDisplayName: (enemy) => enemy.name,
      }),
    {
      initialProps: { hp: 9 },
      wrapper: ({ children }: { children: ReactNode }) => (
        <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
      ),
    }
  );
  expect(result.current.fallenAllyAnnouncement).toBeNull();
  rerender({ hp: 4 });
  expect(result.current.fallenAllyAnnouncement).toBeNull();
  rerender({ hp: 0 });
  expect(result.current.fallenAllyAnnouncement).toContain(
    localizeAllyName(ally.id, ally.name)
  );
  expect(result.current.fallenAllyAnnouncement).toContain("expédition");
  // Another card played meanwhile does not cut the message short.
  act(() => void vi.advanceTimersByTime(3000));
  rerender({ hp: 0 });
  expect(result.current.fallenAllyAnnouncement).not.toBeNull();
  act(() => void vi.advanceTimersByTime(3000));
  expect(result.current.fallenAllyAnnouncement).toBeNull();
});
