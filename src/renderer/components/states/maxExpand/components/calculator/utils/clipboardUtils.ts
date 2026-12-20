

export function normalizePastedFormula(text: string): string {
  if (text.length > 5000) throw new Error('Formula too long');
  return text.trim().replace(/^y\s*=\s*/i, '').replaceAll('−', '-').replaceAll('–', '-')
    .replaceAll('＊', '*').replaceAll('／', '/').replaceAll('²', '^2').replaceAll('³', '^3')
    .replace(/√\s*\(/g, 'sqrt(').replace(/\basin\(/gi, 'arcsin(').replace(/\bacos\(/gi, 'arccos(').replace(/\batan\(/gi, 'arctan(')
    .replace(/\bpi\b/gi, 'π').replace(/\s+/g, '');
}
