import type {
  AuthService,
  AuthServiceResult,
  AuthSession,
  AuthSettings,
  AuthUserRecord,
  PasswordStrengthResult,
  ResetRequestData,
} from '../types/auth';

export const AUTH_USERS_KEY = 'cronologia_auth_users_v1';
export const AUTH_SESSION_KEY = 'cronologia_auth_session_v1';
export const AUTH_SESSION_TEMP_KEY = 'cronologia_auth_session_temp_v1';
export const AUTH_SETTINGS_KEY = 'cronologia_auth_settings_v1';

const PBKDF2_ITERATIONS = 100000;
const RESET_CODE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const DEFAULT_SETTINGS: AuthSettings = {
  guestEditLockEnabled: false,
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface PendingResetEntry {
  code: string;
  expiresAtMs: number;
}

const pendingResets = new Map<string, PendingResetEntry>();

function getLocalStorage(): Storage | null {
  try {
    return typeof globalThis !== 'undefined' && 'localStorage' in globalThis
      ? globalThis.localStorage
      : null;
  } catch {
    return null;
  }
}

function getSessionStorage(): Storage | null {
  try {
    return typeof globalThis !== 'undefined' && 'sessionStorage' in globalThis
      ? globalThis.sessionStorage
      : null;
  } catch {
    return null;
  }
}

function isQuotaError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const candidate = err as { name?: string; code?: number };
  return (
    candidate.name === 'QuotaExceededError' ||
    candidate.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    candidate.code === 22 ||
    candidate.code === 1014
  );
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.length % 2 === 0 ? hex : `0${hex}`;
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function generateRandomId(): string {
  const cryptoObj = globalThis.crypto;
  if (cryptoObj && typeof cryptoObj.randomUUID === 'function') {
    return cryptoObj.randomUUID();
  }
  if (cryptoObj && typeof cryptoObj.getRandomValues === 'function') {
    const bytes = new Uint8Array(16);
    cryptoObj.getRandomValues(bytes);
    return bytesToHex(bytes);
  }
  return `usr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function createRandomSalt(): string {
  const cryptoObj = globalThis.crypto;
  if (!cryptoObj || typeof cryptoObj.getRandomValues !== 'function') {
    throw new Error(
      'Il browser non supporta la crittografia locale sicura (usa HTTPS o localhost).'
    );
  }
  const saltBytes = new Uint8Array(16);
  cryptoObj.getRandomValues(saltBytes);
  return bytesToHex(saltBytes);
}

function generateVerificationCode(): string {
  const cryptoObj = globalThis.crypto;
  if (cryptoObj && typeof cryptoObj.getRandomValues === 'function') {
    const arr = new Uint32Array(1);
    cryptoObj.getRandomValues(arr);
    return String(100000 + (arr[0] % 900000));
  }
  return String(Math.floor(100000 + Math.random() * 900000));
}

export async function hashPassword(password: string, saltHex: string): Promise<string> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new Error(
      'Crittografia locale non disponibile in questo contesto. Apri l’app tramite HTTPS o localhost.'
    );
  }
  const encoder = new TextEncoder();
  const keyMaterial = await subtle.importKey(
    'raw',
    encoder.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );
  const saltBytes = hexToBytes(saltHex);
  const saltBuffer = saltBytes.buffer.slice(
    saltBytes.byteOffset,
    saltBytes.byteOffset + saltBytes.byteLength
  ) as ArrayBuffer;
  const derivedBits = await subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBuffer,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return `pbkdf2-sha256$${PBKDF2_ITERATIONS}$${bytesToHex(new Uint8Array(derivedBits))}`;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(normalizeEmail(email));
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  if (!password) {
    return { level: 'weak', score: 0, label: 'Inserisci una password' };
  }
  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 10) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 0.5;
  if (/[^A-Za-z0-9]/.test(password)) score += 0.5;

  const rounded = Math.min(4, Math.floor(score));
  if (password.length < 6 || rounded <= 1) {
    return { level: 'weak', score: Math.max(1, rounded), label: 'Debole' };
  }
  if (rounded === 2) {
    return { level: 'medium', score: 2, label: 'Media' };
  }
  return { level: 'strong', score: rounded >= 4 ? 4 : 3, label: 'Forte' };
}

export function getUserInitials(name: string): string {
  const cleaned = name.trim();
  if (!cleaned) return 'U';
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

function safeReadUsers(): AuthUserRecord[] {
  const ls = getLocalStorage();
  if (!ls) return [];
  try {
    const raw = ls.getItem(AUTH_USERS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is AuthUserRecord => {
      if (!item || typeof item !== 'object') return false;
      const rec = item as Partial<AuthUserRecord>;
      return (
        typeof rec.id === 'string' &&
        typeof rec.displayName === 'string' &&
        typeof rec.email === 'string' &&
        typeof rec.passwordHash === 'string' &&
        typeof rec.passwordSalt === 'string'
      );
    });
  } catch {
    return [];
  }
}

function safeWriteUsers(users: AuthUserRecord[]): AuthServiceResult<undefined> {
  const ls = getLocalStorage();
  if (!ls) {
    return { ok: false, error: 'Archivio locale del browser non disponibile.' };
  }
  try {
    ls.setItem(AUTH_USERS_KEY, JSON.stringify(users));
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: isQuotaError(err)
        ? 'Spazio di archiviazione esaurito. Esporta un backup JSON e libera spazio prima di continuare.'
        : 'Impossibile salvare i dati dell’account in questo browser.',
    };
  }
}

function isValidSession(value: unknown): value is AuthSession {
  if (!value || typeof value !== 'object') return false;
  const s = value as Partial<AuthSession>;
  return (
    typeof s.userId === 'string' &&
    typeof s.displayName === 'string' &&
    typeof s.email === 'string' &&
    typeof s.rememberDevice === 'boolean' &&
    typeof s.signedInAt === 'string'
  );
}

function writeSession(session: AuthSession): AuthServiceResult<AuthSession> {
  const ls = getLocalStorage();
  const ss = getSessionStorage();
  try {
    if (session.rememberDevice) {
      ls?.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
      ss?.removeItem(AUTH_SESSION_TEMP_KEY);
    } else {
      ss?.setItem(AUTH_SESSION_TEMP_KEY, JSON.stringify(session));
      ls?.removeItem(AUTH_SESSION_KEY);
    }
    return { ok: true, data: session };
  } catch (err) {
    return {
      ok: false,
      error: isQuotaError(err)
        ? 'Spazio di archiviazione esaurito. Impossibile salvare la sessione.'
        : 'Impossibile avviare la sessione locale.',
    };
  }
}

export function loadAuthSession(): AuthSession | null {
  const ss = getSessionStorage();
  const ls = getLocalStorage();
  try {
    const tempRaw = ss?.getItem(AUTH_SESSION_TEMP_KEY);
    if (tempRaw) {
      const parsed: unknown = JSON.parse(tempRaw);
      if (isValidSession(parsed)) return parsed;
    }
  } catch {
    // ignore corrupted temp session
  }
  try {
    const raw = ls?.getItem(AUTH_SESSION_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isValidSession(parsed)) return parsed;
    }
  } catch {
    // ignore corrupted saved session
  }
  return null;
}

export function loadAuthSettings(): AuthSettings {
  const ls = getLocalStorage();
  if (!ls) return { ...DEFAULT_SETTINGS };
  try {
    const raw = ls.getItem(AUTH_SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_SETTINGS };
    const rec = parsed as Partial<AuthSettings>;
    return {
      guestEditLockEnabled: Boolean(rec.guestEditLockEnabled),
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveAuthSettings(
  settings: AuthSettings
): AuthServiceResult<AuthSettings> {
  const ls = getLocalStorage();
  if (!ls) {
    return { ok: false, error: 'Archivio locale non disponibile.' };
  }
  try {
    const normalized: AuthSettings = {
      guestEditLockEnabled: Boolean(settings.guestEditLockEnabled),
    };
    ls.setItem(AUTH_SETTINGS_KEY, JSON.stringify(normalized));
    return { ok: true, data: normalized };
  } catch (err) {
    return {
      ok: false,
      error: isQuotaError(err)
        ? 'Spazio di archiviazione esaurito. Impossibile salvare la preferenza.'
        : 'Impossibile salvare le impostazioni del profilo.',
    };
  }
}

export async function registerLocalUser(input: {
  displayName: string;
  email: string;
  password: string;
  confirmPassword: string;
  rememberDevice?: boolean;
}): Promise<AuthServiceResult<AuthSession>> {
  const cleanName = input.displayName.trim();
  const cleanEmail = normalizeEmail(input.email);
  const rememberDevice = input.rememberDevice ?? true;

  if (cleanName.length < 2) {
    return { ok: false, error: 'Inserisci un nome visualizzato di almeno 2 caratteri.' };
  }
  if (!isValidEmail(cleanEmail)) {
    return { ok: false, error: 'Inserisci un indirizzo email valido.' };
  }
  if (input.password.length < 6) {
    return { ok: false, error: 'La password deve contenere almeno 6 caratteri.' };
  }
  if (input.password !== input.confirmPassword) {
    return { ok: false, error: 'Le due password non coincidono.' };
  }

  const users = safeReadUsers();
  const duplicate = users.some((u) => normalizeEmail(u.email) === cleanEmail);
  if (duplicate) {
    return {
      ok: false,
      error: 'Esiste già un account locale registrato con questa email.',
    };
  }

  try {
    const salt = createRandomSalt();
    const hash = await hashPassword(input.password, salt);
    const now = new Date().toISOString();
    const user: AuthUserRecord = {
      id: generateRandomId(),
      displayName: cleanName,
      email: cleanEmail,
      passwordHash: hash,
      passwordSalt: salt,
      createdAt: now,
      updatedAt: now,
    };
    const writeRes = safeWriteUsers([...users, user]);
    if (!writeRes.ok) {
      return { ok: false, error: writeRes.error };
    }
    const session: AuthSession = {
      userId: user.id,
      displayName: user.displayName,
      email: user.email,
      rememberDevice,
      signedInAt: now,
    };
    return writeSession(session);
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : 'Errore imprevisto durante la creazione dell’account.',
    };
  }
}

export async function loginLocalUser(input: {
  identifier: string;
  password: string;
  rememberDevice: boolean;
}): Promise<AuthServiceResult<AuthSession>> {
  const cleanIdentifier = input.identifier.trim().toLowerCase();
  if (!cleanIdentifier) {
    return { ok: false, error: 'Inserisci la tua email o il nome utente.' };
  }
  if (!input.password) {
    return { ok: false, error: 'Inserisci la password.' };
  }

  const users = safeReadUsers();
  const matched = users.find((u) => {
    const emailMatch = normalizeEmail(u.email) === cleanIdentifier;
    const nameMatch = u.displayName.trim().toLowerCase() === cleanIdentifier;
    return emailMatch || nameMatch;
  });

  if (!matched) {
    return {
      ok: false,
      error: 'Credenziali non valide o account non trovato su questo dispositivo.',
    };
  }

  try {
    const computedHash = await hashPassword(input.password, matched.passwordSalt);
    if (!constantTimeEqual(computedHash, matched.passwordHash)) {
      return { ok: false, error: 'Password errata. Riprova.' };
    }
    const session: AuthSession = {
      userId: matched.id,
      displayName: matched.displayName,
      email: matched.email,
      rememberDevice: input.rememberDevice,
      signedInAt: new Date().toISOString(),
    };
    return writeSession(session);
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : 'Impossibile verificare le credenziali in questo browser.',
    };
  }
}

export function logoutLocalUser(): void {
  try {
    getLocalStorage()?.removeItem(AUTH_SESSION_KEY);
  } catch {
    // ignore
  }
  try {
    getSessionStorage()?.removeItem(AUTH_SESSION_TEMP_KEY);
  } catch {
    // ignore
  }
}

export function requestLocalPasswordReset(
  email: string
): AuthServiceResult<ResetRequestData> {
  const cleanEmail = normalizeEmail(email);
  if (!isValidEmail(cleanEmail)) {
    return { ok: false, error: 'Inserisci un indirizzo email valido.' };
  }
  const users = safeReadUsers();
  const user = users.find((u) => normalizeEmail(u.email) === cleanEmail);
  if (!user) {
    return {
      ok: false,
      error: 'Nessun account locale trovato con questa email.',
    };
  }
  const code = generateVerificationCode();
  const expiresAtMs = Date.now() + RESET_CODE_TTL_MS;
  pendingResets.set(cleanEmail, { code, expiresAtMs });
  return {
    ok: true,
    data: {
      email: cleanEmail,
      demoCode: code,
      expiresAt: new Date(expiresAtMs).toISOString(),
    },
  };
}

export async function confirmLocalPasswordReset(input: {
  email: string;
  code: string;
  newPassword: string;
  confirmPassword: string;
}): Promise<AuthServiceResult<undefined>> {
  const cleanEmail = normalizeEmail(input.email);
  const cleanCode = input.code.trim();
  if (!cleanCode) {
    return { ok: false, error: 'Inserisci il codice di verifica a 6 cifre.' };
  }
  const pending = pendingResets.get(cleanEmail);
  if (!pending) {
    return {
      ok: false,
      error: 'Richiedi prima un codice di verifica per questa email.',
    };
  }
  if (Date.now() > pending.expiresAtMs) {
    pendingResets.delete(cleanEmail);
    return {
      ok: false,
      error: 'Il codice di verifica è scaduto. Generane uno nuovo.',
    };
  }
  if (!constantTimeEqual(cleanCode, pending.code)) {
    return { ok: false, error: 'Codice di verifica non valido.' };
  }
  if (input.newPassword.length < 6) {
    return {
      ok: false,
      error: 'La nuova password deve contenere almeno 6 caratteri.',
    };
  }
  if (input.newPassword !== input.confirmPassword) {
    return { ok: false, error: 'Le due password non coincidono.' };
  }

  const users = safeReadUsers();
  const idx = users.findIndex((u) => normalizeEmail(u.email) === cleanEmail);
  if (idx === -1) {
    return { ok: false, error: 'Account non trovato.' };
  }

  try {
    const newSalt = createRandomSalt();
    const newHash = await hashPassword(input.newPassword, newSalt);
    const updatedUsers = [...users];
    updatedUsers[idx] = {
      ...updatedUsers[idx],
      passwordHash: newHash,
      passwordSalt: newSalt,
      updatedAt: new Date().toISOString(),
    };
    const writeRes = safeWriteUsers(updatedUsers);
    if (!writeRes.ok) return writeRes;
    pendingResets.delete(cleanEmail);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : 'Impossibile aggiornare la password.',
    };
  }
}

export function updateLocalDisplayName(
  userId: string,
  newDisplayName: string
): AuthServiceResult<AuthSession> {
  const cleanName = newDisplayName.trim();
  if (cleanName.length < 2) {
    return { ok: false, error: 'Il nome deve contenere almeno 2 caratteri.' };
  }
  const users = safeReadUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) {
    return { ok: false, error: 'Account non trovato.' };
  }
  const updatedUsers = [...users];
  updatedUsers[idx] = {
    ...updatedUsers[idx],
    displayName: cleanName,
    updatedAt: new Date().toISOString(),
  };
  const writeRes = safeWriteUsers(updatedUsers);
  if (!writeRes.ok) {
    return { ok: false, error: writeRes.error };
  }
  const currentSession = loadAuthSession();
  const updatedSession: AuthSession = {
    userId: updatedUsers[idx].id,
    displayName: updatedUsers[idx].displayName,
    email: updatedUsers[idx].email,
    rememberDevice: currentSession?.rememberDevice ?? true,
    signedInAt: currentSession?.signedInAt ?? new Date().toISOString(),
  };
  return writeSession(updatedSession);
}

export async function changeLocalPassword(input: {
  userId: string;
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}): Promise<AuthServiceResult<undefined>> {
  if (!input.currentPassword) {
    return { ok: false, error: 'Inserisci la password attuale.' };
  }
  if (input.newPassword.length < 6) {
    return {
      ok: false,
      error: 'La nuova password deve contenere almeno 6 caratteri.',
    };
  }
  if (input.newPassword !== input.confirmPassword) {
    return { ok: false, error: 'Le due nuove password non coincidono.' };
  }

  const users = safeReadUsers();
  const idx = users.findIndex((u) => u.id === input.userId);
  if (idx === -1) {
    return { ok: false, error: 'Account non trovato.' };
  }

  try {
    const checkHash = await hashPassword(
      input.currentPassword,
      users[idx].passwordSalt
    );
    if (!constantTimeEqual(checkHash, users[idx].passwordHash)) {
      return { ok: false, error: 'La password attuale non è corretta.' };
    }
    const newSalt = createRandomSalt();
    const newHash = await hashPassword(input.newPassword, newSalt);
    const updatedUsers = [...users];
    updatedUsers[idx] = {
      ...updatedUsers[idx],
      passwordHash: newHash,
      passwordSalt: newSalt,
      updatedAt: new Date().toISOString(),
    };
    return safeWriteUsers(updatedUsers);
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : 'Impossibile modificare la password.',
    };
  }
}

/**
 * Modular authentication service interface.
 * Swap this implementation with a remote provider (e.g. Supabase Auth)
 * without changing AuthModal or UserProfileMenu.
 */
export const authService: AuthService = {
  loadSession: loadAuthSession,
  loadSettings: loadAuthSettings,
  saveSettings: saveAuthSettings,
  register: registerLocalUser,
  login: loginLocalUser,
  logout: logoutLocalUser,
  requestPasswordReset: requestLocalPasswordReset,
  confirmPasswordReset: confirmLocalPasswordReset,
  updateDisplayName: updateLocalDisplayName,
  changePassword: changeLocalPassword,
};
