




export const CalculatorIcon = {
  ARITHMETIC: '../svg/calculator/ARITHMETIC.svg',
  BACKSPACE: '../svg/calculator/BACKSPACE.svg',
  CLEAR: '../svg/calculator/CLEAR.svg',
  COLLAPSE: '../svg/app/COLLAPSE.svg',
  COORDINATE: '../svg/calculator/COORDINATE.svg',
  DIVISION: '../svg/calculator/DIVISION.svg',
  EXPAND: '../svg/app/EXPAND.svg',
  FRACTION: '../svg/calculator/FRACTION.svg',
  HISTORY: '../svg/calculator/HISTORY.svg',
  INTEGRATION: '../svg/calculator/INTEGRATION.svg',
  MINUS: '../svg/calculator/MINUS.svg',
  MULTIPLICATION: '../svg/calculator/MULTIPLICATION.svg',
  N_ROOT: '../svg/calculator/N_ROOT.svg',
  PERCENTAGE: '../svg/calculator/PERCENTAGE.svg',
  PI: '../svg/calculator/PI.svg',
  PLUS: '../svg/calculator/PLUS.svg',
  PLUS_MINUS: '../svg/calculator/PLUS_MINUS.svg',
  ROOT: '../svg/calculator/ROOT.svg',
  SCIENTIFIC: '../svg/calculator/SCIENTIFIC.svg',
  SIGMA: '../svg/calculator/SIGMA.svg',
} as const;

export type CalculatorIconKey = keyof typeof CalculatorIcon;
