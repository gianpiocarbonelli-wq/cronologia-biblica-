import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  APP_UPDATE_QUERY_PARAM,
  buildCacheBustedUrl,
  clearStaticCachesOnly,
  consumeUpdateParamFromUrl,
  performSafeAppUpdate,
} from './appUpdate.ts';

describe('appUpdate helpers', () => {
  it('builds and consumes cache-busting query param while preserving GitHub Pages subpath, query, and hash', () => {
    const original =
      'https://example.github.io/cronologia-biblica-/?tab=ricerche#timeline';
    const busted = buildCacheBustedUrl(original, 1734600000000);
    assert.ok(busted.includes('/cronologia-biblica-/'));
    assert.ok(busted.includes('tab=ricerche'));
    assert.ok(busted.includes(`${APP_UPDATE_QUERY_PARAM}=1734600000000`));
    assert.ok(busted.endsWith('#timeline'));

    const consumed = consumeUpdateParamFromUrl(busted);
    assert.equal(consumed.didUpdateReload, true);
    assert.equal(consumed.cleanUrl, original);

    const untouched = consumeUpdateParamFromUrl(original);
    assert.equal(untouched.didUpdateReload, false);
    assert.equal(untouched.cleanUrl, original);
  });

  it('clears ONLY Cache Storage entries and never touches localStorage or sessionStorage', async () => {
    const deletedKeys: string[] = [];
    const fakeCaches = {
      keys: async () => ['workbox-precache-v2', 'google-fonts-cache'],
      delete: async (k: string) => {
        deletedKeys.push(k);
        return true;
      },
    } as unknown as CacheStorage;

    const fakeStorage = {
      data: new Map<string, string>([
        ['cronologia_biblica_events_v2', 'KEEP_415'],
        ['bibbia_media_db_v1', 'KEEP_MEDIA'],
        ['cronologia_ricerche_db_v1', 'KEEP_RICERCHE'],
        ['cronologia_auth_users_v1', 'KEEP_AUTH'],
      ]),
      getItem(k: string) {
        return this.data.get(k) ?? null;
      },
      setItem(k: string, v: string) {
        this.data.set(k, v);
      },
      removeItem(k: string) {
        this.data.delete(k);
      },
      clear() {
        throw new Error('localStorage.clear must never be called!');
      },
    };

    const prevLocal = globalThis.localStorage;
    Object.defineProperty(globalThis, 'localStorage', {
      value: fakeStorage,
      configurable: true,
    });

    try {
      const count = await clearStaticCachesOnly(fakeCaches);
      assert.equal(count, 2);
      assert.deepEqual(deletedKeys, [
        'workbox-precache-v2',
        'google-fonts-cache',
      ]);
      assert.equal(fakeStorage.getItem('cronologia_biblica_events_v2'), 'KEEP_415');
      assert.equal(fakeStorage.getItem('bibbia_media_db_v1'), 'KEEP_MEDIA');
      assert.equal(fakeStorage.getItem('cronologia_ricerche_db_v1'), 'KEEP_RICERCHE');
      assert.equal(fakeStorage.getItem('cronologia_auth_users_v1'), 'KEEP_AUTH');
    } finally {
      Object.defineProperty(globalThis, 'localStorage', {
        value: prevLocal,
        configurable: true,
      });
    }
  });

  it('returns offline outcome without reloading when navigator.onLine is false', async () => {
    const prevNavigator = globalThis.navigator;
    Object.defineProperty(globalThis, 'navigator', {
      value: { onLine: false },
      configurable: true,
    });

    try {
      let navigated = false;
      const outcome = await performSafeAppUpdate({
        navigate: () => {
          navigated = true;
        },
      });
      assert.equal(outcome.status, 'offline');
      assert.equal(navigated, false);
    } finally {
      Object.defineProperty(globalThis, 'navigator', {
        value: prevNavigator,
        configurable: true,
      });
    }
  });
});
