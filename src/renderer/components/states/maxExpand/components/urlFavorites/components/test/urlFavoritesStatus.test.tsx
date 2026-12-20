



import { describe, expect, it } from 'vitest';
import { render, text } from '../../../../test/componentHarness';
import { UrlFavoritesStatus as Component } from '../UrlFavoritesStatus';

describe('UrlFavoritesStatus', () => {
  it('omits empty feedback and preserves a supplied message', () => {
    expect(render(Component, { message: '' })).toBeNull();
    expect(text(render(Component, { message: 'Saved' }))).toBe('Saved');
  });
});
