

/**
 * @file userAccountApi.oauth.ts
       
 */

import { githubRequest, request } from './userAccountApi.client';
import type { UserAccountLoginData, UserAccountResult } from './userAccountApi.types';

export interface OAuthBindingItem {
  id: number;
  provider: string;
  providerUserId: string;
  providerUsername: string | null;
  providerEmail: string | null;
  createdAt: string | null;
}

export type OAuthCallbackStatus = 'LOGIN' | 'SET_PASSWORD' | 'BIND_OAUTH' | 'ERROR';

export interface OAuthCallbackData {
  status: OAuthCallbackStatus;
  message: string;
  token?: string;
  tempToken?: string;
  username?: string;
  email?: string;
  role?: string;
}

export function getGitHubAuthorizeUrl(): Promise<UserAccountResult<{ authorizeUrl: string }>> {
  return githubRequest<{ authorizeUrl: string }>('/auth/oauth/github/authorize', {
    method: 'GET',
  });
}

export function getMicrosoftAuthorizeUrl(): Promise<UserAccountResult<{ authorizeUrl: string }>> {
  return githubRequest<{ authorizeUrl: string }>('/auth/oauth/microsoft/authorize', {
    method: 'GET',
  });
}

export function getWechatAuthorizeUrl(): Promise<UserAccountResult<{ authorizeUrl: string }>> {
  return githubRequest<{ authorizeUrl: string }>('/auth/oauth/wechat/authorize', {
    method: 'GET',
  });
}

export function getGiteeAuthorizeUrl(): Promise<UserAccountResult<{ authorizeUrl: string }>> {
  return githubRequest<{ authorizeUrl: string }>('/auth/oauth/gitee/authorize', {
    method: 'GET',
  });
}

export function getKookAuthorizeUrl(): Promise<UserAccountResult<{ authorizeUrl: string }>> {
  return githubRequest<{ authorizeUrl: string }>('/auth/oauth/kook/authorize', {
    method: 'GET',
  });
}

export function wechatBindEmail(
  tempToken: string,
  email: string,
  emailCode: string,
): Promise<UserAccountResult<OAuthCallbackData>> {
  return githubRequest<OAuthCallbackData>('/auth/oauth/wechat/bind-email', {
    method: 'POST',
    body: { tempToken, email, emailCode },
    timeoutMs: 15000,
  });
}

export function oauthBindEmail(
  tempToken: string,
  email: string,
  emailCode: string,
): Promise<UserAccountResult<OAuthCallbackData>> {
  return githubRequest<OAuthCallbackData>('/auth/oauth/bind-email', {
    method: 'POST',
    body: { tempToken, email, emailCode },
    timeoutMs: 15000,
  });
}

export function handleGitHubCallback(code: string): Promise<UserAccountResult<OAuthCallbackData>> {
  return githubRequest<OAuthCallbackData>(`/auth/oauth/github/callback?code=${encodeURIComponent(code)}`, {
    method: 'GET',
    timeoutMs: 15000,
  });
}

export function pollOAuthResult(sessionId: string): Promise<UserAccountResult<{ ready: boolean }>> {
  return githubRequest<{ ready: boolean }>(`/auth/oauth/poll?sessionId=${encodeURIComponent(sessionId)}`, {
    method: 'GET',
    timeoutMs: 5000,
  });
}

export function consumeOAuthResult(sessionId: string): Promise<UserAccountResult<OAuthCallbackData>> {
  return githubRequest<OAuthCallbackData>(`/auth/oauth/consume?sessionId=${encodeURIComponent(sessionId)}`, {
    method: 'GET',
    timeoutMs: 5000,
  });
}

export function oauthSetPassword(
  tempToken: string,
  username: string,
  password: string,
  email?: string,
): Promise<UserAccountResult<UserAccountLoginData>> {
  return githubRequest<UserAccountLoginData>('/auth/oauth/set-password', {
    method: 'POST',
    body: { tempToken, username, password, email: email || undefined },
    timeoutMs: 15000,
  });
}

export function oauthBindAccount(
  tempToken: string,
  password: string,
): Promise<UserAccountResult<UserAccountLoginData>> {
  return githubRequest<UserAccountLoginData>('/auth/oauth/bind', {
    method: 'POST',
    body: { tempToken, password },
    timeoutMs: 15000,
  });
}

export function fetchOAuthBindings(token: string): Promise<UserAccountResult<OAuthBindingItem[]>> {
  return request<OAuthBindingItem[]>('/v1/user/oauth-bindings', {
    method: 'GET',
    auth: token,
  });
}

export function unbindOAuth(token: string, bindingId: number): Promise<UserAccountResult<unknown>> {
  return request(`/v1/user/oauth-bindings/${bindingId}`, {
    method: 'DELETE',
    auth: token,
  });
}

export interface OAuthProviderItem {
  provider: string;
  displayName: string;
}

export function fetchOAuthProviders(): Promise<UserAccountResult<OAuthProviderItem[]>> {
  return request<OAuthProviderItem[]>('/auth/oauth/providers');
}
