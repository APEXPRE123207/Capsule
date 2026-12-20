



import { describe, expect, it, vi } from 'vitest';
import { render, nodes, value, trigger, text } from '../../../../test/componentHarness';
import { ClipboardHistoryTab as Component } from '../ClipboardHistoryTab';
import { ClipboardHistoryBulkBar } from '../ClipboardHistoryBulkBar';
import { ClipboardHistoryHeader } from '../ClipboardHistoryHeader';
import { ClipboardHistoryItemRow } from '../ClipboardHistoryItemRow';
const items = vi.hoisted(() => ({ items: [] as { id: number; text: string; createdAt: number }[], setItems: vi.fn(), setExpandedId: vi.fn(), setEditText: vi.fn() }));
const selection = vi.hoisted(() => ({ visibleItems: [] as { id: number; text: string; createdAt: number }[], activeFilter: 'all', selectionMode: false, selectedIds: [] as number[], selectedIdSet: new Set<number>() }));
vi.mock('../../hooks/useClipboardHistoryItems', () => ({ useClipboardHistoryItems: () => items }));
vi.mock('../../hooks/useClipboardHistorySelection', () => ({ useClipboardHistorySelection: () => selection }));
vi.mock('../../hooks/useClipboardHistoryFeedback', () => ({ useClipboardHistoryFeedback: () => ({ copyFeedback: null, showCopyFeedback: vi.fn() }) }));
describe('ClipboardHistoryTab', () => {
  it('distinguishes empty, filtered-empty and selected items and clears all editor state', () => {
    expect(text(render(Component))).toContain('clipboardHistoryTab.empty:');
    const item = { id: 1, text: 'text', createdAt: 1 };
    items.items = [item];
    expect(text(render(Component))).toContain('clipboardHistoryTab.emptyFiltered:');
    selection.visibleItems = [item]; selection.selectionMode = true; selection.selectedIdSet = new Set([1]); selection.selectedIds = [1];
    const tree = render(Component);
    expect(nodes(tree, ClipboardHistoryBulkBar)).toHaveLength(1);
    expect(value(tree, ClipboardHistoryHeader, 'exportCount')).toBe(1);
    expect(value(tree, ClipboardHistoryItemRow, 'selected')).toBe(true);
    trigger(tree, ClipboardHistoryHeader, 'onClear');
    expect(items.setItems).toHaveBeenCalledWith([]);
    expect(items.setExpandedId).toHaveBeenCalledWith(null);
    expect(items.setEditText).toHaveBeenCalledWith('');
  });
});
