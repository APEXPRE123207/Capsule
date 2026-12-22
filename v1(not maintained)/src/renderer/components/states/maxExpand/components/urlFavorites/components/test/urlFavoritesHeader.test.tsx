



import { describe, expect, it } from 'vitest';
import { render, text } from '../../../../test/componentHarness';
import { UrlFavoritesHeader as Component } from '../UrlFavoritesHeader';

describe('UrlFavoritesHeader', () => {
  it('shows total count or a filtered count including zero results', () => {
    expect(text(render(Component, { activeFolder: '', visibleCount: 0, totalCount: 5 }))).toContain('urlFavoritesTab.count:');
    const filtered = text(render(Component, { activeFolder: 'Work', visibleCount: 0, totalCount: 5 }));
    expect(filtered).toContain('urlFavoritesTab.filteredCount:');
    expect(filtered).toContain('"count":0');
    expect(filtered).toContain('"total":5');
  });
});
