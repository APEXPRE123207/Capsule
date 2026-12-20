



import { describe, expect, it, vi } from 'vitest';
import Component from '../maxExpandLoading';
import islandPageLoading from '../../../components/islandPageLoading';
import { render, value } from './componentHarness';
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string, options?: Record<string, unknown>) => options ? `${key}:${JSON.stringify(options)}` : key }) }));

describe('maxExpandLoading', () => {
  it('omits loading feedback outside performance mode and chooses launcher or app text', () => {
    expect(render(Component, { activeTab: 'todo', performanceModeEnabled: false })).toBeNull();
    const tree = render(Component, { activeTab: 'todo', performanceModeEnabled: true });
    expect(value(tree, islandPageLoading, 'title')).toContain('maxExpand.nav.todo');
    expect(value(tree, islandPageLoading, 'description')).toBe('maxExpand.loadingDescriptions.todo');
    const launcher = render(Component, { activeTab: 'todo', performanceModeEnabled: true, launcherVisible: true });
    expect(value(launcher, islandPageLoading, 'title')).toContain('maxExpand.appMode.title');
    expect(value(launcher, islandPageLoading, 'description')).toBe('maxExpand.appMode.hint');
  });
});
