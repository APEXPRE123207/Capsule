



import { expect, it } from 'vitest';
import { getDefaultNavLabel } from '../getNavLabel';
import { normalizeMaxExpandNavLayoutConfig } from '../../components/setting/utils/settingsConfig';
import type { NavDotId } from '../../config/shellConstants';

it('损坏缓存经白名单规范化后只产生具有默认中文标签的导航', () => {
  const layout = normalizeMaxExpandNavLayoutConfig([
    null, false, { id: 'unknown-navigation', visible: true },
    { id: 'memo', visible: true }, { id: 'todo', visible: false },
  ]);
  expect(layout[0]).toEqual({ id: 'memo', visible: true });
  expect(layout.some((item) => String(item.id) === 'unknown-navigation')).toBe(false);
  expect(getDefaultNavLabel('expanded')).toBe('返回');
  expect(getDefaultNavLabel('settings')).toBe('设置');
  expect(getDefaultNavLabel('memo')).toBe('备忘录');
  layout.forEach(({ id }) => {
    // 与真实 Shell 相同：转换发生在内部白名单规范化之后。
    const navId = id as NavDotId;
    expect(getDefaultNavLabel(navId)).toBeTypeOf('string');
    expect(getDefaultNavLabel(navId)).not.toBe(id);
  });
});
