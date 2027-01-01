import { existsSync } from "node:fs";
import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { allyDefinitions } from "@/game/data/allies";
import { characterDefinitions } from "@/game/data/characters";
import { getCharacterImageSrc } from "@/lib/assets";
import { AllyPortrait, CharacterPortrait } from "./CharacterPortrait";

describe("the portraits of heroes and allies", () => {
  it("has the two files of every hero and every ally", () => {
    const ids = [...characterDefinitions, ...allyDefinitions].map((d) => d.id);
    expect(ids.length).toBeGreaterThanOrEqual(12);
    for (const id of ids)
      for (const size of ["card", "thumb"] as const) {
        const source = getCharacterImageSrc(id, size);
        expect(source, `${id} ${size}`).not.toBeNull();
        expect(existsSync(`public${source}`), `${id} ${size}`).toBe(true);
      }
  });

  it("goes back to the engraving when the picture cannot load, and tries again for someone else", () => {
    const { container, rerender } = render(
      <CharacterPortrait identity="griot" className="frame" />
    );
    const painting = container.querySelector("img")!;
    expect(painting).toHaveAttribute("src", getCharacterImageSrc("griot"));
    expect(painting).toHaveClass("frame");
    fireEvent.error(painting);
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("svg")).toHaveClass("frame");
    rerender(<CharacterPortrait identity="fou" />);
    expect(container.querySelector("img")).toHaveAttribute(
      "src",
      getCharacterImageSrc("fou")
    );
  });

  it("asks for the close-up on a phone, and draws an unknown ally", () => {
    const { container, rerender } = render(
      <AllyPortrait identity="index_raven" thumbnail />
    );
    expect(container.querySelector("img")!.getAttribute("src")).toMatch(
      /index_raven-thumb\.webp$/
    );
    rerender(<AllyPortrait identity="someone_new" />);
    expect(container.querySelector("svg")).not.toBeNull();
  });
});
