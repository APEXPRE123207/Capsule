

import { useCallback, useEffect, useRef, useState } from 'react';
import { FEEDBACK_DURATION_MS } from '../config/clipboardHistoryConfig';
import type { UseClipboardHistoryFeedbackReturn } from '../types/clipboardHistoryTypes';

export function useClipboardHistoryFeedback(): UseClipboardHistoryFeedbackReturn {
  const [copyFeedback, setCopyFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const copyFeedbackTimerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (copyFeedbackTimerRef.current !== null) {
      window.clearTimeout(copyFeedbackTimerRef.current);
    }
  }, []);

  const showCopyFeedback = useCallback((type: 'success' | 'error', text: string): void => {
    setCopyFeedback({ type, text });
    if (copyFeedbackTimerRef.current !== null) {
      window.clearTimeout(copyFeedbackTimerRef.current);
    }
    copyFeedbackTimerRef.current = window.setTimeout(() => {
      setCopyFeedback(null);
      copyFeedbackTimerRef.current = null;
    }, FEEDBACK_DURATION_MS);
  }, []);

  return { copyFeedback, showCopyFeedback };
}
