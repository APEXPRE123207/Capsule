



import { describe, expect, it, vi, afterEach } from 'vitest';
import { render, value, trigger, text } from '../../../../test/componentHarness';
import { LocalFileSearchResults as Component } from '../LocalFileSearchResults';

describe('LocalFileSearchResults', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('distinguishes loading and empty results', () => {
    expect(text(render(Component, { loading: true, results: [], iconMap: {} }))).toContain('maxExpand.localFileSearch.loading');
    expect(text(render(Component, { loading: false, results: [], iconMap: {} }))).toContain('maxExpand.localFileSearch.empty');
  });
  it('renders directory, decoded icon and file fallback and opens the selected path', () => {
    const openFile = vi.fn();
    vi.stubGlobal('window', { api: { openFile } });
    const results = [{ path: 'C:/folder', name: 'folder', isDirectory: true }, { path: 'C:/icon', name: 'icon', isDirectory: false }, { path: 'C:/file', name: 'file', isDirectory: false }];
    const tree = render(Component, {
      results,
      loading: false,
      iconMap: {
        'C:/icon': 'abc'
      }
    });
    expect(text(tree)).toContain('📁');
    expect(text(tree)).toContain('📄');
    expect(value(tree, 'img', 'src')).toBe('data:image/png;base64,abc');
    trigger(tree, 'button', 'onDoubleClick');
    expect(openFile).toHaveBeenCalledWith('C:/folder');
  });
});
