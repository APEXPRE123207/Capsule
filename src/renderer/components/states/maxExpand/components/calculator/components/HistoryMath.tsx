

import { useMemo, type ReactElement } from 'react';
import katex from 'katex';
import type { HistoryMathPart } from '../utils/historyMathUtils';

export function HistoryMath({ part }: { part: HistoryMathPart }): ReactElement {
  const html = useMemo(() => {
    if (!part.tex) return null;
    try { return katex.renderToString(part.tex, { displayMode: true, throwOnError: true, trust: false, strict: 'ignore' }); }
    catch { return null; }
  }, [part.tex]);
  return html
    ? <span className="calc-history-math" role="math" aria-label={part.text}><span aria-hidden="true" dangerouslySetInnerHTML={{ __html: html }} /></span>
    : <span className="calc-history-text">{part.text}</span>;
}
