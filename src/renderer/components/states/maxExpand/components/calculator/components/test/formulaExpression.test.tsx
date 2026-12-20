



import { describe, expect, it, vi } from 'vitest';
import { render, nodes, value, trigger } from '../../../../test/componentHarness';
import { FormulaExpression as Component } from '../FormulaExpression';

describe('FormulaExpression', () => {
  it('renders actual KaTeX and ignores clicks without a measured matching anchor', () => {
    const onCursorChange = vi.fn();
    const tree = render(Component, {
      onCursorChange,
      document: {
        segments: [{
          type: 'text',
          value: '12'
        }]
      },
      cursor: {
        path: [],
        segmentIndex: 0,
        offset: 0
      }
    });
    expect(value(tree, '.calc-katex-render', 'dangerouslySetInnerHTML')).toEqual({ __html: expect.stringContaining('katex') as unknown });
    expect(nodes(tree, '.calc-katex-cursor')).toHaveLength(0);
    trigger(tree, '.calc-katex-expression', 'onClick', { target: { closest: () => null } });
    expect(onCursorChange).not.toHaveBeenCalled();
  });
});
