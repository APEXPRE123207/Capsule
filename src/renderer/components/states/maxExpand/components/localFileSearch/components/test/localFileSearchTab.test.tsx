



import { describe, expect, it, vi } from 'vitest';
import { render, nodes, value } from '../../../../test/componentHarness';
import { LocalFileSearchTab as Component } from '../LocalFileSearchTab';
import { LocalFileSearchQueryRow } from '../LocalFileSearchQueryRow';
import { LocalFileSearchResults } from '../LocalFileSearchResults';
import { LocalFileSearchConfigPanel } from '../LocalFileSearchConfigPanel';
const state = vi.hoisted(() => ({ showConfig: false, loading: false, results: [], handleSearch: vi.fn() }));
vi.mock('../../hooks/useLocalFileSearch', () => ({ useLocalFileSearch: () => state }));
describe('LocalFileSearchTab', () => {
  it('retains configuration, indicates progress and wires search and results', () => {
    const tree = render(Component);
    expect(nodes(tree, '.open')).toHaveLength(0);
    expect(nodes(tree, '.local-file-search-progress')).toHaveLength(0);
    expect(value(tree, LocalFileSearchQueryRow, 'onSearch')).toBe(state.handleSearch);
    expect(value(tree, LocalFileSearchResults, 'results')).toBe(state.results);
    state.showConfig = true; state.loading = true;
    const loading = render(Component);
    expect(nodes(loading, '.open')).toHaveLength(1);
    expect(nodes(loading, '.local-file-search-progress')).toHaveLength(1);
    expect(nodes(loading, LocalFileSearchConfigPanel)).toHaveLength(1);
  });
});
