import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  AUTH_SESSION_KEY,
  AUTH_SESSION_TEMP_KEY,
  AUTH_SETTINGS_KEY,
  AUTH_USERS_KEY,
  changeLocalPassword,
  confirmLocalPasswordReset,
  evaluatePasswordStrength,
  getUserInitials,
  isValidEmail,
  loadAuthSession,
  loadAuthSettings,
  loginLocalUser,
  logoutLocalUser,
  registerLocalUser,
  requestLocalPasswordReset,
  saveAuthSettings,
  updateLocalDisplayName,
} from './authService';

class MemoryStorage implements Storage {
  private map = new Map<string, string>();
  get length(): number {
    return this.map.size;
  }
  clear(): void {
    this.map.clear();
  }
  getItem(key: string): string | null {
    return this.map.has(key) ? (this.map.get(key) ?? null) : null;
  }
  key(index: number): string | null {
    return Array.from(this.map.keys())[index] ?? null;
  }
  removeItem(key: string): void {
    this.map.delete(key);
  }
  setItem(key: string, value: string): void {
    this.map.set(key, String(value));
  }
}

const mockLocal = new MemoryStorage();
const mockSession = new MemoryStorage();

Object.defineProperty(globalThis, 'localStorage', {
  value: mockLocal,
  configurable: true,
});
Object.defineProperty(globalThis, 'sessionStorage', {
  value: mockSession,
  configurable: true,
});

describe('authService', () => {
  beforeEach(() => {
    mockLocal.clear();
    mockSession.clear();
  });

  it('validates emails, password strength, and initials', () => {
    assert.equal(isValidEmail('marco@esempio.it'), true);
    assert.equal(isValidEmail('invalido'), false);

    assert.equal(evaluatePasswordStrength('123').level, 'weak');
    assert.equal(evaluatePasswordStrength('Abcdef').level, 'medium');
    assert.equal(evaluatePasswordStrength('Crono!2026Abc').level, 'strong');

    assert.equal(getUserInitials('Marco Rossi'), 'MR');
    assert.equal(getUserInitials('Elena'), 'EL');
  });

  it('registers a user without storing plaintext password and preserves unrelated storage keys', async () => {
    mockLocal.setItem('cronologia_biblica_events_v2', '[{"id":"e1"}]');
    mockLocal.setItem('bibbia_media_db_v1', '[{"id":"m1"}]');
    mockLocal.setItem('cronologia_ricerche_db_v1', '[{"id":"r1"}]');

    const res = await registerLocalUser({
      displayName: 'Marco Rossi',
      email: 'Marco@Esempio.it',
      password: 'Password!2026',
      confirmPassword: 'Password!2026',
      rememberDevice: true,
    });

    assert.equal(res.ok, true);
    assert.equal(res.data?.email, 'marco@esempio.it');
    assert.equal(res.data?.displayName, 'Marco Rossi');

    const rawUsers = mockLocal.getItem(AUTH_USERS_KEY) ?? '';
    assert.equal(rawUsers.includes('Password!2026'), false);
    assert.equal(rawUsers.includes('pbkdf2-sha256$'), true);

    assert.equal(mockLocal.getItem('cronologia_biblica_events_v2'), '[{"id":"e1"}]');
    assert.equal(mockLocal.getItem('bibbia_media_db_v1'), '[{"id":"m1"}]');
    assert.equal(mockLocal.getItem('cronologia_ricerche_db_v1'), '[{"id":"r1"}]');
  });

  it('prevents duplicate emails and mismatched passwords', async () => {
    const mismatch = await registerLocalUser({
      displayName: 'Luca',
      email: 'luca@esempio.it',
      password: 'Password1',
      confirmPassword: 'Password2',
    });
    assert.equal(mismatch.ok, false);

    const first = await registerLocalUser({
      displayName: 'Luca',
      email: 'luca@esempio.it',
      password: 'Password1',
      confirmPassword: 'Password1',
    });
    assert.equal(first.ok, true);

    const dup = await registerLocalUser({
      displayName: 'Luca 2',
      email: 'LUCA@esempio.it',
      password: 'Password1',
      confirmPassword: 'Password1',
    });
    assert.equal(dup.ok, false);
  });

  it('logs in by email or username and respects rememberDevice', async () => {
    await registerLocalUser({
      displayName: 'Elena Bianchi',
      email: 'elena@esempio.it',
      password: 'Sicura!2026',
      confirmPassword: 'Sicura!2026',
      rememberDevice: false,
    });
    assert.ok(mockSession.getItem(AUTH_SESSION_TEMP_KEY));
    assert.equal(mockLocal.getItem(AUTH_SESSION_KEY), null);

    logoutLocalUser();
    assert.equal(loadAuthSession(), null);

    const badPass = await loginLocalUser({
      identifier: 'Elena Bianchi',
      password: 'WrongPassword',
      rememberDevice: true,
    });
    assert.equal(badPass.ok, false);

    const goodLogin = await loginLocalUser({
      identifier: 'Elena Bianchi',
      password: 'Sicura!2026',
      rememberDevice: true,
    });
    assert.equal(goodLogin.ok, true);
    assert.ok(mockLocal.getItem(AUTH_SESSION_KEY));
    assert.equal(loadAuthSession()?.email, 'elena@esempio.it');
  });

  it('supports simulated password reset flow', async () => {
    await registerLocalUser({
      displayName: 'Sara',
      email: 'sara@esempio.it',
      password: 'OldPassword!1',
      confirmPassword: 'OldPassword!1',
    });
    logoutLocalUser();

    const req = requestLocalPasswordReset('sara@esempio.it');
    assert.equal(req.ok, true);
    assert.ok(req.data?.demoCode);

    const wrongCode = await confirmLocalPasswordReset({
      email: 'sara@esempio.it',
      code: '000000',
      newPassword: 'NewPassword!2',
      confirmPassword: 'NewPassword!2',
    });
    assert.equal(wrongCode.ok, false);

    const okReset = await confirmLocalPasswordReset({
      email: 'sara@esempio.it',
      code: req.data!.demoCode,
      newPassword: 'NewPassword!2',
      confirmPassword: 'NewPassword!2',
    });
    assert.equal(okReset.ok, true);

    const oldLogin = await loginLocalUser({
      identifier: 'sara@esempio.it',
      password: 'OldPassword!1',
      rememberDevice: true,
    });
    assert.equal(oldLogin.ok, false);

    const newLogin = await loginLocalUser({
      identifier: 'sara@esempio.it',
      password: 'NewPassword!2',
      rememberDevice: true,
    });
    assert.equal(newLogin.ok, true);
  });

  it('updates display name, changes password, and persists guest edit lock setting', async () => {
    const reg = await registerLocalUser({
      displayName: 'Paolo',
      email: 'paolo@esempio.it',
      password: 'StartPassword!1',
      confirmPassword: 'StartPassword!1',
    });
    assert.equal(reg.ok, true);
    const userId = reg.data!.userId;

    const rename = updateLocalDisplayName(userId, 'Paolo Verdi');
    assert.equal(rename.ok, true);
    assert.equal(loadAuthSession()?.displayName, 'Paolo Verdi');

    const badChange = await changeLocalPassword({
      userId,
      currentPassword: 'Wrong',
      newPassword: 'NextPassword!2',
      confirmPassword: 'NextPassword!2',
    });
    assert.equal(badChange.ok, false);

    const goodChange = await changeLocalPassword({
      userId,
      currentPassword: 'StartPassword!1',
      newPassword: 'NextPassword!2',
      confirmPassword: 'NextPassword!2',
    });
    assert.equal(goodChange.ok, true);

    const settingsRes = saveAuthSettings({ guestEditLockEnabled: true });
    assert.equal(settingsRes.ok, true);
    assert.equal(loadAuthSettings().guestEditLockEnabled, true);
    assert.ok(mockLocal.getItem(AUTH_SETTINGS_KEY));
  });
});
