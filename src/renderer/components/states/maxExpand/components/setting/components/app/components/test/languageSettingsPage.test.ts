



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LanguageSettingsPage } from '../LanguageSettingsPage';
import { elementProps, elements, invoke, resetState, textContent } from '../../../../../../../../test/elementHarness';
import makeAppSettingsProps from './appSettingsFixture';
vi.mock('react', async (importOriginal) => ({
  ...await importOriginal<typeof import('react')>(),
  ...(await import('../../../../../../../../test/elementHarness')).hookMocks,
}));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
const api = {};
beforeEach(() => {
  vi.clearAllMocks();
  resetState();
  vi.stubGlobal('window', { api, dispatchEvent: vi.fn() });
});
afterEach(() => { vi.unstubAllGlobals(); });
describe('LanguageSettingsPage', () => {
  it.each(['zh-CN', 'en-US', 'zh-TW', 'ja-JP'] as const)('marks %s active and forwards selections', (language) => {
    const props = makeAppSettingsProps();
    props.appLanguage = language;
    const tree = LanguageSettingsPage(props);
    const buttons = elements(tree).filter((node) => node.type === 'button');
    expect(buttons).toHaveLength(4);
    expect(buttons.filter((node) => String(elementProps(node).className).includes('active'))).toHaveLength(1);
    invoke(buttons[3], 'onClick');
    expect(props.applyAppLanguage).toHaveBeenCalledWith('ja-JP');
    expect(textContent(tree)).toContain(`settings.language.current.${language}`);
  });
});
