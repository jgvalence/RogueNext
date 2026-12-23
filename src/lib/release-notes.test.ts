import { describe, expect, it } from "vitest";
import { DEFAULT_RUN_ANALYTICS } from "@/game/schemas/analytics";
import {
  LATEST_RELEASE_NOTE_ID,
  RELEASE_NOTES,
  RELEASE_NOTES_SEEN_STORAGE_KEY,
  RELEASE_NOTE_SECTION_KINDS,
  hasUnseenReleaseNotes,
  markReleaseNotesSeen,
  type LocalizedText,
} from "./release-notes";

function memoryStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
  };
}

const brokenStorage = {
  getItem: (): string | null => {
    throw new Error("storage disabled");
  },
  setItem: () => {
    throw new Error("storage disabled");
  },
};

function expectBothLanguages(text: LocalizedText, where: string) {
  expect(text.fr.trim(), `${where} (fr)`).not.toBe("");
  expect(text.en.trim(), `${where} (en)`).not.toBe("");
  expect(text.fr, `${where}: same text in both languages`).not.toBe(text.en);
}

describe("release notes", () => {
  it("lists entries newest first, with unique ids and real dates", () => {
    const ids = RELEASE_NOTES.map((note) => note.id);
    expect(new Set(ids).size).toBe(ids.length);

    for (const note of RELEASE_NOTES) {
      expect(note.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isNaN(Date.parse(`${note.date}T12:00:00Z`))).toBe(false);
      expect(note.id).toMatch(/^\d{4}-\d{2}-\d{2}(\.\d+)?$/);
    }

    const dates = RELEASE_NOTES.map((note) => note.date);
    expect(dates).toEqual([...dates].sort().reverse());
    expect(LATEST_RELEASE_NOTE_ID).toBe(RELEASE_NOTES[0]?.id);
  });

  it("writes every entry in French and English", () => {
    for (const note of RELEASE_NOTES) {
      expectBothLanguages(note.title, `${note.id} title`);
      if (note.summary) expectBothLanguages(note.summary, `${note.id} summary`);

      expect(note.sections.length).toBeGreaterThan(0);
      const kinds = note.sections.map((section) => section.kind);
      expect(new Set(kinds).size, `${note.id}: repeated section`).toBe(
        kinds.length
      );

      for (const section of note.sections) {
        expect(RELEASE_NOTE_SECTION_KINDS).toContain(section.kind);
        expect(section.items.length).toBeGreaterThan(0);
        section.items.forEach((item, index) =>
          expectBothLanguages(item, `${note.id} ${section.kind} #${index}`)
        );
      }
    }
  });

  it("has a note for the rules version that new runs use", () => {
    const current = DEFAULT_RUN_ANALYTICS.rulesVersion;
    const note = RELEASE_NOTES.find((entry) => entry.rulesVersion === current);
    expect(
      note,
      `rulesVersion ${current} has no release note: describe the change in src/lib/release-notes.ts`
    ).toBeDefined();

    const versions = RELEASE_NOTES.flatMap((entry) =>
      entry.rulesVersion ? [entry.rulesVersion] : []
    );
    expect(new Set(versions).size).toBe(versions.length);
  });

  it("shows the badge until the newest note is opened", () => {
    const storage = memoryStorage();
    expect(hasUnseenReleaseNotes(storage)).toBe(true);

    markReleaseNotesSeen(storage);
    expect(storage.getItem(RELEASE_NOTES_SEEN_STORAGE_KEY)).toBe(
      LATEST_RELEASE_NOTE_ID
    );
    expect(hasUnseenReleaseNotes(storage)).toBe(false);

    const olderVisit = memoryStorage({
      [RELEASE_NOTES_SEEN_STORAGE_KEY]: "2000-01-01",
    });
    expect(hasUnseenReleaseNotes(olderVisit)).toBe(true);
  });

  it("hides the badge when the device cannot store that it was seen", () => {
    expect(hasUnseenReleaseNotes(null)).toBe(false);
    expect(hasUnseenReleaseNotes(brokenStorage)).toBe(false);
    expect(() => markReleaseNotesSeen(brokenStorage)).not.toThrow();
  });
});
