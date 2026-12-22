/**
 * True in a browser tab on iPhone, iPad or iPod, false once the game runs from
 * the Home Screen. Browser only. iPads that present themselves as a Mac are not
 * detected; they offer the standard fullscreen button instead.
 */
export function isIosBrowserTab(): boolean {
  if (!/iPad|iPhone|iPod/.test(navigator.userAgent)) return false;
  // `navigator.standalone` is Safari's own flag, older than display-mode.
  const legacyStandalone =
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return (
    !legacyStandalone &&
    !window.matchMedia("(display-mode: standalone)").matches
  );
}
