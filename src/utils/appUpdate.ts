export const APP_UPDATE_QUERY_PARAM = '_appv';

/**
 * Adds or updates a temporary cache-busting query parameter while preserving
 * the pathname, existing query params, and hash fragment (safe for GitHub Pages subpaths).
 */
export function buildCacheBustedUrl(rawHref: string, timestamp: number): string {
  const url = new URL(rawHref);
  url.searchParams.set(APP_UPDATE_QUERY_PARAM, String(timestamp));
  return url.toString();
}

/**
 * Checks whether the current URL was reloaded via the App Update button
 * and returns a clean URL without the temporary query parameter.
 */
export function consumeUpdateParamFromUrl(rawHref: string): {
  didUpdateReload: boolean;
  cleanUrl: string;
} {
  try {
    const url = new URL(rawHref);
    if (!url.searchParams.has(APP_UPDATE_QUERY_PARAM)) {
      return { didUpdateReload: false, cleanUrl: rawHref };
    }
    url.searchParams.delete(APP_UPDATE_QUERY_PARAM);
    return { didUpdateReload: true, cleanUrl: url.toString() };
  } catch {
    return { didUpdateReload: false, cleanUrl: rawHref };
  }
}

/**
 * Deletes ONLY static asset entries in window.caches (Cache Storage API).
 * Strictly NEVER touches localStorage or sessionStorage.
 */
export async function clearStaticCachesOnly(
  cacheStorage: CacheStorage | undefined =
    typeof window !== 'undefined' && 'caches' in window
      ? window.caches
      : undefined
): Promise<number> {
  if (!cacheStorage || typeof cacheStorage.keys !== 'function') {
    return 0;
  }
  try {
    const cacheNames = await cacheStorage.keys();
    if (cacheNames.length === 0) return 0;
    const results = await Promise.all(
      cacheNames.map((name) =>
        cacheStorage.delete(name).catch(() => false)
      )
    );
    return results.filter(Boolean).length;
  } catch {
    return 0;
  }
}

export interface PerformAppUpdateOutcome {
  status: 'reloading_new_version' | 'reloading_clean' | 'offline';
  clearedCaches: number;
  hadServiceWorker: boolean;
}

/**
 * Safely checks for Service Worker updates, activates any waiting worker via
 * SKIP_WAITING, clears ONLY static Cache Storage entries, and triggers a
 * cache-busted reload without touching localStorage or sessionStorage.
 */
export async function performSafeAppUpdate(options?: {
  onStatusMessage?: (message: string) => void;
  navigate?: (url: string) => void;
  skipReloadForTest?: boolean;
}): Promise<PerformAppUpdateOutcome> {
  const onStatus = options?.onStatusMessage;

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return {
      status: 'offline',
      clearedCaches: 0,
      hadServiceWorker: false,
    };
  }

  let hadServiceWorker = false;
  let waitingActivated = false;

  try {
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration) {
        hadServiceWorker = true;
        try {
          await registration.update();
        } catch {
          // Proceed cleanly to cache cleanup & reload even if update check rejects
        }

        const waitingWorker = registration.waiting;
        if (waitingWorker) {
          waitingActivated = true;
          onStatus?.('Nuova versione pronta: ricaricamento in corso...');
          await new Promise<void>((resolve) => {
            let settled = false;
            const finish = () => {
              if (settled) return;
              settled = true;
              resolve();
            };
            const onControllerChange = () => {
              navigator.serviceWorker.removeEventListener(
                'controllerchange',
                onControllerChange
              );
              finish();
            };
            navigator.serviceWorker.addEventListener(
              'controllerchange',
              onControllerChange
            );
            try {
              waitingWorker.postMessage({ type: 'SKIP_WAITING' });
            } catch {
              finish();
            }
            // Safety fallback so UI never stalls waiting for controllerchange
            globalThis.setTimeout(finish, 900);
          });
        }
      }
    }
  } catch {
    // Ignore restricted Service Worker contexts (e.g. sandboxed iframes)
  }

  const clearedCaches = await clearStaticCachesOnly();

  if (!options?.skipReloadForTest && typeof window !== 'undefined') {
    const nextUrl = buildCacheBustedUrl(window.location.href, Date.now());
    const navigate =
      options?.navigate ?? ((url: string) => window.location.replace(url));
    navigate(nextUrl);
  }

  return {
    status: waitingActivated ? 'reloading_new_version' : 'reloading_clean',
    clearedCaches,
    hadServiceWorker,
  };
}
