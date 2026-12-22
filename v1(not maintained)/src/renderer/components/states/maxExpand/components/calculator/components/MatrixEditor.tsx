

import type { CSSProperties, ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { readMatrixDraft, resizeMatrixDraft, type MatrixDraft } from '../utils/matrixEditorUtils';
import { MatrixCell } from './MatrixCell';

const DIMENSIONS = [1, 2, 3, 4, 5, 6];

export function MatrixEditor({ name, value, onChange, onImportError }: {
  name: 'A' | 'B'; value: MatrixDraft; onChange: (value: MatrixDraft) => void; onImportError: () => void;
}): ReactElement {
  const { t } = useTranslation();
  const label = t(name === 'A' ? 'calculator.matrix.a' : 'calculator.matrix.b');
  return <section className="calc-workbench-card calc-matrix-operand" aria-label={label} onPasteCapture={(event) => {
    const text = event.clipboardData.getData('text/plain');
    if (!/[\n\t;]/.test(text) && !text.trim().startsWith('[') && !(text.includes(',') && !text.includes('('))) return;
    event.preventDefault(); event.stopPropagation();
    try { onChange(readMatrixDraft(text)); } catch { onImportError(); }
  }}>
    <div className="calc-matrix-heading">
      <strong className="calc-matrix-name">{name}</strong>
      <div className="calc-matrix-dimensions">
        <select aria-label={t('calculator.matrix.rows', { name })} value={value.length}
          onChange={(event) => onChange(resizeMatrixDraft(value, Number(event.target.value), value[0].length))}>
          {DIMENSIONS.map((size) => <option key={size} value={size}>{size}</option>)}
        </select><span aria-hidden="true">×</span>
        <select aria-label={t('calculator.matrix.columns', { name })} value={value[0].length}
          onChange={(event) => onChange(resizeMatrixDraft(value, value.length, Number(event.target.value)))}>
          {DIMENSIONS.map((size) => <option key={size} value={size}>{size}</option>)}
        </select>
      </div>
    </div>
    <div className="calc-matrix-brackets">
      <div className="calc-matrix-grid" style={{ '--matrix-columns': value[0].length } as CSSProperties}>
        {value.flatMap((row, i) => row.map((cell, j) => <MatrixCell key={i + ':' + j} value={cell}
          label={t('calculator.matrix.cell', { name, row: i + 1, column: j + 1 })}
          onChange={(text) => onChange(value.map((original, rowIndex) => rowIndex === i ? original.map((entry, columnIndex) => columnIndex === j ? text : entry) : [...original]))} />))}
      </div>
    </div>
  </section>;
}
