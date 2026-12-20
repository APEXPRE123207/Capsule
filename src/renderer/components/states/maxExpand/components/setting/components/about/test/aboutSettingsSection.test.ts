



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AboutSettingsSection } from '../AboutSettingsSection';
import { elementProps, findElement, invoke, resetState, textContent } from '../../../../../../../test/elementHarness';
const api = vi.hoisted(() => ({ clipboardOpenUrl: vi.fn(() => Promise.resolve()) }));
vi.mock('react', async (importOriginal) => ({
  ...await importOriginal<typeof import('react')>(),
  ...(await import('../../../../../../../test/elementHarness')).hookMocks,
}));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { resolvedLanguage: 'en-US', language: 'en-US', changeLanguage: vi.fn(() => Promise.resolve()) } }) }));
vi.mock('../../../../../../../../utils/userAccount', () => ({ readLocalToken: () => null, readLocalProfile: () => null, subscribeUserAccountSessionChanged: vi.fn() }));
beforeEach(() => {
  vi.clearAllMocks();
  resetState();
  vi.stubGlobal('window', { api });
});
afterEach(() => { vi.unstubAllGlobals(); });
describe('AboutSettingsSection', () => {
  it('renders version and project attribution', () => { const tree = AboutSettingsSection({ aboutVersion: '1.2.3' }); expect(textContent(tree)).toContain('1.2.3'); expect(textContent(tree)).toContain('eIsland'); });
  it('gates feedback and history for an unauthenticated account', () => {
    const feedback = AboutSettingsSection({ aboutVersion: '', initialPage: 'feedback' });
    expect(textContent(feedback)).toContain('settings.about.feedback.messages.loginRequired');
    resetState();
    const history = AboutSettingsSection({ aboutVersion: '', initialPage: 'feedbackHistory' });
    expect(textContent(history)).toContain('settings.about.feedback.history.loginHint');
    expect(elementProps(findElement(history, (n) => n.type === 'button' && textContent(n) === 'settings.about.feedback.actions.refresh')).disabled).toBe(true);
  });
  it('opens GitHub feedback for an authenticated account', () => {
    resetState(['feedback', false, 'opaque']);
    const tree = AboutSettingsSection({ aboutVersion: '', initialPage: 'feedback' });
    invoke(findElement(tree, (n) => elementProps(n).className === 'settings-user-secondary-btn settings-about-feedback-issue-btn'), 'onClick');
    expect(api.clipboardOpenUrl).toHaveBeenCalledWith('    /eIsland/issues/new');
  });
});
