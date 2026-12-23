function fold(text: string): string {
  return text
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .replace(/’/g, "'")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

/** Name search that ignores case, accents, ligatures and curly apostrophes. */
export function matchesSearch(text: string, query: string): boolean {
  return fold(text).includes(fold(query));
}
