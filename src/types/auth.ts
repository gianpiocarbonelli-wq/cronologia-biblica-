export type AuthTab = 'login' | 'register' | 'recover';

export type PasswordStrengthLevel = 'weak' | 'medium' | 'strong';

export interface PasswordStrengthResult {
  level: PasswordStrengthLevel;
  score: number; // 0..4
  label: string;
}

export interface AuthUserRecord {
  id: string;
  displayName: string;
  email: string;
  passwordHash: string;
  passwordSalt: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthSession {
  userId: string;
  displayName: string;
  email: string;
  rememberDevice: boolean;
  signedInAt: string;
}

export interface AuthSettings {
  guestEditLockEnabled: boolean;
}

export interface AuthServiceResult<T = undefined> {
  ok: boolean;
  data?: T;
  error?: string;
}

export interface ResetRequestData {
  email: string;
  demoCode: string;
  expiresAt: string;
}

export interface AuthService {
  loadSession: () => AuthSession | null;
  loadSettings: () => AuthSettings;
  saveSettings: (settings: AuthSettings) => AuthServiceResult<AuthSettings>;
  register: (input: {
    displayName: string;
    email: string;
    password: string;
    confirmPassword: string;
    rememberDevice?: boolean;
  }) => Promise<AuthServiceResult<AuthSession>>;
  login: (input: {
    identifier: string;
    password: string;
    rememberDevice: boolean;
  }) => Promise<AuthServiceResult<AuthSession>>;
  logout: () => void;
  requestPasswordReset: (email: string) => AuthServiceResult<ResetRequestData>;
  confirmPasswordReset: (input: {
    email: string;
    code: string;
    newPassword: string;
    confirmPassword: string;
  }) => Promise<AuthServiceResult<undefined>>;
  updateDisplayName: (
    userId: string,
    newDisplayName: string
  ) => AuthServiceResult<AuthSession>;
  changePassword: (input: {
    userId: string;
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => Promise<AuthServiceResult<undefined>>;
}
