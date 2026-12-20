


import React from 'react';
import { renderToString } from 'react-dom/server';
import { afterAll, beforeAll, expect, it, vi } from 'vitest';
import type { MaxExpandTab } from '../../../../store/types';
import type { MaxExpandContentShellProps } from '../MaxExpandContentShell';

let lazyContent: typeof import('../MaxExpandContentLazy');
beforeAll(async () => {
  vi.stubGlobal('Element', class extends EventTarget { matches = () => false; });
  vi.stubGlobal('localStorage', { getItem: () => null, setItem: vi.fn(), removeItem: vi.fn() });
  vi.stubGlobal('window', Object.assign(new EventTarget(), { matchMedia: () => Object.assign(new EventTarget(), { matches: false }), location: { hostname: 'localhost' }, api: { storeRead: () => Promise.resolve(null), onSettingsChanged: () => () => undefined }, desktop: { send: vi.fn(), on: vi.fn(), removeListener: vi.fn() } }));
  lazyContent = await import('../MaxExpandContentLazy');
});
afterAll(() => vi.unstubAllGlobals());
const tabs: MaxExpandTab[] = ['aiChat', 'todo', 'urlFavorites', 'localFileSearch', 'clipboardHistory', 'album', 'mail', 'settings', 'countdown', 'memo', 'alarm', 'toolbox', 'miniGame', 'stock', 'cli', 'calculator', 'worldClock', 'calendar', 'song'];
it.each(tabs)('loads the real %s module through React Suspense', async (tab) => {
  const shell = lazyContent.MaxExpandContentLazy() as React.ReactElement<MaxExpandContentShellProps>;
  expect(shell.props.performanceModeEnabled).toBe(true);
  const fallback = <span>native-module-loading</span>;
  expect(shell.props.renderActiveTab(tab, fallback, false)).toBe(fallback);
  const actualTree = shell.props.renderActiveTab(tab, fallback, true);
  expect(renderToString(actualTree)).toContain('native-module-loading');
  await vi.dynamicImportSettled();
  expect(renderToString(actualTree)).not.toContain('native-module-loading');
}, 20_000);
