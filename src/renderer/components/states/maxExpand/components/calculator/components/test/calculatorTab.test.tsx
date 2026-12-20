



import { describe, expect, it, vi } from 'vitest';
import type { ReactElement } from 'react';
import { render, nodes, value, trigger, text } from '../../../../test/componentHarness';
import { CalculatorTab as Component } from '../CalculatorTab';
import { CalcDisplay } from '../CalcDisplay';
import { CalculatorSidebar } from '../CalculatorSidebar';
import { CoordinateGraph } from '../CoordinateGraph';
const state = vi.hoisted(() => ({ formula: 'x', result: null, angleUnit: 'degree', setAngleUnit: vi.fn(), inputDigit: vi.fn(), inputOperator: vi.fn(), inputText: vi.fn(), calculate: vi.fn(), moveCursorHorizontal: vi.fn(), moveCursorBoundary: vi.fn() }));
vi.mock('../../hooks/useCalculator', () => ({ useCalculator: () => state }));
vi.mock('function-plot', () => ({ default: vi.fn() }));
vi.mock('../../utils/FullWidthChart', () => ({ FullWidthChart: class { } }));
describe('CalculatorTab', () => {
  it('switches arithmetic, scientific and coordinate layouts and keys', () => {
    const tree = render(Component);
    expect(value(tree, CalcDisplay, 'fontSize')).toBe('34px');
    trigger(tree, CalculatorSidebar, 'onSwitchMode', 'scientific');
    expect(nodes(render(Component), '.calc-buttons-dual')).toHaveLength(1);
    trigger(tree, CalculatorSidebar, 'onSwitchMode', 'coordinate');
    const coordinate = render(Component);
    const renderLayout = value(coordinate, CoordinateGraph, 'renderLayout') as (graph: ReactElement, analysis: ReactElement) => ReactElement;
    const layout = renderLayout(<div />, <section />);
    expect(value(layout, CalcDisplay, 'showValue')).toBe(false);
    expect(value(coordinate, CoordinateGraph, 'expression')).toBe('x');
    trigger(layout, '.calc-coordinate-tab-numeric', 'onClick', { currentTarget: { closest: () => null } });
    const numericLayout = (value(render(Component), CoordinateGraph, 'renderLayout') as typeof renderLayout)(<div />, <section />);
    expect(text(numericLayout)).toContain('f(x)');
    trigger(tree, CalculatorSidebar, 'onToggleCollapse');
    expect(value(render(Component), CalculatorSidebar, 'collapsed')).toBe(false);
  });
  it('routes keyboard calculation, operators, cursor navigation and ignores unrelated keys', () => {
    const tree = render(Component);
    const preventDefault = vi.fn();
    ['2', '*', '/', 'Enter', 'ArrowLeft', 'End', '('].forEach((key) => trigger(tree, CalcDisplay, 'onKeyDown', { key, preventDefault }));
    expect(state.inputDigit).toHaveBeenCalledWith('2');
    expect(state.inputOperator.mock.calls).toEqual([['×'], ['÷']]);
    expect(state.calculate).toHaveBeenCalledOnce();
    expect(state.moveCursorHorizontal).toHaveBeenCalledWith(-1);
    expect(state.moveCursorBoundary).toHaveBeenCalledWith('end');
    expect(state.inputText).toHaveBeenCalledWith('(');
    trigger(tree, CalcDisplay, 'onKeyDown', {
      preventDefault,
      key: 'Escape'
    });
    expect(preventDefault).toHaveBeenCalledTimes(7);
  });
});
