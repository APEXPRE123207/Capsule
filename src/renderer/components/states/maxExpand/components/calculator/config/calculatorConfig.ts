

/**
 * @file calculatorConfig.ts
       
 */

import { CalculatorIcon, SvgIcon } from '../../../../../../utils/SvgIcon';
import { createInitialFormula } from '../utils/formulaDocumentUtils';
import type { CalcState, CalcButtonDef, CalcSidebarNavItem } from '../types/calculatorTypes';

const INITIAL_FORMULA = createInitialFormula();

export const INITIAL_STATE: CalcState = {
  answer: null,
  document: INITIAL_FORMULA.document,
  result: null,
  cursor: INITIAL_FORMULA.cursor,
};

export const CALC_SIDEBAR_NAV_ITEMS: CalcSidebarNavItem[] = [
  { mode: 'arithmetic', icon: CalculatorIcon.ARITHMETIC, labelKey: 'calculator.modes.arithmetic', defaultLabel: 'Basic' },
  { mode: 'scientific', icon: CalculatorIcon.SCIENTIFIC, labelKey: 'calculator.modes.scientific', defaultLabel: 'Scientific' },
  { mode: 'coordinate', icon: CalculatorIcon.COORDINATE, labelKey: 'calculator.modes.coordinate', defaultLabel: 'Graph' },
  { mode: 'unitConversion', icon: CalculatorIcon.PLUS_MINUS, labelKey: 'calculator.modes.unitConversion', defaultLabel: 'Units' },
  { mode: 'equation', icon: SvgIcon.EQUATION, labelKey: 'calculator.equation.title', defaultLabel: 'Equation Solver' },
  { mode: 'complex', icon: CalculatorIcon.ROOT, labelKey: 'calculator.complex.title', defaultLabel: 'Complex' },
  { mode: 'matrix', icon: CalculatorIcon.SIGMA, labelKey: 'calculator.matrix.title', defaultLabel: 'Matrix' },
  { mode: 'history', icon: CalculatorIcon.HISTORY, labelKey: 'calculator.history.title', defaultLabel: 'History' },
];

export const BUTTON_LAYOUT: CalcButtonDef[][] = [
  [
    { label: 'C', alt: 'C', action: 'clear', className: 'calc-btn-func' },
    { tex: '\\pm', alt: '±', action: 'toggleSign', className: 'calc-btn-func' },
    { tex: '\\%', alt: '%', action: 'percentage', className: 'calc-btn-func' },
    { tex: '\\div', alt: '÷', action: 'operator', value: '÷', className: 'calc-btn-op' },
  ],
  [
    { label: '7', alt: '7', action: 'digit', value: '7' },
    { label: '8', alt: '8', action: 'digit', value: '8' },
    { label: '9', alt: '9', action: 'digit', value: '9' },
    { tex: '\\times', alt: '×', action: 'operator', value: '×', className: 'calc-btn-op' },
  ],
  [
    { label: '4', alt: '4', action: 'digit', value: '4' },
    { label: '5', alt: '5', action: 'digit', value: '5' },
    { label: '6', alt: '6', action: 'digit', value: '6' },
    { tex: '-', alt: '-', action: 'operator', value: '-', className: 'calc-btn-op' },
  ],
  [
    { label: '1', alt: '1', action: 'digit', value: '1' },
    { label: '2', alt: '2', action: 'digit', value: '2' },
    { label: '3', alt: '3', action: 'digit', value: '3' },
    { tex: '+', alt: '+', action: 'operator', value: '+', className: 'calc-btn-op' },
  ],
  [
    { label: '0', alt: '0', action: 'digit', value: '0' },
    { label: '.', alt: '.', action: 'dot' },
    { icon: CalculatorIcon.BACKSPACE, alt: '⌫', action: 'backspace' },
    { label: '=', alt: '=', action: 'equals', className: 'calc-btn-equals' },
  ],
];

export const SCIENTIFIC_FN_LAYOUT: CalcButtonDef[][] = [
  [
    { label: 'sin', tex: '\\sin', alt: 'sin', action: 'scientific', value: 'sin', className: 'calc-btn-sci' },
    { label: 'cos', tex: '\\cos', alt: 'cos', action: 'scientific', value: 'cos', className: 'calc-btn-sci' },
    { label: 'tan', tex: '\\tan', alt: 'tan', action: 'scientific', value: 'tan', className: 'calc-btn-sci' },
    { label: 'π', tex: '\\pi', alt: 'π', action: 'scientific', value: 'pi', className: 'calc-btn-sci' },
  ],
  [
    { label: 'sin⁻¹', tex: '\\sin^{-1}', alt: 'sin⁻¹', action: 'scientific', value: 'arcsin', className: 'calc-btn-sci' },
    { label: 'cos⁻¹', tex: '\\cos^{-1}', alt: 'cos⁻¹', action: 'scientific', value: 'arccos', className: 'calc-btn-sci' },
    { label: 'tan⁻¹', tex: '\\tan^{-1}', alt: 'tan⁻¹', action: 'scientific', value: 'arctan', className: 'calc-btn-sci' },
    { label: 'e', tex: 'e', alt: 'e', action: 'scientific', value: 'e', className: 'calc-btn-sci' },
  ],
  [
    { label: 'x²', tex: 'x^2', alt: 'x²', action: 'scientific', value: 'square', className: 'calc-btn-sci' },
    { label: 'x³', tex: 'x^3', alt: 'x³', action: 'scientific', value: 'cube', className: 'calc-btn-sci' },
    { label: 'x!', tex: 'x!', alt: 'x!', action: 'scientific', value: 'factorial', className: 'calc-btn-sci' },
    { label: 'eˣ', tex: 'e^x', alt: 'eˣ', action: 'scientific', value: 'exp', className: 'calc-btn-sci' },
  ],
  [
    { label: '√', tex: '\\sqrt{x}', alt: '√', action: 'scientific', value: 'sqrt', className: 'calc-btn-sci' },
    { label: '∛', tex: '\\sqrt[3]{x}', alt: '∛', action: 'scientific', value: 'cbrt', className: 'calc-btn-sci' },
    { label: 'log', tex: '\\log', alt: 'log', action: 'scientific', value: 'log', className: 'calc-btn-sci' },
    { label: 'ln', tex: '\\ln', alt: 'ln', action: 'scientific', value: 'ln', className: 'calc-btn-sci' },
  ],
  [
    { label: '1/x', tex: '\\frac{1}{x}', alt: '1/x', action: 'scientific', value: 'reciprocal', className: 'calc-btn-sci' },
    { label: '|x|', tex: '|x|', alt: '|x|', action: 'scientific', value: 'abs', className: 'calc-btn-sci' },
    { label: 'n√', tex: '\\sqrt[n]{x}', alt: 'n√', action: 'scientific', value: 'nthroot', className: 'calc-btn-sci' },
    { label: 'xʸ', tex: 'x^y', alt: 'xʸ', action: 'scientific', value: 'pow', className: 'calc-btn-sci' },
  ],
  [
    { label: 'logₙ', tex: '\\log_n', alt: 'logₙ', labelKey: 'calculator.functions.logn', action: 'scientific', value: 'logn', className: 'calc-btn-sci' },
    { label: 'a⁄b', tex: '\\frac{a}{b}', alt: 'a⁄b', labelKey: 'calculator.functions.fraction', action: 'scientific', value: 'fraction', className: 'calc-btn-sci' },
    { label: 'Σ', tex: '\\sum', alt: 'Σ', labelKey: 'calculator.functions.sum', action: 'scientific', value: 'sum', className: 'calc-btn-sci' },
    { label: '∫', tex: '\\int', alt: '∫', labelKey: 'calculator.functions.integral', action: 'scientific', value: 'integral', className: 'calc-btn-sci' },
  ],
  [
    { label: 'd/dx', tex: '\\frac{d}{dx}', alt: 'd/dx', labelKey: 'calculator.functions.derivative', action: 'scientific', value: 'derivative', className: 'calc-btn-sci' },
    { label: 'x', tex: 'x', alt: 'x', labelKey: 'calculator.functions.variable', action: 'scientific', value: 'variable', className: 'calc-btn-sci' },
  ],
];
