



import { describe, expect, it, vi } from 'vitest';
import { render, value, trigger } from '../../../../../test/componentHarness';
import Component from '../..';
import { MAX_EXPAND_APPS } from '../../../../app/config/appLauncherConfig';
describe('MaxExpandAppControls', () => {
  it('uses the active app icon and stops bubbling for both return controls', () => {
    const props = { activeTab: 'todo', onBackToExpanded: vi.fn(), onBackToLauncher: vi.fn() };
    const tree = render(Component, props);
    expect(value(tree, 'img', 'src')).toBe(MAX_EXPAND_APPS.todo.icon);
    expect(value(tree, 'img', 'alt')).toBe('maxExpand.nav.todo');
    const event = { stopPropagation: vi.fn() };
    trigger(tree, '.max-expand-app-back-button', 'onClick', event);
    trigger(tree, '.max-expand-app-home-button', 'onClick', event);
    expect(event.stopPropagation).toHaveBeenCalledTimes(2);
    expect(props.onBackToExpanded).toHaveBeenCalledOnce();
    expect(props.onBackToLauncher).toHaveBeenCalledOnce();
  });
});
