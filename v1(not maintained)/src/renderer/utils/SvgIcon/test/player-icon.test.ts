



import { describe, expect, it } from 'vitest';
import { PlayerIcon } from '../player-icon';
import { PLAYER_ICON_MAP } from '../../../components/components/DynamicIslandGuidePages/smtc-test/utils/smtcUtils';

describe('PlayerIcon', () => {
  it('should contain expected keys', () => {
    expect(PlayerIcon).toHaveProperty('SODAMUSIC');
    expect(PlayerIcon).toHaveProperty('QQMUSIC');
    expect(PlayerIcon).toHaveProperty('NETEASE');
    expect(PlayerIcon).toHaveProperty('KUGOU');
    expect(PlayerIcon).toHaveProperty('APPLE_MUSIC');
    expect(PlayerIcon).toHaveProperty('SPOTIFY');
    expect(PlayerIcon).toHaveProperty('YOUTUBE_MUSIC');
  });

  it('all values should be strings starting with ../svg/player/ and ending with .svg', () => {
    Object.entries(PlayerIcon).forEach(([, value]) => {
      expect(typeof value).toBe('string');
      expect(value).toMatch(/^\.\.\/svg\/player\/.+\.svg$/);
    });
  });

  it('should contain exactly 7 keys', () => {
    expect(Object.keys(PlayerIcon)).toHaveLength(7);
  });

  it('PLAYER_ICON_MAP should only reference valid PlayerIcon keys', () => {
    const playerIconKeys = new Set(Object.keys(PlayerIcon));
    Object.values(PLAYER_ICON_MAP).forEach((iconKey) => {
      expect(playerIconKeys.has(iconKey)).toBe(true);
    });
  });
});
