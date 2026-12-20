



import { describe, expect, it, vi } from 'vitest';
import * as facade from '../OverviewWidgets';
import * as widgets from '../widgets';

vi.mock('../../../../../../../store/slices', () => ({ default: Object.assign(vi.fn(), { subscribe: vi.fn(), getState: vi.fn() }) }));
vi.mock('../../../../../../../i18n', () => ({ default: { t: (key: string) => key } }));

describe('OverviewWidgets facade', () => {
  it('完整透传全部13个真实控件引用', () => {
    expect(Object.keys(facade).sort()).toEqual(Object.keys(widgets).sort());
    expect(Object.keys(facade)).toHaveLength(13);
    Object.entries(widgets).forEach(([name, component]) => {
      expect(facade[name as keyof typeof facade]).toBe(component);
    });
  });
});
