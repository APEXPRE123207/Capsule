



import { describe, expect, it, vi } from 'vitest';
import { render, nodes, value, trigger } from '../../../../test/componentHarness';
import { UrlFavoritesFolderPanel as Component } from '../UrlFavoritesFolderPanel';

describe('UrlFavoritesFolderPanel', () => {
  const props = { folderToolsOpen: false, folders: ['Work'], activeFolder: '', setActiveFolder: vi.fn(), newFolderInput: '', setNewFolderInput: vi.fn(), onCreateFolder: vi.fn(), onClearFolder: vi.fn() };
  it('selects all or a folder and shows clear only for the active folder', () => {
    const tree = render(Component, props);
    expect(nodes(tree, '.url-favorites-folder-clear')).toHaveLength(0);
    trigger(tree, '.url-favorites-folder-chip', 'onClick');
    (value(tree, '.url-favorites-folder-chip', 'onClick', 1) as () => void)();
    expect(props.setActiveFolder.mock.calls).toEqual([[''], ['Work']]);
    const opened = render(Component, { ...props, activeFolder: 'Work', folderToolsOpen: true });
    expect(nodes(opened, '.url-favorites-folder-bar--open')).toHaveLength(1);
    trigger(opened, '.url-favorites-folder-clear', 'onClick');
    expect(props.onClearFolder).toHaveBeenCalledWith('Work');
  });
  it('updates a new folder draft and creates with Enter', () => {
    const tree = render(Component, props);
    trigger(tree, 'input', 'onChange', { target: { value: 'New' } });
    trigger(tree, 'input', 'onKeyDown', { key: 'Escape', preventDefault: vi.fn() });
    expect(props.onCreateFolder).not.toHaveBeenCalled();
    trigger(tree, 'input', 'onKeyDown', { key: 'Enter', preventDefault: vi.fn() });
    expect(props.setNewFolderInput).toHaveBeenCalledWith('New');
    expect(props.onCreateFolder).toHaveBeenCalledOnce();
  });
});
