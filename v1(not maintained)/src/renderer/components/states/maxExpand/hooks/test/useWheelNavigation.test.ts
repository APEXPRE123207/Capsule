



import { expect, it, vi } from 'vitest';
import { shouldIgnoreWheelEvent, useWheelNavigation } from '../useWheelNavigation';
import type { MaxExpandTab } from '../../../../../store/types';
import type { NavDotId } from '../../config/shellConstants';

it('兼容 Hook 不重复注册 Shell 已内联的导航逻辑，也不修改公开引用', () => {
  const contentRef = { current: null };
  const activeTabRef = { current: 'todo' as MaxExpandTab };
  const filteredNavDotsRef = { current: [{ id: 'todo' as NavDotId, label: '待办' }] };
  const navigate = vi.fn<(id: NavDotId) => void>();
  expect(useWheelNavigation(contentRef, activeTabRef, filteredNavDotsRef, navigate, [])).toBeUndefined();
  expect(contentRef.current).toBeNull();
  expect(activeTabRef.current).toBe('todo');
  expect(filteredNavDotsRef.current).toEqual([{ id: 'todo', label: '待办' }]);
  expect(navigate).not.toHaveBeenCalled();
});

it('滚轮目标通过原生 closest 区分可编辑区和普通导航区', () => {
  const closest = vi.fn<(selector: string) => Element | null>().mockReturnValue(null);
  const target = { closest } as unknown as HTMLElement;
  expect(shouldIgnoreWheelEvent(target)).toBe(false);
  expect(closest).toHaveBeenCalledWith('.expand-todo-list');
  closest.mockImplementation((selector) => selector === '.clipboard-history-list' ? target : null);
  expect(shouldIgnoreWheelEvent(target)).toBe(true);
});

it('keeps calculator scrolling and graph zoom inside the current maxExpand tab', () => {
  const target = { closest: (selector: string) => selector === '.calculator-panel' ? target : null } as unknown as HTMLElement;
  expect(shouldIgnoreWheelEvent(target)).toBe(true);
});

it('keeps full lyrics scrolling inside the song tab', () => {
  const target = { closest: (selector: string) => selector === '.song-panel' ? target : null } as unknown as HTMLElement;
  expect(shouldIgnoreWheelEvent(target)).toBe(true);
});
