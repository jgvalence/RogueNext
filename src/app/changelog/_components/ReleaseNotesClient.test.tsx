import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  LATEST_RELEASE_NOTE_ID,
  RELEASE_NOTES,
  RELEASE_NOTES_SEEN_STORAGE_KEY,
} from "@/lib/release-notes";
import { ReleaseNotesClient } from "./ReleaseNotesClient";

const language = vi.hoisted(() => ({ current: "fr" }));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { resolvedLanguage: language.current, language: language.current },
  }),
}));

vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));

const latest = RELEASE_NOTES[0]!;
const oldest = RELEASE_NOTES[RELEASE_NOTES.length - 1]!;

describe("ReleaseNotesClient", () => {
  beforeEach(() => {
    language.current = "fr";
    window.localStorage.clear();
  });

  it("opens the newest note and folds the older ones", () => {
    render(<ReleaseNotesClient />);

    const latestTitle = screen.getByRole("heading", {
      level: 2,
      name: latest.title.fr,
    });
    expect(latestTitle.closest("details")).toHaveAttribute("open");

    const oldestTitle = screen.getByRole("heading", {
      level: 2,
      name: oldest.title.fr,
    });
    expect(oldestTitle.closest("details")).not.toHaveAttribute("open");
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(
      RELEASE_NOTES.length
    );
  });

  it("shows the player's language and the date of each note", () => {
    language.current = "en";
    render(<ReleaseNotesClient />);

    expect(
      screen.getByRole("heading", { level: 2, name: latest.title.en })
    ).toBeInTheDocument();
    expect(screen.getByText(latest.sections[0]!.items[0]!.en)).toBeVisible();
    expect(screen.queryByText(latest.title.fr)).not.toBeInTheDocument();

    const date = document.querySelector(`time[datetime="${latest.date}"]`);
    expect(date?.textContent).toContain(latest.date.slice(0, 4));
  });

  it("remembers on this device that the newest note was read", () => {
    render(<ReleaseNotesClient />);

    expect(window.localStorage.getItem(RELEASE_NOTES_SEEN_STORAGE_KEY)).toBe(
      LATEST_RELEASE_NOTE_ID
    );
  });
});
