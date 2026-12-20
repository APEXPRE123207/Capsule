



import { describe, expect, it, vi } from 'vitest';
import { render, nodes, value } from '../../../../test/componentHarness';
import Component from '../MaxExpandAppNavigation';
import MaxExpandAppLauncher from '../MaxExpandAppLauncher';
import MaxExpandAppControls from '../../../shared/MaxExpandAppControls';
const state = vi.hoisted(() => ({ transition: null as { direction: string; tab: string } | null, selectApp: vi.fn(), backToLauncher: vi.fn() }));
vi.mock('../../hooks/useAppNavigationTransition', () => ({ useAppNavigationTransition: () => state }));
describe('MaxExpandAppNavigation', () => {
  const props = { activeTab: 'todo', launcherVisible: true, animationEnabled: true, contentActive: true, onBackToExpanded: vi.fn(), children: 'content' };
  it('keeps launcher and application mutually accessible during transitions', () => {
    const tree = render(Component, props);
    expect(value(tree, '.max-expand-app-launcher-layer', 'inert')).toBe(false);
    expect(nodes(tree, '.max-expand-app-application-layer')).toHaveLength(0);
    expect(value(tree, MaxExpandAppLauncher, 'interactive')).toBe(true);
    state.transition = { direction: 'open', tab: 'todo' };
    const transition = render(Component, { ...props, launcherVisible: false });
    expect(value(transition, '.max-expand-app-launcher-layer', 'aria-hidden')).toBe(true);
    expect(value(transition, '.max-expand-app-application-layer', 'inert')).toBe(true);
    expect(value(transition, MaxExpandAppLauncher, 'interactive')).toBe(false);
    expect(value(transition, MaxExpandAppControls, 'onBackToLauncher')).toBe(state.backToLauncher);
    state.transition = null;
    expect(value(render(Component, { ...props, launcherVisible: false }), '.max-expand-app-application-layer', 'inert')).toBe(false);
  });
});
