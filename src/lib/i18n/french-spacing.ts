/**
 * French puts a space inside « » and before : ; ! ? — on a narrow column, a
 * line must never break there and leave the sign alone.
 */
export function keepFrenchSpacing(text: string): string {
  return text.replace(/« /g, "«\u00a0").replace(/ (?=[»:;!?])/g, "\u00a0");
}
