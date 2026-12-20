

import { useEffect, useRef, type ReactElement } from 'react';
import { evaluateFormula } from '../utils/calculatorUtils';

export function MatrixCell({ value, label, onChange }: { value: string; label: string; onChange: (value: string) => void }): ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current && (document.activeElement !== ref.current || ref.current.textContent !== value)) ref.current.textContent = value;
  }, [value]);
  let invalid = false;
  try { if (!value.trim()) invalid = true; else evaluateFormula(value); } catch { invalid = true; }
  return <div ref={ref} className="calc-matrix-cell" contentEditable suppressContentEditableWarning
    role="textbox" aria-label={label} aria-multiline="false" aria-invalid={invalid} spellCheck={false} tabIndex={0} title={value}
    onInput={(event) => onChange(event.currentTarget.textContent ?? '')}
    onBlur={(event) => { event.currentTarget.textContent = value; }}
    onKeyDown={(event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        const cells = Array.from(event.currentTarget.closest('.calc-matrix-grid')!.querySelectorAll<HTMLElement>('.calc-matrix-cell'));
        cells[(cells.indexOf(event.currentTarget) + 1) % cells.length]?.focus();
      }
    }}
    onPaste={(event) => {
      if (event.defaultPrevented) return;
      event.preventDefault();
      const text = event.clipboardData.getData('text/plain').replace(/[\r\n]/g, '');
      const selection = window.getSelection();
      if (selection?.rangeCount && event.currentTarget.contains(selection.anchorNode)) {
        const range = selection.getRangeAt(0); range.deleteContents();
        const pasted = document.createTextNode(text); range.insertNode(pasted);
        range.setStartAfter(pasted); range.collapse(true); selection.removeAllRanges(); selection.addRange(range);
      } else event.currentTarget.textContent = text;
      onChange(event.currentTarget.textContent ?? '');
    }} />;
}
