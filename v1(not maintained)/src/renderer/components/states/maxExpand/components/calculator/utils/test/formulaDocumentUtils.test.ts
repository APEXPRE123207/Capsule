



import { describe, expect, it } from 'vitest';
import {
  createInitialFormula,
  deleteFormulaContent,
  insertFormulaStructure,
  insertFormulaText,
  moveFormulaCursor,
  serializeFormulaDocument,
} from '../formulaDocumentUtils';

describe('formulaDocumentUtils', () => {
  it('将结构槽位序列化为规范 DSL', () => {
    const initial = createInitialFormula();
    const fraction = insertFormulaStructure(initial.document, initial.cursor, 'fraction');
    const numerator = insertFormulaText(fraction.document, fraction.cursor, '1');
    const denominatorCursor = moveFormulaCursor(numerator.document, numerator.cursor, 1);
    const denominator = insertFormulaText(numerator.document, denominatorCursor, '2');

    expect(serializeFormulaDocument(denominator.document)).toBe('frac(1,2)');
  });

  it('支持在结构槽位中嵌套结构', () => {
    const initial = createInitialFormula();
    const integral = insertFormulaStructure(initial.document, initial.cursor, 'integral');
    const nested = insertFormulaStructure(integral.document, integral.cursor, 'fraction');

    expect(serializeFormulaDocument(nested.document)).toBe('integral(,frac(,),)');
  });

  it('分别序列化平方根与带指数根式', () => {
    const initial = createInitialFormula();
    const squareRoot = insertFormulaStructure(initial.document, initial.cursor, 'sqrt');
    const squareRadicand = insertFormulaText(squareRoot.document, squareRoot.cursor, '9');
    const nthRoot = insertFormulaStructure(initial.document, initial.cursor, 'root');
    const index = insertFormulaText(nthRoot.document, nthRoot.cursor, '3');
    const radicandCursor = moveFormulaCursor(index.document, index.cursor, 1);
    const radicand = insertFormulaText(index.document, radicandCursor, '8');

    expect(serializeFormulaDocument(squareRadicand.document)).toBe('sqrt(9)');
    expect(serializeFormulaDocument(radicand.document)).toBe('root(3,8)');
  });

  it('在文本边界原子删除相邻结构', () => {
    const initial = createInitialFormula();
    const fraction = insertFormulaStructure(initial.document, initial.cursor, 'fraction');
    const deletedFromSlot = deleteFormulaContent(fraction.document, fraction.cursor, -1);
    const deletedFromOutside = deleteFormulaContent(
      fraction.document,
      { path: [], segmentIndex: 2, offset: 0 },
      -1,
    );

    expect(serializeFormulaDocument(deletedFromSlot.document)).toBe('');
    expect(serializeFormulaDocument(deletedFromOutside.document)).toBe('');
    expect(deletedFromOutside.cursor).toEqual({ path: [], segmentIndex: 0, offset: 0 });
  });
});