

import type { LyricLine } from '../types';
import { parseKrc } from '../helpers';
import { logger } from '../../../../../utils/logger';

const LOG_TAG = '[MoeKoe]';
const WS_URL = 'ws://127.0.0.1:6520';
const RECEIVE_TIMEOUT_MS = 2000;

interface WsEnvelope {
  type: string;
  data?: {
    lyricsData?: string;
  };
}

function fetchLyricsViaWebSocket(): Promise<string | null> {
  return new Promise((resolve) => {
    let settled = false;
    const timeout = setTimeout(() => {
      if (!settled) {
        settled = true;
        ws.close();
        resolve(null);
      }
    }, RECEIVE_TIMEOUT_MS);

    const ws = new WebSocket(WS_URL);

    ws.onopen = () => {
      logger.info(`${LOG_TAG} WebSocket connected`);
    };

    ws.onmessage = (event) => {
      if (settled) return;
      try {
        const text = typeof event.data === 'string' ? event.data : '';
        if (!text) return;

        const envelope: WsEnvelope = JSON.parse(text);
        if (envelope.type !== 'lyrics') return;

        const lyricsData = envelope.data?.lyricsData;
        if (!lyricsData) return;

        settled = true;
        clearTimeout(timeout);
        ws.close();
        resolve(lyricsData);
      } catch {
        
      }
    };

    ws.onerror = () => {
      if (!settled) {
        settled = true;
        clearTimeout(timeout);
        resolve(null);
      }
    };

    ws.onclose = () => {
      if (!settled) {
        settled = true;
        clearTimeout(timeout);
        resolve(null);
      }
    };
  });
}

export async function fetchLyricsFromMoeKoe(_title: string, _artist: string): Promise<LyricLine[] | null> {
  logger.info(`${LOG_TAG} Fetching lyrics via WebSocket`);
  try {
    const krcContent = await fetchLyricsViaWebSocket();
    if (!krcContent) {
      logger.warn(`${LOG_TAG} No lyrics received (MoeKoe not running or unavailable)`);
      return null;
    }

    const lines = parseKrc(krcContent);
    if (lines.length === 0) {
      logger.warn(`${LOG_TAG} KRC 解析出 0 行`);
      return null;
    }

    logger.info(`${LOG_TAG} 获取成功, 行数=${lines.length}`);
    return lines;
  } catch (err) {
    logger.error(`${LOG_TAG} 未预期异常:`, err);
    return null;
  }
}
