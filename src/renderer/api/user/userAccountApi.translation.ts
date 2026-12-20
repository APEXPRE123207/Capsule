

import { request } from './userAccountApi.client';
import type { UserAccountResult } from './userAccountApi.types';

export interface ImageTranslationHistoryItem {
  id: number;
  taskId: string;
  username: string;
  mode: string;
  status: string;
  sourceLanguage: string;
  targetLanguage: string;
  sourceUrl: string;
  resultUrl: string | null;
  ocrResult: string | null;
  translationResult: string | null;
  providerTaskId: string | null;
  providerRequestId: string | null;
  errorCode: string | null;
  errorMessage: string | null;
  retryCount: number;
  createdAt: string;
  updatedAt: string;
  finishedAt: string | null;
}

export interface ImageTranslationHistoryPage {
  items: ImageTranslationHistoryItem[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface OcrHistoryItem {
  id: number;
  username: string;
  sourceUrl: string;
  recognizedText: string;
  providerRequestId: string | null;
  createdAt: string;
}

export interface OcrHistoryPage {
  items: OcrHistoryItem[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export function deleteImageTranslationHistory(
  token: string,
  taskId: string,
): Promise<UserAccountResult<void>> {
  return request<void>(`/v1/toolbox/image-translations/${encodeURIComponent(taskId)}`, {
    method: 'DELETE',
    auth: token,
  });
}

export function fetchImageTranslationHistory(
  token: string,
  page = 1,
  pageSize = 5,
): Promise<UserAccountResult<ImageTranslationHistoryPage>> {
  const normalizedPage = Math.max(1, Math.floor(Number(page) || 1));
  const normalizedPageSize = Math.max(1, Math.min(Math.floor(Number(pageSize) || 5), 100));
  return request<ImageTranslationHistoryPage>(
    `/v1/toolbox/image-translations/history?page=${normalizedPage}&pageSize=${normalizedPageSize}`,
    {
      method: 'GET',
      auth: token,
    },
  );
}

export function fetchOcrHistory(
  token: string,
  page = 1,
  pageSize = 5,
): Promise<UserAccountResult<OcrHistoryPage>> {
  const normalizedPage = Math.max(1, Math.floor(Number(page) || 1));
  const normalizedPageSize = Math.max(1, Math.min(Math.floor(Number(pageSize) || 5), 100));
  return request<OcrHistoryPage>(
    `/v1/toolbox/ocr/history?page=${normalizedPage}&pageSize=${normalizedPageSize}`,
    {
      method: 'GET',
      auth: token,
    },
  );
}

export function deleteOcrHistory(token: string, id: number): Promise<UserAccountResult<void>> {
  return request<void>(`/v1/toolbox/ocr/history/${encodeURIComponent(String(id))}`, {
    method: 'DELETE',
    auth: token,
  });
}
