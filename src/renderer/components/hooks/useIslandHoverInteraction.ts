

/**
 * @file useIslandHoverInteraction.ts
       
 */

import { useCallback, useEffect } from 'react';
import useIslandStore from '../../store/isLandStore';
import type { IslandState } from './useDynamicIslandShell';
import { STATE_CONFIGS, isMouseInWindow } from '../config/dynamicIslandConfig';
import { resolveHoverLeaveTarget } from './hoverLeaveTarget';

const STATIC_INTERACTION_STATES = new Set(['fileTransfer']);

interface UseIslandHoverInteractionOptions {
  state: IslandState;
  setHover: () => void;
  setIdle: (force?: boolean) => void;
  setLyrics: () => void;
  setLyricsTranslation: () => void;
  setHoverTab: (tab: 'time' | 'lyrics' | 'weather' | 'expand') => void;
  isHoveringRef: React.MutableRefObject<boolean>;
  idleClickExpandRef: React.MutableRefObject<boolean>;
  expandLeaveIdleRef: React.MutableRefObject<boolean>;
  maxExpandLeaveIdleRef: React.MutableRefObject<boolean>;
  enterTimerRef: React.MutableRefObject<ReturnType<typeof setTimeout> | null>;
  leaveTimerRef: React.MutableRefObject<ReturnType<typeof setTimeout> | null>;

  forceClickToHover?: boolean;
}

export function useIslandHoverInteraction(options: UseIslandHoverInteractionOptions): void {
  const {
    state,
    setHover,
    setIdle,
    setLyrics,
    setLyricsTranslation,
    setHoverTab,
    isHoveringRef,
    idleClickExpandRef,
    expandLeaveIdleRef,
    maxExpandLeaveIdleRef,
    enterTimerRef,
    leaveTimerRef,
    forceClickToHover = false,
  } = options;

  const clearAllTimers = useCallback(() => {
    if (enterTimerRef.current !== null) {
      clearTimeout(enterTimerRef.current);
      enterTimerRef.current = null;
    }
    if (leaveTimerRef.current !== null) {
      clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
  }, [enterTimerRef, leaveTimerRef]);

  useEffect(() => {
    let checkTimer: ReturnType<typeof setTimeout> | null = null;
    let aborted = false;
    let mousePassthroughState: boolean | null = null;
    const CHECK_INTERVAL = 50;

    const setMousePassthrough = (enabled: boolean): void => {
      if (mousePassthroughState === enabled) return;
      mousePassthroughState = enabled;
      if (enabled) {
        window.api?.enableMousePassthrough();
      } else {
        window.api?.disableMousePassthrough();
      }
    };

    if (state === 'maxExpand' || state === 'expanded') {
      isHoveringRef.current = true;
    }

    const scheduleCheck = (): void => {
      if (!aborted) {
        checkTimer = setTimeout(() => {
          checkTimer = null;
          void checkMousePosition();
        }, CHECK_INTERVAL);
      }
    };

    const checkMousePosition = async (): Promise<void> => {
      if (aborted) return;

      const inWindow = await isMouseInWindow();
      if (aborted) return;

      if (useIslandStore.getState().uiStateLocked) {
        clearAllTimers();
        scheduleCheck();
        return;
      }

      const config = STATE_CONFIGS[state];

      if (state === 'notification' || state === 'guide' || state === 'fileTransfer') {
        if (inWindow) {
          setMousePassthrough(false);
        }
        scheduleCheck();
        return;
      }

      if (inWindow) {
        if (leaveTimerRef.current !== null) {
          clearTimeout(leaveTimerRef.current);
          leaveTimerRef.current = null;
        }

        if (!isHoveringRef.current && enterTimerRef.current === null) {

          const clickToHoverStates = state === 'idle' || state === 'lyrics' || state === 'lyricsTranslation';
          if (clickToHoverStates && (forceClickToHover || idleClickExpandRef.current)) {
            if (config.mousePassthrough) {
              setMousePassthrough(false);
            }
          } else {
            enterTimerRef.current = setTimeout(() => {
              enterTimerRef.current = null;
              if (aborted || isHoveringRef.current) return;

              isHoveringRef.current = true;
              if (config.mousePassthrough) {
                setMousePassthrough(false);
              }
              setHover();
              if (state === 'lyrics' || state === 'lyricsTranslation') {
                setHoverTab('lyrics');
              }
            });
          }
        }
      } else {
        if (enterTimerRef.current !== null) {
          clearTimeout(enterTimerRef.current);
          enterTimerRef.current = null;
        }

        if ((state === 'idle' || state === 'lyrics' || state === 'lyricsTranslation') && (forceClickToHover || idleClickExpandRef.current) && !isHoveringRef.current) {
          setMousePassthrough(true);
        }

        if (isHoveringRef.current && leaveTimerRef.current === null) {
          const shouldLeave = STATIC_INTERACTION_STATES.has(state)
            ? false
            : state === 'expanded' ? expandLeaveIdleRef.current
              : state === 'maxExpand' ? maxExpandLeaveIdleRef.current
                : true;

          if (shouldLeave) {
            leaveTimerRef.current = setTimeout(() => {
              leaveTimerRef.current = null;
              if (aborted || !isHoveringRef.current) return;

              isHoveringRef.current = false;
              const target = resolveHoverLeaveTarget(useIslandStore.getState(), state === 'hover');
              if (target === 'lyrics') setLyrics();
              else if (target === 'lyricsTranslation') setLyricsTranslation();
              else setIdle(true);
            });
          }
        }
      }

      scheduleCheck();
    };

    void checkMousePosition();

    return () => {
      aborted = true;
      if (checkTimer !== null) clearTimeout(checkTimer);
      clearAllTimers();
    };
  }, [
    state,
    setHover,
    setIdle,
    setLyrics,
    setLyricsTranslation,
    setHoverTab,
    clearAllTimers,
    isHoveringRef,
    idleClickExpandRef,
    expandLeaveIdleRef,
    maxExpandLeaveIdleRef,
    enterTimerRef,
    leaveTimerRef,
    forceClickToHover,
  ]);
}
