

/**
 * @file userAccountApi.wallpaper.ts
       
 */

import {
  buildUploadHeaders,
  parsePayload,
  request,
  USER_ACCOUNT_API_BASE,
} from './userAccountApi.client';
import type {
  UploadWallpaperOptions,
  UploadWallpaperPayload,
  UserAccountResult,
  WallpaperMarketItem,
  WallpaperMarketListData,
  WallpaperTagItem,
} from './userAccountApi.types';

export function normalizeWallpaperMarketListData(
  data: WallpaperMarketListData | WallpaperMarketItem[] | undefined,
): { items: WallpaperMarketItem[]; total: number | null } {
  if (Array.isArray(data)) {
    return { items: data, total: null };
  }
  if (data && Array.isArray(data.items)) {
    return {
      items: data.items,
      total: typeof data.total === 'number' && Number.isFinite(data.total) && data.total >= 0
        ? data.total
        : null,
    };
  }
  return { items: [], total: null };
}

export function listUserWallpapers(
  token: string,
  params: { keyword?: string; type?: 'image' | 'video'; sort?: 'newest' | 'rating' | 'apply'; page?: number; pageSize?: number } = {},
): Promise<UserAccountResult<WallpaperMarketListData | WallpaperMarketItem[]>> {
  const search = new URLSearchParams();
  if (params.keyword) search.set('keyword', params.keyword);
  if (params.type) search.set('type', params.type);
  if (params.sort) search.set('sort', params.sort);
  if (params.page) search.set('page', String(params.page));
  if (params.pageSize) search.set('pageSize', String(params.pageSize));
  const suffix = search.toString();
  return request<WallpaperMarketListData | WallpaperMarketItem[]>(`/v1/user/wallpapers/list${suffix ? `?${suffix}` : ''}`, {
    method: 'GET',
    auth: token,
  });
}

export function listMyUserWallpapers(
  token: string,
  params: { keyword?: string; type?: 'image' | 'video'; sort?: 'newest' | 'rating' | 'apply'; page?: number; pageSize?: number } = {},
): Promise<UserAccountResult<WallpaperMarketListData | WallpaperMarketItem[]>> {
  const search = new URLSearchParams();
  if (params.keyword) search.set('keyword', params.keyword);
  if (params.type) search.set('type', params.type);
  if (params.sort) search.set('sort', params.sort);
  if (params.page) search.set('page', String(params.page));
  if (params.pageSize) search.set('pageSize', String(params.pageSize));
  const suffix = search.toString();
  return request<WallpaperMarketListData | WallpaperMarketItem[]>(`/v1/user/wallpapers/mine${suffix ? `?${suffix}` : ''}`, {
    method: 'GET',
    auth: token,
  });
}

export function searchUserTags(
  token: string,
  keyword: string,
  limit: number = 15,
): Promise<UserAccountResult<WallpaperTagItem[]>> {
  const search = new URLSearchParams();
  if (keyword) search.set('keyword', keyword);
  search.set('limit', String(limit));
  return request<WallpaperTagItem[]>(`/v1/user/tags/search?${search.toString()}`, {
    method: 'GET',
    auth: token,
  });
}

export function getUserWallpaperDetail(token: string, id: number): Promise<UserAccountResult<WallpaperMarketItem>> {
  return request<WallpaperMarketItem>(`/v1/user/wallpapers/detail?id=${encodeURIComponent(String(id))}`, {
    method: 'GET',
    auth: token,
  });
}

export async function uploadUserWallpaper(
  token: string,
  payload: UploadWallpaperPayload,
  options: UploadWallpaperOptions = {},
): Promise<UserAccountResult<{ id: number }>> {
  const formData = new FormData();
  formData.append('title', payload.title);
  if (payload.description) formData.append('description', payload.description);
  if (payload.tags) formData.append('tags', payload.tags);
  formData.append('type', payload.type ?? 'image');
  formData.append('copyrightDeclared', payload.copyrightDeclared ? 'true' : 'false');
  if (payload.copyrightInfo) formData.append('copyrightInfo', payload.copyrightInfo);
  if (typeof payload.width === 'number' && Number.isFinite(payload.width)) formData.append('width', String(Math.round(payload.width)));
  if (typeof payload.height === 'number' && Number.isFinite(payload.height)) formData.append('height', String(Math.round(payload.height)));
  if (typeof payload.durationMs === 'number' && Number.isFinite(payload.durationMs) && payload.durationMs > 0) {
    formData.append('durationMs', String(Math.round(payload.durationMs)));
  }
  if (typeof payload.frameRate === 'number' && Number.isFinite(payload.frameRate) && payload.frameRate > 0) {
    formData.append('frameRate', String(payload.frameRate));
  }
  formData.append('original', payload.original);
  formData.append('thumb320', payload.thumb320);
  formData.append('thumb720', payload.thumb720);
  formData.append('thumb1280', payload.thumb1280);

  const headers = await buildUploadHeaders(token);
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${USER_ACCOUNT_API_BASE}/v1/user/wallpapers/upload`, true);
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
      resolve({ ok: false, code: -1, message: 'Network request failed' });
    };
    xhr.onabort = () => {
      resolve({ ok: false, code: -1, message: 'Network request failed' });
    };
    xhr.onload = () => {
      const bodyText = typeof xhr.responseText === 'string' ? xhr.responseText : '';
      const parsed = parsePayload<{ id: number }>(bodyText);
      if ((xhr.status < 200 || xhr.status >= 300) && parsed.code === 0) {
        resolve({ ok: false, code: xhr.status, message: `HTTP ${xhr.status}` });
        return;
      }
      resolve(parsed);
    };

    xhr.send(formData);
  });
}

export function updateUserWallpaperMetadata(
  token: string,
  payload: { id: number; title: string; description?: string; type?: 'image' | 'video'; tags?: string; copyrightInfo?: string },
): Promise<UserAccountResult<unknown>> {
  return request('/v1/user/wallpapers/metadata', {
    method: 'PUT',
    auth: token,
    body: {
      id: payload.id,
      title: payload.title,
      description: payload.description ?? '',
      type: payload.type ?? 'image',
      tags: payload.tags ?? '',
      copyrightInfo: payload.copyrightInfo ?? '',
    },
  });
}

export function deleteUserWallpaper(token: string, id: number): Promise<UserAccountResult<unknown>> {
  return request(`/v1/user/wallpapers/delete?id=${encodeURIComponent(String(id))}`, {
    method: 'DELETE',
    auth: token,
  });
}

export function applyUserWallpaper(token: string, id: number): Promise<UserAccountResult<unknown>> {
  return request('/v1/user/wallpapers/apply', {
    method: 'POST',
    auth: token,
    body: { id },
  });
}

export function rateUserWallpaper(token: string, id: number, score: number): Promise<UserAccountResult<unknown>> {
  return request('/v1/user/wallpapers/rate', {
    method: 'POST',
    auth: token,
    body: { id, score },
  });
}

export function reportUserWallpaper(
  token: string,
  payload: { id: number; reasonType: string; reasonDetail?: string },
): Promise<UserAccountResult<unknown>> {
  return request('/v1/user/wallpapers/report', {
    method: 'POST',
    auth: token,
    body: {
      id: payload.id,
      reasonType: payload.reasonType,
      reasonDetail: payload.reasonDetail ?? '',
    },
  });
}
