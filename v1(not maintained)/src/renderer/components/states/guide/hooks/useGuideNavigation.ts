

import type { MutableRefObject, WheelEvent } from 'react';
import type { GuidePage } from '../config/guideContentConfig';
import { useGuidePage } from './useGuidePage';
import { useGuideCardScroll } from './useGuideCardScroll';

export interface UseGuideNavigationParams {
  guidePages: GuidePage[];
  interactionCardsLength: number;
  musicCardsLength: number;
  toolCardsLength: number;
  settingCardsLength: number;
}

export interface UseGuideNavigationResult {
  page: number;
  setPage: (updater: number | ((prev: number) => number)) => void;
  cardIndex: number;
  animDirRef: MutableRefObject<'up' | 'down'>;
  isLast: boolean;
  handleCardWheel: (e: WheelEvent) => void;
  handlePrev: () => void;
  handleNext: (onFinish: () => void) => void;
  resetGuideState: () => void;
}

export function useGuideNavigation({
  guidePages,
  interactionCardsLength,
  musicCardsLength,
  toolCardsLength,
  settingCardsLength,
}: UseGuideNavigationParams): UseGuideNavigationResult {
  const {
    page,
    setPage,
    isLast,
    handlePrev,
    handleNext,
    resetGuideState,
  } = useGuidePage(guidePages.length);

  const {
    cardIndex,
    animDirRef,
    handleCardWheel,
  } = useGuideCardScroll({
    page,
    guidePages,
    interactionCardsLength,
    musicCardsLength,
    toolCardsLength,
    settingCardsLength,
  });

  return {
    page,
    setPage,
    cardIndex,
    animDirRef,
    isLast,
    handleCardWheel,
    handlePrev,
    handleNext,
    resetGuideState,
  };
}
