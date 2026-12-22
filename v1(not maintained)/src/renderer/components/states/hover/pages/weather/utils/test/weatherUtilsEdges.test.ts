



import { createInstance } from 'i18next';
import { describe, expect, it } from 'vitest';
import { formatPrecipitationText, formatWindText, getWeekLabel, getWeatherIconPath, getWeatherSmallIconPath } from '../weatherUtils';

const i18n = createInstance();
await i18n.init({ lng: 'zh-CN', resources: {}, fallbackLng: false });

describe('天气工具公开参数边界', () => {
  it('明天和后天分别使用对应标签', () => {
    expect(getWeekLabel(0, i18n.t)).toBe('明天');
    expect(getWeekLabel(1, i18n.t)).toBe('后天');
  });
  it('无降水数据使用缺省文本且零概率合法', () => {
    expect(formatPrecipitationText(-1, i18n.t)).toBe(' N/A');
    expect(formatPrecipitationText(0, i18n.t)).toBe('0%');
  });
  it('图标路径保留昼夜后缀及大小尺寸', () => {
    expect(getWeatherIconPath(100, true)).toBe('../icon/100d_big.png');
    expect(getWeatherIconPath(100, false)).toBe('../icon/100n_big.png');
    expect(getWeatherSmallIconPath(100, true)).toBe('../icon/100d.png');
    expect(getWeatherSmallIconPath(100, false)).toBe('../icon/100n.png');
  });
  it('无风速数据使用缺省文本且零风速合法', () => {
    expect(formatWindText(-1, i18n.t)).toBe(' N/A');
    expect(formatWindText(0, i18n.t)).toBe('0m/s');
  });
});
