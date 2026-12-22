



import { describe, expect, it, vi } from 'vitest';
import { render, value, trigger, text } from '../../../../test/componentHarness';
import { ClipboardHistoryBulkBar as Component } from '../ClipboardHistoryBulkBar';

describe('ClipboardHistoryBulkBar', () => {
  it('disables actions for zero counts and routes active cleanup controls', () => {
    const props = { totalCount: 0, selectedCount: 0, cleanupMatchedCount: 0, cleanupRange: 'today', allSelected: false, onToggleSelectAll: vi.fn(), onRemoveSelected: vi.fn(), onCleanupRangeChange: vi.fn(), onClearByRange: vi.fn() };
    const empty = render(Component, props);
    expect(value(empty, 'input', 'disabled')).toBe(true);
    expect(value(empty, '.clipboard-history-bulk-delete', 'disabled')).toBe(true);
    expect(value(empty, '.clipboard-history-range-clear', 'disabled')).toBe(true);
    const tree = render(Component, { ...props, totalCount: 3, selectedCount: 2, cleanupMatchedCount: 1, allSelected: true, selectionCollapsing: true });
    expect(value(tree, 'input', 'checked')).toBe(true);
    expect(text(tree)).toContain('(2)');
    trigger(tree, 'input', 'onChange');
    trigger(tree, '.clipboard-history-bulk-delete', 'onClick');
    trigger(tree, 'select', 'onChange', { target: { value: 'last7Days' } });
    trigger(tree, '.clipboard-history-range-clear', 'onClick');
    expect(props.onToggleSelectAll).toHaveBeenCalledOnce();
    expect(props.onRemoveSelected).toHaveBeenCalledOnce();
    expect(props.onCleanupRangeChange).toHaveBeenCalledWith('last7Days');
    expect(props.onClearByRange).toHaveBeenCalledOnce();
  });
});
