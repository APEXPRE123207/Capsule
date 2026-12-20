



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { UrlParserSettingsPage } from '../UrlParserSettingsPage';
import { findElement, invoke, resetState, rewindState, textContent } from '../../../../../../../../test/elementHarness';
import makeAppSettingsProps from './appSettingsFixture';
vi.mock('react', async (importOriginal) => ({
  ...await importOriginal<typeof import('react')>(),
  ...(await import('../../../../../../../../test/elementHarness')).hookMocks,
}));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
const api = {
  clipboardUrlBlacklistSet: vi.fn(() => Promise.resolve(true)),
  clipboardUrlMonitorSet: vi.fn(() => Promise.resolve(true)),
  clipboardUrlDetectModeSet: vi.fn(() => Promise.resolve(true)),
  storeWrite: vi.fn(() => Promise.resolve(true)),
};
beforeEach(() => {
  vi.clearAllMocks();
  resetState();
  api.storeWrite.mockResolvedValue(true);
  vi.stubGlobal('window', { api, dispatchEvent: vi.fn() });
});
afterEach(() => { vi.unstubAllGlobals(); });
describe('UrlParserSettingsPage', () => {
  it('rejects empty and duplicate domains with actionable error rendering', () => {
    const props = makeAppSettingsProps();
    invoke(findElement(UrlParserSettingsPage(props), (node) => node.type === 'button' && textContent(node) === 'settings.app.urlParser.addDomain'), 'onClick');
    rewindState();
    expect(textContent(UrlParserSettingsPage(props))).toContain('settings.app.urlParser.errors.invalidDomain');
    props.clipboardUrlBlacklist.push('example.com');
    resetState(['https://example.com/path', '']);
    invoke(findElement(UrlParserSettingsPage(props), (node) => node.type === 'button' && textContent(node) === 'settings.app.urlParser.addDomain'), 'onClick');
    rewindState();
    expect(textContent(UrlParserSettingsPage(props))).toContain('settings.app.urlParser.errors.domainExists');
    expect(props.setClipboardUrlBlacklist).not.toHaveBeenCalled();
  });
  it('normalizes URL to domain and saves a new entry', () => {
    const props = makeAppSettingsProps();
    resetState([' HTTPS://EXAMPLE.COM/path ', '']);
    invoke(findElement(UrlParserSettingsPage(props), (node) => node.type === 'button' && textContent(node) === 'settings.app.urlParser.addDomain'), 'onClick');
    expect(props.setClipboardUrlBlacklist).toHaveBeenCalledWith(['example.com']);
    expect(api.clipboardUrlBlacklistSet).toHaveBeenCalledWith(['example.com']);
  });
});
