const DEFAULT_PATH = "/game";

/** Keeps the return address inside the site: a link must not send players away. */
export function getSafeCallbackUrl(
  callbackUrl: string | null,
  origin: string
): string {
  const fallback = `${origin}${DEFAULT_PATH}`;
  if (!callbackUrl) return fallback;
  try {
    const url = new URL(callbackUrl, origin);
    return url.origin === origin ? url.href : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Loads the page again instead of using the router: links to protected pages
 * were prefetched while signed out, and the router would replay their cached
 * redirect to the sign-in page.
 */
export function leaveSignInPage(callbackUrl: string | null): void {
  window.location.assign(
    getSafeCallbackUrl(callbackUrl, window.location.origin)
  );
}
