/**
 * Where a fighter stands. The phone and the computer views are both in the
 * page: only the one on screen counts.
 */
export function getFighterRect(fighterId: string): DOMRect | undefined {
  for (const element of document.querySelectorAll<HTMLElement>(
    "[data-fx-target]"
  )) {
    if (element.dataset.fxTarget !== fighterId) continue;
    const rect = element.getBoundingClientRect();
    const isOnScreen =
      rect.width > 0 &&
      rect.height > 0 &&
      rect.bottom > 0 &&
      rect.top < innerHeight &&
      rect.right > 0 &&
      rect.left < innerWidth;
    if (isOnScreen) return rect;
  }
  return undefined;
}
