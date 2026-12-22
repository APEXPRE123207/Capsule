



import { describe, expect, it, vi } from 'vitest';
import { render, nodes, trigger, text } from '../../../../test/componentHarness';
import { LocalFileSearchQueryRow as Component } from '../LocalFileSearchQueryRow';

describe('LocalFileSearchQueryRow', () => {
  it('searches with Enter or click and preserves functional configuration toggle', () => {
    const props = { keyword: '', setKeyword: vi.fn(), loading: false, showConfig: false, setShowConfig: vi.fn(), onSearch: vi.fn() };
    const tree = render(Component, props);
    trigger(tree, 'input', 'onChange', { target: { value: 'report' } });
    trigger(tree, 'input', 'onKeyDown', { key: 'Escape' });
    expect(props.onSearch).not.toHaveBeenCalled();
    trigger(tree, 'input', 'onKeyDown', { key: 'Enter' });
    trigger(tree, '.local-file-search-btn', 'onClick');
    expect(props.onSearch).toHaveBeenCalledTimes(2);
    expect(props.setKeyword).toHaveBeenCalledWith('report');
    trigger(tree, '.local-file-search-config-toggle', 'onClick');
    const updater = props.setShowConfig.mock.calls[0][0] as (previous: boolean) => boolean;
    expect(updater(false)).toBe(true);
    expect(updater(true)).toBe(false);
    const loading = render(Component, { ...props, loading: true, showConfig: true });
    expect(text(loading)).toContain('maxExpand.localFileSearch.searching');
    expect(nodes(loading, '.active')).toHaveLength(1);
  });
});
