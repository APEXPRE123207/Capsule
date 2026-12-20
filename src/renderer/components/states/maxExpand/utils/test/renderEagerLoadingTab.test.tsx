



import { createElement } from 'react';
import { describe, expect, it } from 'vitest';
import { renderEagerLoadingTab } from '../renderEagerLoadingTab';

describe('renderEagerLoadingTab', () => {
  it.each(['todo', 'calendar', null, undefined])('returns the exact fallback for %s', (tab) => {
    const fallback = createElement('div', {}, 'Loading');
    expect(renderEagerLoadingTab(tab, fallback)).toBe(fallback);
  });
});
