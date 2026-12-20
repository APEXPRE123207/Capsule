



import { loadNetworkConfig } from '../../../../store/utils/storage';
import { logger } from '../../../../utils/logger';

const MAX_LYRICS_TIMEOUT_MS = 4000;

function getLyricsTimeoutMs(): number {
  const { timeoutMs } = loadNetworkConfig();
  return Math.min(timeoutMs > 0 ? timeoutMs : MAX_LYRICS_TIMEOUT_MS, MAX_LYRICS_TIMEOUT_MS);
}

export async function requestJsonWithLog<T>(url: string, options?: {
  method?: string;
  headers?: Record<string, string>;
  body?: string;
}): Promise<T | null> {
  const timeoutMs = getLyricsTimeoutMs();
  const method = options?.method || 'GET';
  const headers = options?.headers || {};
  const body = options?.body ?? '';

  logger.info('[LrcApi] request', { method, url, headers, body, timeoutMs });
  const resp = await window.api.netFetch(url, { method, headers, body, timeoutMs });
  logger.info('[LrcApi] response', { method, url, status: resp.status, ok: resp.ok, bodyLen: resp.body?.length });
  if (!resp.ok) return null;

  try {
    return JSON.parse(resp.body) as T;
  } catch (error) {
    logger.error('[LrcApi] JSON parse failed:', {
      method,
      url,
      error: String(error),
      bodyPreview: resp.body?.slice(0, 200),
    });
    return null;
  }
}

export async function requestTextWithLog(url: string, options?: {
  method?: string;
  headers?: Record<string, string>;
  body?: string;
}): Promise<string | null> {
  const timeoutMs = getLyricsTimeoutMs();
  const method = options?.method || 'GET';
  const headers = options?.headers || {};
  const body = options?.body ?? '';

  logger.info('[LrcApi] request', { method, url, headers, body, timeoutMs });
  const resp = await window.api.netFetch(url, { method, headers, body, timeoutMs });
  logger.info('[LrcApi] response', { method, url, status: resp.status, ok: resp.ok, bodyLen: resp.body?.length });
  if (!resp.ok) return null;

  return resp.body ?? null;
}
