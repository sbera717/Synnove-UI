import { useEffect } from 'react';

const LAST_UNLOAD_KEY = 'lastUnloadTimestamp';
const SESSION_KEY = 'sessionId';
const DEFAULT_THRESHOLD_MS = 1500;

type ClearTokenFn = () => void;

/**
 * Clears token only when a tab/window was closed (not refreshed or redirected flows).
 * Uses a timestamp written on beforeunload and compares on next load,
 * but skips clearing when the same tab session is still alive (sessionStorage).
 */
export const useAutoClearToken = (
  clearToken: ClearTokenFn,
  thresholdMs: number = DEFAULT_THRESHOLD_MS
) => {
  useEffect(() => {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    const isReload = navigation?.type === 'reload';

    // Maintain a per-tab session marker; survives reloads/redirects, resets on tab close.
    let sessionId = sessionStorage.getItem(SESSION_KEY);
    const hasSession = Boolean(sessionId);
    if (!sessionId) {
      sessionId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      sessionStorage.setItem(SESSION_KEY, sessionId);
    }

    const lastUnloadRaw = localStorage.getItem(LAST_UNLOAD_KEY);
    const lastUnload = lastUnloadRaw ? Number(lastUnloadRaw) : null;
    const now = Date.now();

    const shouldClear =
      // Only consider clearing if this is a new tab session (no prior session marker)
      !hasSession &&
      // Do not clear on explicit reloads
      !isReload &&
      // Only clear when the unload was sufficiently long ago (tab likely closed)
      lastUnload !== null &&
      now - lastUnload > thresholdMs;

    if (shouldClear) {
      clearToken();
    }

    // Clear the marker so the next load only considers the most recent unload
    localStorage.removeItem(LAST_UNLOAD_KEY);

    const handleBeforeUnload = () => {
      localStorage.setItem(LAST_UNLOAD_KEY, String(Date.now()));
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [clearToken, thresholdMs]);
};
