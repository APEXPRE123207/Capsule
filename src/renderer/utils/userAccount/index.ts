

/**
 * @file index.ts
       
 */

export const USER_ACCOUNT_TOKEN_STORAGE_KEY = 'user-account-token';

export const USER_ACCOUNT_PROFILE_STORAGE_KEY = 'user-account-profile';

export const USER_ACCOUNT_LOGOUT_MARKER_KEY = 'user-account-logout-marker';

export const USER_ACCOUNT_SESSION_CHANGED_EVENT = 'user-account-session-changed';

const USER_ACCOUNT_SESSION_REVISION_KEY = 'user-account-session-revision';

export type UserAccountGender = 'male' | 'female' | 'custom' | 'undisclosed';

export interface UserAccountProfile {
  username: string;
  email: string;
  avatar: string | null;
  gender: UserAccountGender;
  genderCustom: string | null;
  birthday: string | null;
  balanceFen?: number;
  createdAt: string;
  proExpireAt?: string | null;
}

export function emitUserAccountSessionChanged(): void {
  try {
    window.dispatchEvent(new Event(USER_ACCOUNT_SESSION_CHANGED_EVENT));
  } catch {
    // ignore
  }
}

export function subscribeUserAccountSessionChanged(listener: () => void): () => void {
  window.addEventListener(USER_ACCOUNT_SESSION_CHANGED_EVENT, listener);
  return () => {
    window.removeEventListener(USER_ACCOUNT_SESSION_CHANGED_EVENT, listener);
  };
}

export function readLocalToken(): string | null {
  try {
    if (localStorage.getItem(USER_ACCOUNT_LOGOUT_MARKER_KEY) === 'true') return null;
  } catch {

  }
  try {
    const raw = localStorage.getItem(USER_ACCOUNT_TOKEN_STORAGE_KEY);
    return raw && raw.length > 0 ? raw : null;
  } catch {
    return null;
  }
}

export function readLocalSessionRevision(): string | null {
  try {
    return localStorage.getItem(USER_ACCOUNT_SESSION_REVISION_KEY);
  } catch {
    return null;
  }
}

export function writeLocalToken(token: string | null, persist = true): void {
  try {
    if (persist) {

      if (!token) localStorage.setItem(USER_ACCOUNT_LOGOUT_MARKER_KEY, 'true');
      localStorage.setItem(USER_ACCOUNT_SESSION_REVISION_KEY, `${Date.now()}:${Math.random()}`);
    } else if (localStorage.getItem(USER_ACCOUNT_LOGOUT_MARKER_KEY) === 'true') {
      return;
    }
    if (token && token.length > 0) {
      localStorage.setItem(USER_ACCOUNT_TOKEN_STORAGE_KEY, token);
      if (persist) localStorage.setItem(USER_ACCOUNT_LOGOUT_MARKER_KEY, 'false');
    } else {
      localStorage.removeItem(USER_ACCOUNT_TOKEN_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
  if (!persist) {
    emitUserAccountSessionChanged();
    return;
  }
  if (token && token.length > 0) {
    window.api?.storeWrite?.(USER_ACCOUNT_TOKEN_STORAGE_KEY, token).catch(() => { });
    window.api?.storeWrite?.(USER_ACCOUNT_LOGOUT_MARKER_KEY, false).catch(() => { });
  } else {
    window.api?.storeWrite?.(USER_ACCOUNT_TOKEN_STORAGE_KEY, '').catch(() => { });
    window.api?.storeWrite?.(USER_ACCOUNT_LOGOUT_MARKER_KEY, true).catch(() => { });
  }
  emitUserAccountSessionChanged();
}

export function readLocalProfile(): UserAccountProfile | null {
  try {
    const raw = localStorage.getItem(USER_ACCOUNT_PROFILE_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserAccountProfile;
  } catch {
    return null;
  }
}

export function writeLocalProfile(profile: UserAccountProfile | null): void {
  try {
    if (profile) {
      localStorage.setItem(USER_ACCOUNT_PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } else {
      localStorage.removeItem(USER_ACCOUNT_PROFILE_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
  if (profile) {
    window.api?.storeWrite?.(USER_ACCOUNT_PROFILE_STORAGE_KEY, profile).catch(() => { });
  } else {
    window.api?.storeWrite?.(USER_ACCOUNT_PROFILE_STORAGE_KEY, '').catch(() => { });
  }
  emitUserAccountSessionChanged();
}

export function getRoleFromToken(token: string | null | undefined): string | null {
  if (!token) return null;
  const rawToken = token.trim().replace(/^bearer\s+/i, '');
  const parts = rawToken.split('.');
  if (parts.length < 2) return null;
  try {
    const payload = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const normalizedPayload = payload + '='.repeat((4 - payload.length % 4) % 4);
    const decoded = JSON.parse(atob(normalizedPayload)) as { role?: unknown };
    const role = typeof decoded.role === 'string' ? decoded.role.trim().toLowerCase().replace(/^role_/, '') : null;
    return role;
  } catch {
    return null;
  }
}

export function clearLocalAccount(): void {
  writeLocalToken(null);
  writeLocalProfile(null);
}
