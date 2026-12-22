



import type { CalculatorErrorCode } from '../utils/calculatorErrorUtils';

export type CalcOperator = '+' | '-' | '×' | '÷';

export type CalcAngleUnit = 'degree' | 'radian';
export type CalcButtonAction =
  | 'digit'
  | 'operator'
  | 'equals'
  | 'clear'
  | 'backspace'
  | 'dot'
  | 'toggleSign'
  | 'percentage'
  | 'scientific';

export type ScientificFn =
  | 'sin' | 'cos' | 'tan'
  | 'arcsin' | 'arccos' | 'arctan'
  | 'log' | 'ln' | 'logn'
  | 'sqrt' | 'cbrt' | 'nthroot'
  | 'square' | 'cube' | 'reciprocal'
  | 'factorial' | 'abs'
  | 'pi' | 'e'
  | 'pow' | 'exp' | 'variable'
  | 'fraction' | 'sum' | 'integral' | 'derivative';

export type FormulaStructureKind = 'logn' | 'fraction' | 'sum' | 'integral' | 'derivative' | 'sqrt' | 'root';
export type FormulaSlotName = 'base' | 'value' | 'numerator' | 'denominator' | 'body' | 'lower' | 'upper' | 'point' | 'index' | 'radicand';

export interface FormulaStructure {
  id: string;
  kind: FormulaStructureKind;
  slots: Partial<Record<FormulaSlotName, FormulaDocument>>;
}

export type FormulaSegment =
  | { type: 'text'; value: string }
  | { type: 'structure'; value: FormulaStructure };

export interface FormulaDocument {
  segments: FormulaSegment[];
}

export interface FormulaPathStep {
  segmentIndex: number;
  slot: FormulaSlotName;
}

export interface FormulaCursor {
  path: FormulaPathStep[];
  segmentIndex: number;
  offset: number;
}

export interface CalcState {
  errorCode?: CalculatorErrorCode | null;
  answer: number | null;
  document: FormulaDocument;
  result: string | null;
  cursor: FormulaCursor;
}

export interface UseCalculatorReturn {
  errorCode?: CalculatorErrorCode | null;
  document: FormulaDocument;
  formula: string;
  result: string | null;

  calculationSequence: number;
  cursor: FormulaCursor;
  angleUnit: CalcAngleUnit;
  setAngleUnit: (unit: CalcAngleUnit) => void;
  restoreFormula: (document: FormulaDocument, unit: CalcAngleUnit) => void;
  answer: number | null;
  inputAnswer: () => void;
  inputDigit: (digit: string) => void;
  inputDot: () => void;
  inputOperator: (operator: CalcOperator) => void;
  inputText: (text: string) => void;
  calculate: () => void;
  clear: () => void;
  backspace: () => void;
  deleteForward: () => void;
  moveCursor: (cursor: FormulaCursor) => void;
  moveCursorHorizontal: (direction: -1 | 1) => void;
  moveCursorBoundary: (boundary: 'start' | 'end') => void;
  toggleSign: () => void;
  percentage: () => void;
  applyScientific: (fn: ScientificFn) => void;
  currentValue: number;
}

export interface CalcButtonDef {
  label?: string;

  tex?: string;
  icon?: string;
  alt: string;

  labelKey?: string;
  action: CalcButtonAction;
  value?: string;
  className?: string;
}

export type CalcMode = 'arithmetic' | 'scientific' | 'coordinate' | 'unitConversion' | 'equation' | 'complex' | 'matrix' | 'history';

export interface CalcSidebarNavItem {
  mode: CalcMode;
  icon: string;
  labelKey: string;
  defaultLabel: string;
}
