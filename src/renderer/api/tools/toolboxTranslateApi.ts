



import type { TranslateResponse } from './types/TranslateResponse';
import type { TranslateApiResult } from './types/TranslateApiResult';

export type { TranslateResponse, TranslateApiResult };

const GOOGLE_TRANSLATE_ENDPOINT = 'https://translate.googleapis.com/translate_a/single';

function mapGoogleLang(lang: string): string {
  const normalized = (lang || '').trim().toLowerCase();
  if (!normalized || normalized === 'auto') return 'auto';
  if (normalized === 'zh') return 'zh-CN';
  return normalized;
}

export async function fetchTranslate(
  _token: string,
  text: string,
  source: string,
  target: string,
): Promise<TranslateApiResult> {
  try {
    const sl = mapGoogleLang(source);
    const tl = mapGoogleLang(target === 'auto' ? 'en' : target);
    const url = `${GOOGLE_TRANSLATE_ENDPOINT}?client=gtx&sl=${encodeURIComponent(sl)}&tl=${encodeURIComponent(tl)}&dt=t&q=${encodeURIComponent(text)}`;
    const response = await window.api.netFetch(url, {
      method: 'GET',
      timeoutMs: 15000,
    });
    if (!response?.ok) {
      return { success: false, message: `HTTP ${response?.status ?? 'unknown'}` };
    }

    const payload = JSON.parse(response.body) as unknown;
    if (!Array.isArray(payload) || !Array.isArray(payload[0])) {
      return { success: false, message: 'Unexpected translation response' };
    }

    const targetText = (payload[0] as unknown[])
      .map((chunk) => (Array.isArray(chunk) && typeof chunk[0] === 'string' ? chunk[0] : ''))
      .join('');
    const detectedSource = typeof payload[2] === 'string' ? payload[2] : sl;

    if (!targetText && text.trim()) {
      return { success: false, message: 'Translation returned empty text' };
    }

    return {
      success: true,
      data: {
        targetText,
        source: detectedSource,
        target: tl,
        requestId: `gt-${Date.now()}`,
      },
    };
  } catch {
    return { success: false, message: 'Network request failed' };
  }
}
