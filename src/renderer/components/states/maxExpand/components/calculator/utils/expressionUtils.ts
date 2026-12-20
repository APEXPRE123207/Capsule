

/**
 * @file expressionUtils.ts
       
 */

export function findClosingParenthesis(value: string, openIndex: number): number {
  let depth = 1;
  for (let index = openIndex + 1; index < value.length; index += 1) {
    if (value[index] === '(') depth += 1;
    if (value[index] === ')') depth -= 1;
    if (depth === 0) return index;
  }
  return -1;
}

function findCommaAtDepth0(content: string): number {
  let depth = 0;
  for (let index = 0; index < content.length; index += 1) {
    if (content[index] === '(') depth += 1;
    if (content[index] === ')') depth -= 1;
    if (depth === 0 && content[index] === ',') return index;
  }
  return -1;
}

export function normalizeBinaryFunctionExpression(
  expression: string,
  functionName: string,
  format: (left: string, right: string) => string,
): string {
  const marker = `${functionName}(`;
  let result = '';
  let cursor = 0;

  while (cursor < expression.length) {
    const start = expression.indexOf(marker, cursor);
    if (start < 0) {
      result += expression.slice(cursor);
      break;
    }

    result += expression.slice(cursor, start);
    let depth = 1;
    let end = start + marker.length;
    while (end < expression.length && depth > 0) {
      if (expression[end] === '(') depth += 1;
      if (expression[end] === ')') depth -= 1;
      end += 1;
    }

    if (depth !== 0) {
      result += expression.slice(start);
      break;
    }

    const content = expression.slice(start + marker.length, end - 1);
    const separator = findCommaAtDepth0(content);
    if (separator < 0) {
      result += expression.slice(start, end);
    } else {
      const left = normalizeBinaryFunctionExpression(content.slice(0, separator), functionName, format);
      const right = normalizeBinaryFunctionExpression(content.slice(separator + 1), functionName, format);
      result += format(left, right);
    }
    cursor = end;
  }

  return result;
}

export function normalizeRootExpression(expression: string): string {
  return normalizeBinaryFunctionExpression(
    expression,
    'root',
    (index, radicand) => `nthRoot(${radicand},${index})`,
  );
}

export function normalizeCbrtExpression(expression: string): string {
  const marker = 'cbrt(';
  let result = '';
  let cursor = 0;

  while (cursor < expression.length) {
    const start = expression.indexOf(marker, cursor);
    if (start < 0) {
      result += expression.slice(cursor);
      break;
    }

    result += expression.slice(cursor, start);
    let depth = 1;
    let end = start + marker.length;
    while (end < expression.length && depth > 0) {
      if (expression[end] === '(') depth += 1;
      if (expression[end] === ')') depth -= 1;
      end += 1;
    }

    if (depth !== 0) {
      result += expression.slice(start);
      break;
    }

    const argument = normalizeCbrtExpression(expression.slice(start + marker.length, end - 1));
    result += `(${argument})^(1/3)`;
    cursor = end;
  }

  return result;
}

export function normalizeLogarithmExpression(expression: string): string {
  return normalizeBinaryFunctionExpression(
    expression,
    'logn',
    (base, value) => `(log(${value})/log(${base}))`,
  );
}

export function normalizeFractionExpression(expression: string): string {
  return normalizeBinaryFunctionExpression(
    expression,
    'frac',
    (numerator, denominator) => `(${numerator})/(${denominator})`,
  );
}

export function normalizeExpressionForPlot(expression: string): string {

  const plotted = expression.replace(/\blog\s*\(/g, 'log10(').replace(/\bln\s*\(/g, 'log(');
  return normalizeCbrtExpression(
    normalizeRootExpression(
      normalizeFractionExpression(
        normalizeLogarithmExpression(plotted),
      ),
    ),
  )
    .replaceAll('arcsin(', 'asin(')
    .replaceAll('arccos(', 'acos(')
    .replaceAll('arctan(', 'atan(')
    .replaceAll('π', 'PI')
    .replaceAll('×', '*')
    .replaceAll('÷', '/')
    .replace(/(?<![a-zA-Z])e\^[(]/g, 'exp(');
}
