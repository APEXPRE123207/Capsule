

import { type RefObject, useEffect, useRef } from 'react';
import { useIslandContentActive } from '../../../hooks/islandContentActivity';
import type { ExpandTab } from '../../../../store/types';
import type { NavDotId } from '../types/expandTypes';
import { navigationWheelStepper } from '../../../../utils/wheelStep';

interface UseExpandWheelNavOptions {
  contentRef: RefObject<HTMLDivElement | null>;
  expandTabRef: RefObject<ExpandTab>;
  navDotsRef: RefObject<NavDotId[]>;
  setExpandTab: (tab: ExpandTab) => void;
  setHover: () => void;
  handleSetMaxExpand: () => void;
  setSlideDir: (dir: 'left' | 'right') => void;
}

export function useExpandWheelNav({
  contentRef,
  expandTabRef,
  navDotsRef,
  setExpandTab,
  setHover,
  handleSetMaxExpand,
  setSlideDir,
}: UseExpandWheelNavOptions): void {
  const active = useIslandContentActive();
  const handleSetMaxExpandRef = useRef(handleSetMaxExpand);
  handleSetMaxExpandRef.current = handleSetMaxExpand;

  useEffect(() => {
    if (!active) return;
    const el = contentRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent): void => {
      const target = e.target as HTMLElement;
      if (target.closest('.ov-dash-todo-list')) return;
      if (target.closest('.ov-dash-apps')) return;
      if (target.closest('.ov-dash-url-favorites-list')) return;
      if (target.closest('.ov-dash-break-reminder-list')) return;
      if (target.closest('.tools-app-list-body')) return;
      if (target.closest('.translation-editor-textarea')) return;
      e.preventDefault();
      const step = navigationWheelStepper.consume(e);
      if (step === 0) return;
      const cur = expandTabRef.current;
      const dots = navDotsRef.current;
      const currentIndex = dots.findIndex((d) => d === cur);
      if (currentIndex < 0) return;
      const nextId: NavDotId = dots[(currentIndex + step + dots.length) % dots.length];
      if (nextId === 'hover') { setHover(); return; }
      if (nextId === 'maxExpand') { handleSetMaxExpandRef.current(); return; }
      const curIdx = dots.indexOf(expandTabRef.current);
      const nextIdx = dots.indexOf(nextId);
      setSlideDir(nextIdx >= curIdx ? 'right' : 'left');
      setExpandTab(nextId);
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [active, contentRef, expandTabRef, navDotsRef, setExpandTab, setHover, setSlideDir]);
}
