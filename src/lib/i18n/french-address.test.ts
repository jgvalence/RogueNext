import { describe, expect, it } from "vitest";
import { fr } from "@/lib/i18n/messages/fr";

function collect(value: unknown, path: string, out: [string, string][]) {
  if (typeof value === "string") out.push([path, value]);
  else if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      collect(child, path ? `${path}.${key}` : key, out);
    }
  }
  return out;
}

describe("French interface", () => {
  it("always addresses the player with « vous » outside spoken lines", () => {
    // Characters may say « tu » in quotes, and one scene is titled that way.
    const allowed = /^events\..*\.title$/;
    const informal =
      /(?<![\p{L}-])(?:tu|toi|tes|ta)(?![\p{L}-])|(?<![\p{L}])t[’'](?=\p{L})/iu;
    const offenders = collect(fr, "", [])
      .filter(([path]) => !allowed.test(path))
      .filter(([, text]) => informal.test(text.replace(/«[^»]*»/g, "")))
      .map(([path]) => path);
    expect(offenders).toEqual([]);
  });
});
