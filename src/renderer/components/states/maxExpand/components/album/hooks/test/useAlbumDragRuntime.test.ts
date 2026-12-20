



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook, resetHook, unmountHook } from './albumHookHarness';
import type { DragEvent } from 'react';
const {
  useAlbumDrag
} = await import('../useAlbumDrag');
beforeEach(resetHook);
afterEach(unmountHook);
describe('album drag handlers', () => {
  it('tracks drag entry and only exits when the page target itself is left', () => {
    const drop = vi.fn();
    const page = {};
    const child = {};
    const preventDefault = vi.fn();
    const view = () => renderHook(useAlbumDrag, drop);
    view().handleDragOver({
      preventDefault
    } as unknown as DragEvent<HTMLDivElement>);
    expect(view().dragOverPage).toBe(true);
    view().handleDragOver({
      preventDefault
    } as unknown as DragEvent<HTMLDivElement>);
    expect(preventDefault).toHaveBeenCalledTimes(2);
    view().handleDragLeave({
      currentTarget: page,
      target: child
    } as unknown as DragEvent<HTMLDivElement>);
    expect(view().dragOverPage).toBe(true);
    view().handleDragLeave({
      currentTarget: page,
      target: page
    } as unknown as DragEvent<HTMLDivElement>);
    expect(view().dragOverPage).toBe(false);
  });
  it('delivers files and clears drag state, ignoring absent data transfers and files', () => {
    const drop = vi.fn();
    const preventDefault = vi.fn();
    const view = () => renderHook(useAlbumDrag, drop);
    const files = [new File(['a'], 'a.jpg')];
    view().handleDragOver({
      preventDefault
    } as unknown as DragEvent<HTMLDivElement>);
    view().handleDrop({
      preventDefault,
      dataTransfer: {
        files
      }
    } as unknown as DragEvent<HTMLDivElement>);
    expect(drop).toHaveBeenCalledWith(files);
    expect(view().dragOverPage).toBe(false);
    view().handleDrop({
      preventDefault
    } as unknown as DragEvent<HTMLDivElement>);
    view().handleDrop({
      preventDefault,
      dataTransfer: {}
    } as unknown as DragEvent<HTMLDivElement>);
    expect(drop).toHaveBeenCalledOnce();
  });
});
