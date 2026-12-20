

import { useCallback, useEffect, useState } from 'react';

let lastGuidePage = 0;

export interface UseGuidePageResult {
  page: number;
  setPage: (updater: number | ((prev: number) => number)) => void;
  isLast: boolean;
  handlePrev: () => void;
  handleNext: (onFinish: () => void) => void;
  resetGuideState: () => void;
}

export function useGuidePage(pageCount: number): UseGuidePageResult {
  const [page, setPageState] = useState(() => lastGuidePage);

  const isLast = page === pageCount - 1;

  useEffect(() => {
    lastGuidePage = page;
  }, [page]);

  useEffect(() => {
    if (page <= pageCount - 1) return;
    setPageState(Math.max(pageCount - 1, 0));
  }, [pageCount, page]);

  const handlePrev = useCallback(() => {
    setPageState((p) => Math.max(0, p - 1));
  }, []);

  const handleNext = useCallback((onFinish: () => void) => {
    if (isLast) {
      onFinish();
    } else {
      setPageState((p) => p + 1);
    }
  }, [isLast]);

  const setPage = useCallback((updater: number | ((prev: number) => number)) => {
    if (typeof updater === 'number') {
      setPageState(updater);
      return;
    }
    setPageState(updater);
  }, []);

  const resetGuideState = useCallback(() => {
    lastGuidePage = 0;
  }, []);

  return {
    page,
    setPage,
    isLast,
    handlePrev,
    handleNext,
    resetGuideState,
  };
}
