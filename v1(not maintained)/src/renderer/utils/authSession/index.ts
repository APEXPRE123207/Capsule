

import { fetchUserProfile } from '../../api/user/userAccountApi';
import {
  USER_ACCOUNT_LOGOUT_MARKER_KEY,
  USER_ACCOUNT_PROFILE_STORAGE_KEY,
  USER_ACCOUNT_TOKEN_STORAGE_KEY,
  type UserAccountProfile,
  readLocalToken,
  readLocalSessionRevision,
  writeLocalProfile,
  writeLocalToken,
} from '../userAccount';

export async function bootstrapAuthSession(): Promise<string | null> {
  const sessionRevision = readLocalSessionRevision();
  const logoutMarker = await window.api?.storeRead?.(USER_ACCOUNT_LOGOUT_MARKER_KEY).catch(() => null);
  if (readLocalSessionRevision() !== sessionRevision) return readLocalToken();
  if (logoutMarker === true) {
    return null;
  }

  let token = readLocalToken();

  if (!token) {
    const persistedToken = await window.api?.storeRead?.(USER_ACCOUNT_TOKEN_STORAGE_KEY).catch(() => null);
    if (typeof persistedToken === 'string' && persistedToken.length > 0) {
      const latestLogoutMarker = await window.api?.storeRead?.(USER_ACCOUNT_LOGOUT_MARKER_KEY).catch(() => null);
      if (readLocalSessionRevision() !== sessionRevision || readLocalToken() !== token) return readLocalToken();
      if (latestLogoutMarker === true) return null;
      token = persistedToken;
      
      writeLocalToken(persistedToken, false);
      if (readLocalToken() !== token) return readLocalToken();
    }
  }

  let localProfileRaw: string | null = null;
  try {
    localProfileRaw = localStorage.getItem(USER_ACCOUNT_PROFILE_STORAGE_KEY);
  } catch {
    localProfileRaw = null;
  }
  if (!localProfileRaw) {
    const persistedProfile = await window.api?.storeRead?.(USER_ACCOUNT_PROFILE_STORAGE_KEY).catch(() => null);
    if (readLocalSessionRevision() !== sessionRevision || readLocalToken() !== token) return readLocalToken();
    if (persistedProfile && typeof persistedProfile === 'object') {
      writeLocalProfile(persistedProfile as UserAccountProfile);
    }
  }

  return token;
}

export async function refreshAuthSession(token: string | null): Promise<void> {
  if (!token || readLocalToken() !== token) return;
  try {
    const profileResult = await fetchUserProfile(token);
    
    if (readLocalToken() !== token) return;
    if (profileResult.ok && profileResult.data) {
      writeLocalProfile(profileResult.data);
      return;
    }
    if (profileResult.code === 401 || profileResult.code === 4011) {
      writeLocalToken(null);
      writeLocalProfile(null);
    }
  } catch (error) {
    console.warn('[Auth] Background profile refresh failed:', error);
  }
}

export function updateSessionToken(token: string | null): void {
  writeLocalToken(token);
  // eslint-disable-next-line @typescript-eslint/no-floating-promises
  void refreshAuthSession(token);
}
