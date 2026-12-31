import { cleanup, render, screen } from "@testing-library/react";
import { I18nextProvider } from "react-i18next";
import { describe, expect, it } from "vitest";
import {
  SCRIBE_SCENE_IDS,
  type ScribeMemory,
  type ScribeResponse,
} from "@/game/engine/scribe-memory";
import { i18n } from "@/lib/i18n";
import { ScribeStoryClient } from "./ScribeStoryClient";

const remember = (...answers: ScribeResponse[]): ScribeMemory =>
  Object.fromEntries(answers.map((a, i) => [SCRIBE_SCENE_IDS[i], a]));

async function show(
  memory: ScribeMemory,
  keys = 0,
  best: number | null = null,
  locale = "fr"
) {
  cleanup();
  await i18n.changeLanguage(locale);
  return render(
    <I18nextProvider i18n={i18n}>
      <ScribeStoryClient
        memory={memory}
        hasMetCensor={best !== null}
        bestCensorDifficulty={best}
        keys={keys}
      />
    </I18nextProvider>
  );
}
const effect = () =>
  document.querySelector("[data-scribe-effect]")!.textContent;
const meetings = (kind: string) =>
  document.querySelectorAll(`[data-scribe-meeting="${kind}"]`);

describe("the story of the Erased Scribe", () => {
  it("tells nothing of the meetings still to come", async () => {
    await show({});
    expect(meetings("met")).toHaveLength(0);
    expect(meetings("unknown")).toHaveLength(10);
    expect(document.querySelector("h3")).toBeNull();
    expect(effect()).toBe("Le boss final garde tous ses PV.");
    expect(screen.getAllByText(/Il faut 4 clés/)).toHaveLength(2);
    expect(screen.getAllByText(/Il faut 1 clé\./)).toHaveLength(2);
    expect(document.body.textContent).not.toMatch(/Censeur|difficulté \d/);
  });

  it("says what is still missing: a key, or the meeting before", async () => {
    await show(remember(1, 1), 2);
    expect(screen.getByText("2 clés sur 5")).toBeInTheDocument();
    const waiting = [...meetings("unknown")].map((m) => m.textContent);
    expect(waiting[0]).toContain("C’est la prochaine");
    expect(waiting[1]).toContain("Elle suit la rencontre 3");
    expect(waiting[3]).toContain("Elle suit la rencontre 5");
    expect(waiting[4]).toContain("Il faut 3 clés");
  });

  it("keeps each meeting with the answer given, and what it changed", async () => {
    await show(remember(1, 1, -1, 1), 1);
    expect(meetings("met")).toHaveLength(4);
    expect(effect()).toBe("Le boss final a 4 % de PV en moins.");
    for (const [index, choice] of [0, 0, 2, 0].entries()) {
      const text = meetings("met")[index]!.textContent!;
      const key = `events.${SCRIBE_SCENE_IDS[index]}.choices.${choice}.label`;
      expect(text).toContain(i18n.t(key));
    }
    // Only the last one is open: this is where the story stands.
    const open = [...document.querySelectorAll("details")].map((d) => d.open);
    expect(open).toEqual([false, false, false, true]);
    // The second meeting recalls the answer to the first one.
    expect(meetings("met")[1]!.textContent).toContain("Toi, tu m’as aidé");
  });

  it("names the last boss and gives the ending once he is beaten", async () => {
    for (const locale of ["fr", "en"]) {
      await show(remember(1, 1, 1, 1, 1, 1, 1, 1, 1, 0), 5, 4, locale);
      expect(effect()).toMatch(/Censeur|Censor/);
      expect(document.querySelector('[data-scribe-ending="DEFEND"]')).not.toBe(
        null
      );
      expect(document.body.textContent).not.toMatch(
        /\{\{|scribeStory|run\.censor|events\./
      );
    }
  });
});
