



import { describe, expect, it } from 'vitest';
import { render, text } from '../../../../test/componentHarness';
import { LocalFileSearchHeader as Component } from '../LocalFileSearchHeader';

describe('LocalFileSearchHeader', () => {
  it('shows the supplied count including the empty count', () => {
    expect(text(render(Component, { countText: '120 results' }))).toContain('120 results');
    expect(text(render(Component, { countText: '0 results' }))).toContain('0 results');
  });
});
