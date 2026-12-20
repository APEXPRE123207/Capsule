

import { useCallback, useEffect, useRef, useState, type MutableRefObject, type WheelEvent } from 'react';
import type { GuidePage } from '../config/guideContentConfig';
import { createWheelStepper, type WheelStepper } from '../../../../utils/wheelStep';

interface UseGuideCardScrollParams {
  page: number;
  guidePages: GuidePage[];
  interactionCardsLength: number;
  musicCardsLength: number;
  toolCardsLength: number;
  settingCardsLength: number;
}

export interface UseGuideCardScrollResult {
  cardIndex: number;
  animDirRef: MutableRefObject<'up' | 'down'>;
  handleCardWheel: (e: WheelEvent) => void;
}

export function useGuideCardScroll({
  page,
  guidePages,
  interactionCardsLength,
  musicCardsLength,
  toolCardsLength,
  settingCardsLength,
}: UseGuideCardScrollParams): UseGuideCardScrollResult {
  const [cardIndex, setCardIndex] = useState(0);
  const animDirRef = useRef<'up' | 'down'>('down');
  const wheelStepperRef = useRef<WheelStepper | null>(null);
  if (!wheelStepperRef.current) {
    wheelStepperRef.current = createWheelStepper({ threshold: 65, cooldownMs: 320, gestureIdleMs: 140 });
  }
  const cardCountRef = useRef(interactionCardsLength);

  useEffect(() => {
    const p = guidePages[page];
    if (p?.interactive === 'basic') cardCountRef.current = interactionCardsLength;
    else if (p?.interactive === 'music') cardCountRef.current = musicCardsLength;
    else if (p?.interactive === 'tools') cardCountRef.current = toolCardsLength;
    else if (p?.interactive === 'settings') cardCountRef.current = settingCardsLength;
    else cardCountRef.current = 0;
    wheelStepperRef.current?.reset();
    setCardIndex(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const handleCardWheel = useCallback((e: WheelEvent) => {
    e.stopPropagation();
    const step = wheelStepperRef.current?.consume(e) ?? 0;
    if (step === 0) return;

    if (step > 0) {
      animDirRef.current = 'down';
      setCardIndex((prev) => Math.min(prev + 1, cardCountRef.current - 1));
    } else {
      animDirRef.current = 'up';
      setCardIndex((prev) => Math.max(prev - 1, 0));
    }
  }, []);

  return {
    cardIndex,
    animDirRef,
    handleCardWheel,
  };
}
