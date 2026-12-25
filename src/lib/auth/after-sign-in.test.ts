import { describe, expect, it } from "vitest";
import { getSafeCallbackUrl } from "./after-sign-in";

const ORIGIN = "https://game.test";

describe("getSafeCallbackUrl", () => {
  it("returns to the page the player asked for", () => {
    expect(getSafeCallbackUrl("/game", ORIGIN)).toBe(`${ORIGIN}/game`);
    expect(getSafeCallbackUrl("/library?tab=a#b", ORIGIN)).toBe(
      `${ORIGIN}/library?tab=a#b`
    );
    expect(getSafeCallbackUrl(`${ORIGIN}/runs`, ORIGIN)).toBe(`${ORIGIN}/runs`);
    // A double slash must not be read as another site.
    expect(getSafeCallbackUrl(`${ORIGIN}//evil.test`, ORIGIN)).toBe(
      `${ORIGIN}//evil.test`
    );
  });

  it("opens the game without an address, or with one outside the site", () => {
    for (const url of [
      null,
      "",
      "https://evil.test/game",
      "//evil.test",
      "/\\evil.test",
      "javascript:alert(1)",
      "http://",
    ])
      expect(getSafeCallbackUrl(url, ORIGIN)).toBe(`${ORIGIN}/game`);
  });
});
