

/**
 * @file standaloneWindowViewport.test.ts
 * @description StandaloneWindowViewport 实际渲染分支、事件与边界输入测试。
       
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StandaloneWindowViewport } from '../StandaloneWindowViewport';
import { elements, findElement, resetState } from '../../test/elementHarness';
vi.mock('react', async (importOriginal) => ({
  ...await importOriginal<typeof import('react')>(),
  ...(await import('../../test/elementHarness')).hookMocks,
  lazy: (load: () => Promise<unknown>) => Object.assign(() => null, { load }),
}));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { resolvedLanguage: 'en-US', language: 'en-US', changeLanguage: vi.fn(() => Promise.resolve()) } }) }));
const imports = vi.hoisted(() => ({ todo: vi.fn(), album: vi.fn() }));
vi.mock('../../states/maxExpand/components/todo/components/TodoTab', () => (imports.todo(), { TodoTab: Object.assign(vi.fn(), { displayName: 'TodoTab' }) }));
vi.mock('../../states/maxExpand/components/countdown', () => ({ CountdownTab: Object.assign(vi.fn(), { displayName: 'CountdownTab' }) }));
vi.mock('../../states/maxExpand/components/urlFavorites', () => ({ UrlFavoritesTab: Object.assign(vi.fn(), { displayName: 'UrlFavoritesTab' }) }));
vi.mock('../../states/maxExpand/components/album/components/AlbumTab', () => (imports.album(), { AlbumTab: Object.assign(vi.fn(), { displayName: 'AlbumTab' }) }));
vi.mock('../../states/maxExpand/components/mail', () => ({ MailTab: Object.assign(vi.fn(), { displayName: 'MailTab' }) }));
vi.mock('../../states/maxExpand/components/localFileSearch/components/LocalFileSearchTab', () => ({ LocalFileSearchTab: Object.assign(vi.fn(), { displayName: 'LocalFileSearchTab' }) }));
vi.mock('../../states/maxExpand/components/clipBoardHistory', () => ({ ClipboardHistoryTab: Object.assign(vi.fn(), { displayName: 'ClipboardHistoryTab' }) }));
vi.mock('../../states/maxExpand/components/setting', () => ({ SettingsTab: Object.assign(vi.fn(), { displayName: 'SettingsTab' }) }));
vi.mock('../../states/maxExpand/components/memo/components/MemoTab', () => ({ MemoTab: Object.assign(vi.fn(), { displayName: 'MemoTab' }) }));
vi.mock('../../states/maxExpand/components/alarm/components/AlarmTab', () => ({ AlarmTab: Object.assign(vi.fn(), { displayName: 'AlarmTab' }) }));
vi.mock('../../states/maxExpand/components/toolbox', () => ({ ToolboxTab: Object.assign(vi.fn(), { displayName: 'ToolboxTab' }) }));
vi.mock('../../states/login', () => ({ LoginContent: Object.assign(vi.fn(), { displayName: 'LoginContent' }) }));
vi.mock('../../states/register/RegisterContent', () => ({ RegisterContent: Object.assign(vi.fn(), { displayName: 'RegisterContent' }) }));
vi.mock('../../states/resetPassword', () => ({ ResetPasswordContent: Object.assign(vi.fn(), { displayName: 'ResetPasswordContent' }) }));
vi.mock('../../states/payment/PaymentContent', () => ({ PaymentContent: Object.assign(vi.fn(), { displayName: 'PaymentContent' }) }));
vi.mock('../../states/musicProvidersLogin', () => ({ MusicProvidersLoginContent: Object.assign(vi.fn(), { displayName: 'MusicProvidersLoginContent' }) }));
vi.mock('../../states/fileTransfer', () => ({ FileTransferContent: Object.assign(vi.fn(), { displayName: 'FileTransferContent' }) }));
beforeEach(() => {
  vi.clearAllMocks();
  resetState();
});
afterEach(() => { vi.unstubAllGlobals(); });
describe('StandaloneWindowViewport', () => {
  it('keeps unrelated page modules unloaded until their route is rendered', async () => {
    expect(imports.todo).not.toHaveBeenCalled();
    expect(imports.album).not.toHaveBeenCalled();
    const tree = StandaloneWindowViewport({ activeTab: 'todo', state: 'idle' });
    const child = findElement(tree, (node) => typeof node.type === 'function');
    expect(imports.todo).not.toHaveBeenCalled();
    await (child.type as unknown as { load: () => Promise<unknown> }).load();
    expect(imports.todo).toHaveBeenCalledOnce();
    expect(imports.album).not.toHaveBeenCalled();
  });
  it.each([['todo', 'TodoTab'], ['countdown', 'CountdownTab'], ['urlFavorites', 'UrlFavoritesTab'], ['album', 'AlbumTab'], ['mail', 'MailTab'], ['localFileSearch', 'LocalFileSearchTab'], ['clipboardHistory', 'ClipboardHistoryTab'], ['memo', 'MemoTab'], ['alarm', 'AlarmTab'], ['toolbox', 'ToolboxTab']] as const)('routes %s to %s only', async (activeTab, expected) => {
    const tree = StandaloneWindowViewport({ activeTab, state: 'idle' });
    const children = elements(tree).filter((node) => typeof node.type === 'function');
    expect(children).toHaveLength(1);
    const loaded = await (children[0].type as unknown as { load: () => Promise<{ default: { displayName: string } }> }).load();
    expect(loaded.default.displayName).toBe(expected);
  });
  it.each([['login', 'LoginContent'], ['register', 'RegisterContent'], ['resetPassword', 'ResetPasswordContent'], ['payment', 'PaymentContent'], ['musicProvidersLogin', 'MusicProvidersLoginContent'], ['fileTransfer', 'FileTransferContent'], ['idle', 'SettingsTab']] as const)('routes settings authentication state %s to %s', async (state, expected) => {
    const tree = StandaloneWindowViewport({ state, activeTab: 'settings' });
    const child = findElement(tree, (node) => typeof node.type === 'function');
    const loaded = await (child.type as unknown as { load: () => Promise<{ default: { displayName: string } }> }).load();
    expect(loaded.default.displayName).toBe(expected);
  });
});
