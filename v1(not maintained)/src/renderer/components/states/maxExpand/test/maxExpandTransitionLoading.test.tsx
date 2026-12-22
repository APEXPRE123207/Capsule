



import { describe, expect, it, vi } from 'vitest';
import Component from '../maxExpandTransitionLoading';
import MaxExpandLoading from '../maxExpandLoading';
import { render, value } from './componentHarness';
const state = vi.hoisted(() => ({ maxExpandTab: 'todo', maxExpandLauncherVisible: true, appModeEnabled: true }));
vi.mock('../../../../store/isLandStore', () => ({ default: (selector: (store: typeof state) => unknown) => selector(state) }));
vi.mock('../hooks/useAppMode', () => ({ useAppMode: () => state }));
vi.mock('../hooks/usePerformanceMode', () => ({ usePerformanceMode: () => true }));
describe('maxExpandTransitionLoading', () => {
  it('shows launcher loading only when both app mode and launcher visibility are enabled', () => {
    const tree = render(Component);
    expect(value(tree, MaxExpandLoading, 'activeTab')).toBe('todo');
    expect(value(tree, MaxExpandLoading, 'performanceModeEnabled')).toBe(true);
    expect(value(tree, MaxExpandLoading, 'launcherVisible')).toBe(true);
    state.appModeEnabled = false;
    expect(value(render(Component), MaxExpandLoading, 'launcherVisible')).toBe(false);
  });
});
