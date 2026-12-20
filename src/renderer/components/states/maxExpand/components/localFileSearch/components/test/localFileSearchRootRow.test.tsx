



import { describe, expect, it, vi } from 'vitest';
import { render, value, trigger } from '../../../../test/componentHarness';
import { LocalFileSearchRootRow as Component } from '../LocalFileSearchRootRow';

describe('LocalFileSearchRootRow', () => {
  it('forwards edited directory and chooser activation', () => {
    const props = { rootDir: 'C:/files', setRootDir: vi.fn(), onPickRootDir: vi.fn() };
    const tree = render(Component, props);
    expect(value(tree, 'input', 'value')).toBe('C:/files');
    trigger(tree, 'input', 'onChange', { target: { value: 'D:/docs' } });
    trigger(tree, 'button', 'onClick');
    expect(props.setRootDir).toHaveBeenCalledWith('D:/docs');
    expect(props.onPickRootDir).toHaveBeenCalledOnce();
  });
});
