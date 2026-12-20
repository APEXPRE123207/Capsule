



import { describe, expect, it, vi } from 'vitest';
import { createElement, Suspense, type ReactElement } from 'react';
import { MaxExpandContentLazy as Component } from '../MaxExpandContentLazy';
import { MaxExpandContentShell } from '../MaxExpandContentShell';
import { render, value } from './componentHarness';
describe('MaxExpandContentLazy', () => {
  it.each(['aiChat', 'todo', 'urlFavorites', 'localFileSearch', 'clipboardHistory', 'album', 'mail', 'memo', 'countdown', 'alarm', 'toolbox', 'miniGame', 'stock', 'cli', 'calculator', 'worldClock', 'calendar', 'song', 'settings'])('wraps ready %s content in Suspense and retains the loading fallback', (tab) => {
    const tree = render(Component);
    expect(value(tree, MaxExpandContentShell, 'performanceModeEnabled')).toBe(true);
    const renderActiveTab = value(tree, MaxExpandContentShell, 'renderActiveTab') as (tab: string, fallback: ReactElement, ready: boolean) => ReactElement;
    const fallback = createElement('span', {}, 'Loading');
    expect(renderActiveTab(tab, fallback, false)).toBe(fallback);
    const ready = renderActiveTab(tab, fallback, true);
    expect(ready.type).toBe(Suspense);
    expect(ready.props).toMatchObject({ fallback, children: expect.objectContaining({ type: expect.any(Object) as unknown }) as unknown });
    const unknown = renderActiveTab('unknown', fallback, true);
    expect(unknown.props).toMatchObject({ children: null });
  });
});

vi.mock('../MaxExpandContentShell', () => ({ MaxExpandContentShell: () => null }));
