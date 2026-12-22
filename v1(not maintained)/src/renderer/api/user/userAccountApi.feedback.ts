

/**
 * @file userAccountApi.feedback.ts
       
 */

import {
  buildUploadHeaders,
  parsePayload,
  request,
  USER_ACCOUNT_API_BASE,
} from './userAccountApi.client';
import type {
  FeedbackQqGroupConfig,
  SubmitUserIssueFeedbackPayload,
  UserAccountResult,
  UserFeedbackUploadOptions,
  UserIssueFeedbackListData,
} from './userAccountApi.types';

export function submitUserIssueFeedback(
  token: string,
  payload: SubmitUserIssueFeedbackPayload,
): Promise<UserAccountResult<unknown>> {
  return request('/v1/user/feedback/submit', {
    method: 'POST',
    auth: token,
    body: {
      feedbackType: payload.feedbackType,
      title: payload.title,
      content: payload.content,
      contact: payload.contact ?? '',
      feedbackLogUrl: payload.feedbackLogUrl ?? '',
      feedbackScreenshotUrl: payload.feedbackScreenshotUrl ?? '',
      clientVersion: payload.clientVersion ?? '',
      captchaTicket: payload.captchaTicket,
      captchaRandstr: payload.captchaRandstr,
      captchaSign: payload.captchaSign,
    },
  });
}

export function fetchMyIssueFeedbackList(
  token: string,
  params?: {
    status?: string;
    page?: number;
    pageSize?: number;
  },
): Promise<UserAccountResult<UserIssueFeedbackListData>> {
  const query = new URLSearchParams();
  if (params?.status) query.set('status', params.status);
  if (params?.page) query.set('page', String(params.page));
  if (params?.pageSize) query.set('pageSize', String(params.pageSize));
  const qs = query.toString();
  return request<UserIssueFeedbackListData>(`/v1/user/feedback/mine${qs ? `?${qs}` : ''}`, {
    method: 'GET',
    auth: token,
  });
}

export async function uploadUserFeedbackLog(
  file: File,
  token: string,
  options: UserFeedbackUploadOptions = {},
): Promise<string> {
  if (!token || token.trim().length === 0) {
    throw new Error('Not signed in');
  }
  if (!file.name.toLowerCase().endsWith('.log')) {
    throw new Error('Only .log files are supported');
  }
  return uploadUserFeedbackAsset('/v1/upload/feedback-log', file, token, options);
}

export async function uploadUserFeedbackScreenshot(
  file: File,
  token: string,
  options: UserFeedbackUploadOptions = {},
): Promise<string> {
  if (!token || token.trim().length === 0) {
    throw new Error('Not signed in');
  }
  if (!file.type || !file.type.startsWith('image/')) {
    throw new Error('仅支持上传图片截图');
  }
  return uploadUserFeedbackAsset('/v1/upload/feedback-screenshot', file, token, options);
}

async function uploadUserFeedbackAsset(
  path: '/v1/upload/feedback-log' | '/v1/upload/feedback-screenshot',
  file: File,
  token: string,
  options: UserFeedbackUploadOptions = {},
): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);
  const headers = await buildUploadHeaders(token);
  const payload = await new Promise<{ status: number; body: { code?: number; message?: string; data?: string } | null }>((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${USER_ACCOUNT_API_BASE}${path}`, true);
    Object.entries(headers).forEach(([key, value]) => {
      xhr.setRequestHeader(key, value);
    });
    xhr.upload.onprogress = (event) => {
      if (!options.onUploadProgress || !event.lengthComputable) {
        return;
      }
      const percent = Math.max(0, Math.min(100, Math.round((event.loaded / event.total) * 100)));
      options.onUploadProgress(percent);
    };
    xhr.onerror = () => {
      resolve({ status: xhr.status || 0, body: null });
    };
    xhr.onabort = () => {
      resolve({ status: xhr.status || 0, body: null });
    };
    xhr.onload = () => {
      const parsed = parsePayload<string>(typeof xhr.responseText === 'string' ? xhr.responseText : '');
      resolve({
        status: xhr.status,
        body: {
          code: parsed.code,
          message: parsed.message,
          data: typeof parsed.data === 'string' ? parsed.data : undefined,
        },
      });
    };
    xhr.send(formData);
  });
  if (payload.status < 200 || payload.status >= 300) {
    throw new Error(payload.body?.message || `上传失败：HTTP ${payload.status}`);
  }
  if (payload.body?.code !== 200 || typeof payload.body.data !== 'string' || payload.body.data.length === 0) {
    throw new Error(payload.body?.message || '上传失败');
  }
  if (options.onUploadProgress) {
    options.onUploadProgress(100);
  }
  return payload.body.data;
}

export async function fetchFeedbackQqGroupConfig(): Promise<FeedbackQqGroupConfig | null> {
  try {
    const response = await window.api.netFetch(
      `${USER_ACCOUNT_API_BASE}/v1/feedback/qq-group`,
      { method: 'GET', timeoutMs: 8000 },
    );
    if (!response?.ok) return null;
    const payload = JSON.parse(response.body) as { code?: number; data?: unknown };
    if (payload?.code !== 200 || !payload.data || typeof payload.data !== 'object') return null;
    const data = payload.data as Record<string, unknown>;
    return {
      qqInviteUrl: typeof data.qqInviteUrl === 'string' ? data.qqInviteUrl : '',
    };
  } catch {
    return null;
  }
}
