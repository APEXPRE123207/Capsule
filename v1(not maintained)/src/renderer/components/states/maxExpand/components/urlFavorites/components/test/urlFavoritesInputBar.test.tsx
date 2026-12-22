



import { describe, expect, it, vi } from 'vitest';
import { render, value, trigger } from '../../../../test/componentHarness';
import { UrlFavoritesInputBar as Component } from '../UrlFavoritesInputBar';

describe('UrlFavoritesInputBar', () => {
  it('forwards input, adds only for Enter and exposes panel toggles', () => {
    const props = { urlInput: '', setUrlInput: vi.fn(), placeholder: 'URL', onAdd: vi.fn(), folderToolsOpen: false, onToggleFolderTools: vi.fn(), importExportOpen: true, onToggleImportExport: vi.fn() };
    const tree = render(Component, props);
    expect(value(tree, 'input', 'placeholder')).toBe('URL');
    trigger(tree, 'input', 'onChange', { target: { value: 'https://example.com' } });
    trigger(tree, 'input', 'onKeyDown', { key: 'Escape', preventDefault: vi.fn() });
    expect(props.onAdd).not.toHaveBeenCalled();
    trigger(tree, 'input', 'onKeyDown', { key: 'Enter', preventDefault: vi.fn() });
    trigger(tree, '.url-favorites-add', 'onClick');
    expect(props.onAdd).toHaveBeenCalledTimes(2);
    expect(props.setUrlInput).toHaveBeenCalledWith('https://example.com');
    trigger(tree, '.url-favorites-tool-toggle', 'onClick');
    trigger(tree, '.url-favorites-manage', 'onClick');
    expect(props.onToggleFolderTools).toHaveBeenCalledOnce();
    expect(props.onToggleImportExport).toHaveBeenCalledOnce();
    expect(value(tree, '.url-favorites-manage', 'aria-expanded')).toBe(true);
    const alternate = render(Component, { ...props, folderToolsOpen: true, importExportOpen: false });
    expect(value(alternate, '.url-favorites-tool-toggle', 'aria-expanded')).toBe(true);
    expect(value(alternate, '.url-favorites-manage', 'aria-expanded')).toBe(false);
  });
});
