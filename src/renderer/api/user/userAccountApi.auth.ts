

/**
 * @file userAccountApi.auth.ts
       
 */

import { request } from './userAccountApi.client';
import type {
  UserAccountLoginData,
  UserAccountResult,
  UserCaptchaChallenge,
  UserCaptchaConfig,
  UserCaptchaPayload,
  UserEmailCodeScene,
} from './userAccountApi.types';

export function loginUserByAccount(
  username: string,
  password: string,
  emailCode?: string,
): Promise<UserAccountResult<UserAccountLoginData>> {
  return request<UserAccountLoginData>('/auth/user/login/account', {
    method: 'POST',
    body: {
      username,
      password,
      emailCode: emailCode?.trim() ? emailCode.trim() : undefined,
    },
  });
}

export function loginUserByEmail(email: string, password: string): Promise<UserAccountResult<UserAccountLoginData>> {
  return request<UserAccountLoginData>('/auth/user/login/email', {
    method: 'POST',
    body: { email, password, emailCode: '' },
  });
}

export function loginUserByEmailWithCode(
  email: string,
  password: string,
  emailCode: string,
): Promise<UserAccountResult<UserAccountLoginData>> {
  return request<UserAccountLoginData>('/auth/user/login/email', {
    method: 'POST',
    body: { email, password, emailCode },
  });
}

export function loginUser(account: string, password: string): Promise<UserAccountResult<UserAccountLoginData>> {
  return account.includes('@')
    ? loginUserByEmailWithCode(account, password, '')
    : loginUserByAccount(account, password);
}

export function refreshUserToken(token: string): Promise<UserAccountResult<UserAccountLoginData>> {
  return request<UserAccountLoginData>('/auth/user/token/refresh', {
    method: 'POST',
    auth: token,
  });
}

export function registerUser(username: string, email: string, password: string): Promise<UserAccountResult<UserAccountLoginData>> {
  return request<UserAccountLoginData>('/auth/user/register', {
    method: 'POST',
    body: { username, email, password, emailCode: '' },
  });
}

export function registerUserWithCode(
  username: string,
  email: string,
  password: string,
  emailCode: string,
): Promise<UserAccountResult<UserAccountLoginData>> {
  return request<UserAccountLoginData>('/auth/user/register', {
    method: 'POST',
    body: { username, email, password, emailCode },
  });
}

export function fetchUserCaptchaConfig(): Promise<UserAccountResult<UserCaptchaConfig>> {
  return request<UserCaptchaConfig>('/auth/user/email-code/captcha-config', {
    method: 'GET',
  });
}

export function createUserCaptchaChallenge(account: string): Promise<UserAccountResult<UserCaptchaChallenge>> {
  return request<UserCaptchaChallenge>('/auth/user/email-code/captcha-challenge', {
    method: 'POST',
    body: { account },
  });
}

export function sendUserEmailCode(
  email: string,
  scene: UserEmailCodeScene,
  captcha: UserCaptchaPayload,
): Promise<UserAccountResult<{ retryAfterSeconds?: number }>> {
  return request<{ retryAfterSeconds?: number }>('/auth/user/email-code/send', {
    method: 'POST',
    body: {
      email,
      scene,
      captchaTicket: captcha.ticket,
      captchaRandstr: captcha.randstr,
      captchaSign: captcha.sign,
    },
  });
}

export function resetUserPassword(
  email: string,
  emailCode: string,
  password: string,
): Promise<UserAccountResult<unknown>> {
  return request('/auth/user/password/reset', {
    method: 'POST',
    body: {
      email,
      emailCode,
      password,
    },
  });
}

export function verifyUserEmailCode(
  email: string,
  scene: UserEmailCodeScene,
  code: string,
  captcha: { ticket: string; randstr: string; sign: string },
  consume = true,
): Promise<UserAccountResult<unknown>> {
  return request('/auth/user/email-code/verify', {
    method: 'POST',
    body: {
      email,
      scene,
      code,
      consume,
      captchaTicket: captcha.ticket,
      captchaRandstr: captcha.randstr,
      captchaSign: captcha.sign,
    },
  });
}
