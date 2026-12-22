

/**
 * @file userAccountApi.profile.ts
       
 */

import {
  DEFAULT_TOTP_DIGITS,
  DEFAULT_TOTP_PERIOD_SECONDS,
  generateTotpFromBase32Seed,
} from '../../utils/security';
import {
  buildUploadHeaders,
  request,
  USER_ACCOUNT_API_BASE,
} from './userAccountApi.client';
import type {
  UpdateUserPasswordPayload,
  UpdateUserProfilePayload,
  UserAccountProfile,
  UserAccountResult,
  UserCaptchaPayload,
} from './userAccountApi.types';

interface UserPasswordTotpSeedData {
  seed: string;
  algorithm?: string;
  digits?: number;
  periodSeconds?: number;
}

export function fetchUserProfile(token: string): Promise<UserAccountResult<UserAccountProfile>> {
  return request<UserAccountProfile>('/v1/user/profile', {
    method: 'GET',
    auth: token,
  });
}

export function updateUserProfile(token: string, payload: UpdateUserProfilePayload): Promise<UserAccountResult<unknown>> {
  const body: Record<string, unknown> = {};
  if (payload.avatar !== undefined) body.avatar = payload.avatar;
  if (payload.gender) body.gender = payload.gender;
  if (payload.genderCustom !== undefined) body.genderCustom = payload.genderCustom;
  if (payload.birthday !== undefined) body.birthday = payload.birthday;
  return request('/v1/user/profile', {
    method: 'PUT',
    auth: token,
    body,
  });
}

export async function updateUserPassword(token: string, payload: UpdateUserPasswordPayload): Promise<UserAccountResult<unknown>> {
  try {
    const seedResult = await request<UserPasswordTotpSeedData>('/v1/user/profile/password/totp-seed', {
      method: 'GET',
      auth: token,
    });
    if (!seedResult.ok || !seedResult.data?.seed) {
      return {
        ok: false,
        code: seedResult.code || 500,
        message: seedResult.message || 'Failed to retrieve TOTP seed',
      };
    }
    const totpCode = await generateTotpFromBase32Seed(
      seedResult.data.seed,
      Math.floor(Date.now() / 1000),
      DEFAULT_TOTP_PERIOD_SECONDS,
      DEFAULT_TOTP_DIGITS,
    );
    return request('/v1/user/profile/password', {
      method: 'POST',
      auth: token,
      body: {
        password: payload.password,
        emailCode: payload.emailCode,
        totpCode,
      },
    });
  } catch {
    return {
      ok: false,
      code: 500,
      message: 'Failed to generate TOTP',
    };
  }
}

export function logoutUser(token: string): Promise<UserAccountResult<unknown>> {
  return request('/v1/user/logout', {
    method: 'POST',
    auth: token,
    body: {},
  });
}

export function unregisterUser(token: string, password: string, emailCode: string): Promise<UserAccountResult<unknown>> {
  return request('/v1/user/account', {
    method: 'DELETE',
    auth: token,
    body: { password, emailCode },
  });
}

export function fetchUpdateSourceUrl(token: string, source: string): Promise<UserAccountResult<{ url: string }>> {
  return request<{ url: string }>(`/v1/user/update-source?source=${encodeURIComponent(source)}`, {
    method: 'GET',
    auth: token,
  });
}

export async function uploadUserAvatar(file: File, token: string, captcha: UserCaptchaPayload): Promise<string> {
  if (!token || token.trim().length === 0) {
    throw new Error('Not signed in');
  }
  const formData = new FormData();
  formData.append('file', file);
  formData.append('captchaTicket', captcha.ticket);
  formData.append('captchaRandstr', captcha.randstr);
  formData.append('captchaSign', captcha.sign);
  const headers = await buildUploadHeaders(token);
  const resp = await fetch(`${USER_ACCOUNT_API_BASE}/v1/upload/user-avatar`, {
    method: 'POST',
    headers,
    body: formData,
  });
  let payload: { code?: number; message?: string; data?: string } | null = null;
  try {
    payload = await resp.json() as { code?: number; message?: string; data?: string };
  } catch {
    payload = null;
  }
  if (!resp.ok) {
    throw new Error(payload?.message || `上传失败：HTTP ${resp.status}`);
  }
  if (payload?.code !== 200 || typeof payload.data !== 'string' || payload.data.length === 0) {
    throw new Error(payload?.message || '上传失败');
  }
  return payload.data;
}
