



import { describe, expect, it, vi } from 'vitest';
import { render, nodes, value, text } from '../../../../test/componentHarness';
import { AlbumSelectionBar as Component } from '../AlbumSelectionBar';

describe('AlbumSelectionBar', () => {
  it('keeps closed controls outside tab order and disables empty selections', () => {
    const props = { selectMode: false, selectedCount: 0, filteredCount: 0, allVisibleSelected: false, onSelectAllVisible: vi.fn(), onClearSelection: vi.fn(), onRemoveSelected: vi.fn(), onToggleSelectMode: vi.fn() };
    const closed = render(Component, props);
    expect(value(closed, '.album-selection-bar', 'aria-hidden')).toBe(true);
    expect(nodes(closed, 'button').every((node) => node.props.tabIndex === -1)).toBe(true);
    expect(nodes(closed, 'button').slice(0, 3).every((node) => node.props.disabled)).toBe(true);
    const tree = render(Component, { ...props, selectMode: true, selectedCount: 2, filteredCount: 2, allVisibleSelected: true });
    expect(text(tree)).toContain('albumTab.actions.unselectAllVisible');
    nodes(tree, 'button').forEach((node) => (node.props.onClick as () => void)());
    [props.onSelectAllVisible, props.onClearSelection, props.onRemoveSelected, props.onToggleSelectMode].forEach((callback) => expect(callback).toHaveBeenCalledOnce());
  });
});
