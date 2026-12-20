



import { describe, expect, it, vi } from 'vitest';
import { render, nodes, value, trigger, text, flushEffects } from '../../../../test/componentHarness';
import { CalcDisplay as Component } from '../CalcDisplay';
import { FormulaExpression } from '../FormulaExpression';
describe('CalcDisplay', () => {
  const props = { document: { segments: [] }, cursor: { path: [], segmentIndex: 0, offset: 0 }, result: null, fontSize: '34px', hasResult: false, onCursorChange: vi.fn(), onMoveEnd: vi.fn(), onKeyDown: vi.fn() };
  it('renders expression and optional results with the corresponding typography', () => {
    const tree = render(Component, props);
    expect(value(tree, '.calc-expression', 'style')).toEqual({ fontSize: '34px' });
    expect(value(tree, FormulaExpression, 'document')).toBe(props.document);
    const result = render(Component, { ...props, result: '42', hasResult: true });
    expect(text(result)).toBe('42');
    expect(value(result, '.calc-expression', 'style')).toBeUndefined();
    expect(nodes(render(Component, { ...props, showValue: false }), '.calc-value')).toHaveLength(0);
  });
  it('focuses on capture without resetting a clicked slot, and moves to the end only on a bubbling click', () => {
    const tree = render(Component, props);
    trigger(tree, '.calc-display', 'onClickCapture');
    expect(props.onMoveEnd).not.toHaveBeenCalled();
    trigger(tree, '.calc-display', 'onClick');
    trigger(tree, '.calc-display', 'onKeyDown', { key: 'Enter' });
    expect(props.onMoveEnd).toHaveBeenCalledOnce();
    expect(props.onKeyDown).toHaveBeenCalledWith({ key: 'Enter' });
  });

  it('focuses the mounted native display once on mount and again on a captured click', () => {
    const focus = vi.fn();
    const tree = render(Component, props);
    const ref = value(tree, '.calc-display', 'ref') as { current: HTMLDivElement | null };
    ref.current = { focus } as unknown as HTMLDivElement;
    flushEffects();
    expect(focus).toHaveBeenCalledOnce();
    trigger(tree, '.calc-display', 'onClickCapture');
    expect(focus).toHaveBeenCalledTimes(2);
  });
});
