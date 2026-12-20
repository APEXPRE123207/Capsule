



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AboutSettingsPageDots } from '../AboutSettingsPageDots';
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
describe('AboutSettingsPageDots', () => {
  it.each([false, true])('forwards selected page and expansion=%s to navigation', (expanded) => {
    const callback = vi.fn();
    const props: ComponentProps<typeof AboutSettingsPageDots> = {
      expanded,
      aboutPage: 'development',
      aboutPages: ['development', 'feedback'],
      pageLabels: { development: "Development", feedback: "Feedback", feedbackHistory: "History" },
      setAboutPage: callback,
    };
    const tree = AboutSettingsPageDots(props);
    expect(elementProps(tree)).toMatchObject({ expanded, activePage: 'development', pages: ['development', 'feedback'], navigationLabel: 'settings.about.pagination' });
    invoke(findElement(tree, (node) => typeof elementProps(node).onSelectPage === 'function'), 'onSelectPage', 'feedback');
    expect(callback).toHaveBeenCalledWith('feedback');
    props.aboutPages = [];
    expect(elementProps(AboutSettingsPageDots(props)).pages).toEqual([]);
  });
});
