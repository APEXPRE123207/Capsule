

import { logger } from '../../../../../utils/logger';
import { decryptKRC } from '../decrypt/krc';
import { parseSyncedLines } from '../parsers';
import type { KaraokeLine } from '../types';

const LOG_TAG = '[KaraokeMoeKoe]';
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
      logger.info(`${LOG_TAG} WebSocket 已连接`);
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

export async function fetchKaraokeFromMoeKoe(_title: string, _artist: string): Promise<KaraokeLine[] | null> {
  logger.info(`${LOG_TAG} 尝试通过 WebSocket 获取逐字歌词`);
  try {
    const krcContent = await fetchLyricsViaWebSocket();
    if (!krcContent) {
      logger.warn(`${LOG_TAG} 未收到歌词数据（MoeKoe 未运行或无歌词）`);
      return null;
    }

    const plaintext = await decryptKRC(krcContent);
    
    const lines = parseSyncedLines(plaintext, 'auto', 'relative');
    
    if (!lines.some((line) => line.syllables.length > 0)) {
      logger.warn(`${LOG_TAG} 解密成功但解析出 0 行逐字`);
      return null;
    }

    logger.info(`${LOG_TAG} 获取成功, 行数=${lines.length}`);
    return lines;
  } catch (err) {
    logger.error(`${LOG_TAG} 未预期异常:`, err);
    return null;
  }
}
