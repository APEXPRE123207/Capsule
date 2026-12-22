

export type CalculatorErrorCode = 'divisionByZero' | 'domain' | 'incomplete' | 'syntax' | 'unboundVariable' | 'unknownFunction' | 'range' | 'convergence' | 'overflow' | 'complexMode' | 'invalid';

export function getCalculatorErrorCode(error: unknown): CalculatorErrorCode {
  const message = error instanceof Error ? error.message : '';
  if (message === 'Complex mode required') return 'complexMode';
  if (message === 'Division by zero') return 'divisionByZero';
  if (message.startsWith('Invalid domain') || message.startsWith('Invalid logarithm') || message === 'Invalid factorial') return 'domain';
  if (message === 'Expected value' || message === 'Missing token') return 'incomplete';
  if (message === 'Unexpected token') return 'syntax';
  if (message === 'Unbound variable') return 'unboundVariable';
  if (message === 'Unknown function') return 'unknownFunction';
  if (message.includes('range') || message.includes('arguments')) return 'range';
  if (message.includes('converge')) return 'convergence';
  if (message === 'Non-finite result') return 'overflow';
  return 'invalid';
}
