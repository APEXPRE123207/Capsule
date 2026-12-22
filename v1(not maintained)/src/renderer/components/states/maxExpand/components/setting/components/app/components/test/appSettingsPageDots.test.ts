



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppSettingsPageDots } from '../AppSettingsPageDots';
import { elementProps, findElement, invoke, resetState } from '../../../../../../../../test/elementHarness';
import type { ComponentProps } from 'react';
vi.mock('react', async (importOriginal) => ({
  ...await importOriginal<typeof import('react')>(),
  ...(await import('../../../../../../../../test/elementHarness')).hookMocks,
}));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { resolvedLanguage: 'en-US', language: 'en-US', changeLanguage: vi.fn(() => Promise.resolve()) } }) }));
beforeEach(() => {
  vi.clearAllMocks();
  resetState();
});
afterEach(() => { vi.unstubAllGlobals(); });
describe('AppSettingsPageDots', () => {
  it.each([false, true])('forwards selected page and expansion=%s to navigation', (expanded) => {
    const callback = vi.fn();
    const props: ComponentProps<typeof AppSettingsPageDots> = {
      expanded,
      appSettingsPage: 'language',
      appSettingsPages: ['language', 'theme'],
      settingsTabLabels: { language: "Language", theme: "Theme" },
      setAppSettingsPage: callback,
    };
    const tree = AppSettingsPageDots(props);
    expect(elementProps(tree)).toMatchObject({ expanded, activePage: 'language', pages: ['language', 'theme'], navigationLabel: 'settings.app.pagination' });
    invoke(findElement(tree, (node) => typeof elementProps(node).onSelectPage === 'function'), 'onSelectPage', 'theme');
    expect(callback).toHaveBeenCalledWith('theme');
    props.appSettingsPages = [];
    expect(elementProps(AppSettingsPageDots(props)).pages).toEqual([]);
  });
});
