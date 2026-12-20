



import type { TranslateResponse } from './types/TranslateResponse';
import type { TranslateApiResult } from './types/TranslateApiResult';

export type { TranslateResponse, TranslateApiResult };

const IS_DEV_RENDERER = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

const TOOLBOX_API_BASE = IS_DEV_RENDERER
  ? 'https://test.server.pyisland.com/api'
  : 'https://server.pyisland.com/api';

export async function fetchTranslate(
  token: string,
  text: string,
  source: string,
  target: string,
): Promise<TranslateApiResult> {
  try {
    const response = await window.api.netFetch(`${TOOLBOX_API_BASE}/v1/toolbox/translate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ text, source, target }),
      timeoutMs: 15000,
    });
    if (!response?.ok) {
      return { success: false, message: `HTTP ${response?.status ?? 'unknown'}` };
    }

    const payload = JSON.parse(response.body) as {
      code?: number;
      message?: string;
      data?: TranslateResponse;
    };

    if (payload?.code === 200 && payload.data) {
      return { success: true, data: payload.data };
    }
    return { success: false, message: payload?.message ?? 'Translation failed' };
  } catch (err) {
    return { success: false, message: 'Network request failed' };
  }
}
