

import { getColor } from 'colorthief';
import type { PlayerIconKey } from '../../../../../utils/SvgIcon';

export async function extractDominantColor(coverImage: string): Promise<[number, number, number]> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.src = coverImage;
    img.onload = async () => {
      try {
        const color = await getColor(img, { colorSpace: 'rgb' });
        if (color) {
          const { r, g, b } = color.rgb();
          resolve([r, g, b]);
          return;
        }
      } catch { /* fallback */ }
      resolve([0, 0, 0]);
    };
    img.onerror = () => resolve([0, 0, 0]);
  });
}

export function extractPlayerName(sourceAppId: string): string {
  if (!sourceAppId) return '';
  const name = sourceAppId.replace(/^.*[/\\]/, '').replace(/\.exe$/i, '');
  return name || sourceAppId;
}

export const PLAYER_ICON_MAP: Record<string, PlayerIconKey> = {
  Spotify: 'SPOTIFY',
  cloudmusic: 'NETEASE',
  QQMusic: 'QQMUSIC',
  KuGoo: 'KUGOU',
  汽水音乐: 'SODAMUSIC',
  iTunes: 'APPLE_MUSIC',
  'com.github.th-ch.youtube-music': 'YOUTUBE_MUSIC',
  'Chrome._crx_cinhimbnkkghhklpknlkffjgod': 'YOUTUBE_MUSIC',
};

export function getPlayerIcon(sourceAppId: string): PlayerIconKey | undefined {
  if (!sourceAppId) return undefined;
  const name = sourceAppId.replace(/^.*[/\\]/, '').replace(/\.exe$/i, '');
  return PLAYER_ICON_MAP[name];
}
