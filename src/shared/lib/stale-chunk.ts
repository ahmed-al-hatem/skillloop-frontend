const RELOAD_KEY = 'skillloop:stale-chunk-reload-at';
/** A second failure within this window means a reload did not help: stop reloading. */
const RELOAD_GUARD_MS = 10_000;

/**
 * True when a lazy page's file could not be loaded — usually because a new
 * release replaced it while this tab still ran the old version.
 */
export function isStaleChunkError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return /dynamically imported module|Importing a module script failed|Unable to preload CSS/i.test(
    message,
  );
}

/** False when this tab already reloaded for a missing file a moment ago (avoids a reload loop). */
export function canReloadForStaleChunk(): boolean {
  try {
    return Date.now() - Number(sessionStorage.getItem(RELOAD_KEY) ?? 0) >= RELOAD_GUARD_MS;
  } catch {
    return true;
  }
}

/** Reloads the page to pick up the new release. Check `canReloadForStaleChunk()` first. */
export function reloadForStaleChunk(): void {
  try {
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch {
    // sessionStorage blocked: reload anyway.
  }
  window.location.reload();
}
