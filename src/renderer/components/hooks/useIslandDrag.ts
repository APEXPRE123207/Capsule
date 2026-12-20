

/**
 * @file useIslandDrag.ts
       
 */

import { useCallback, useEffect, useRef } from 'react';
import type { Point } from '../../../tauri/types';
import type { IslandShapeMode, IslandState } from '../../store/types';

const DRAG_THRESHOLD = 4;

interface UseIslandDragOptions {
  shapeMode: IslandShapeMode;
  state: IslandState;
  positionLockedRef: React.MutableRefObject<boolean>;
}

interface UseIslandDragResult {

  wrapClick: (handler: () => void) => () => void;
}

interface DragSession {
  position: Promise<Point | null>;
}

async function readMousePosition(): Promise<Point | null> {
  try {
    const position = await window.api.getMousePosition();
    return position;
  } catch {
    return null;
  }
}

export function useIslandDrag(options: UseIslandDragOptions): UseIslandDragResult {
  const { shapeMode, state, positionLockedRef } = options;
  const isDraggingRef = useRef(false);
  const dragSessionRef = useRef<DragSession | null>(null);
  const hasMovedRef = useRef(false);

  const draggable = shapeMode === 'pill' && (state === 'idle' || state === 'lyrics' || state === 'lyricsTranslation' || state === 'agentVoiceInput');

  useEffect(() => {
    if (!draggable) return;

    let animationFrameId: number | null = null;

    const cancelDrag = (): void => {
      isDraggingRef.current = false;
      dragSessionRef.current = null;
      if (animationFrameId !== null) cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    };

    const applyMovement = async (session: DragSession, position: Promise<Point | null>): Promise<Point | null> => {
      try {
        const [previous, current] = await Promise.all([session.position, position]);
        if (dragSessionRef.current !== session) return null;
        if (!previous || !current || positionLockedRef.current) {
          cancelDrag();
          return null;
        }
        const dx = current.x - previous.x;
        const dy = current.y - previous.y;
        if (!hasMovedRef.current && Math.abs(dx) <= DRAG_THRESHOLD && Math.abs(dy) <= DRAG_THRESHOLD) {
          return previous;
        }
        hasMovedRef.current = true;
        if (dx !== 0 || dy !== 0) window.api.moveWindowDelta(dx, dy);
        return current;
      } catch {
        if (dragSessionRef.current === session) cancelDrag();
        return null;
      }
    };

    const flushPendingMovement = (): void => {
      animationFrameId = null;
      const session = dragSessionRef.current;
      if (!session) return;
      if (positionLockedRef.current) {
        cancelDrag();
        return;
      }

      session.position = applyMovement(session, readMousePosition());
    };

    const scheduleDeltaFlush = (): void => {
      if (animationFrameId !== null) return;
      animationFrameId = requestAnimationFrame(flushPendingMovement);
    };

    const handleMouseDown = (e: MouseEvent): void => {
      if (e.button !== 0 || positionLockedRef.current) return;
      cancelDrag();
      isDraggingRef.current = true;
      hasMovedRef.current = false;
      dragSessionRef.current = { position: readMousePosition() };
    };

    const handleMouseMove = (e: MouseEvent): void => {
      if (!isDraggingRef.current) return;
      if (positionLockedRef.current || (e.buttons & 1) === 0) {
        cancelDrag();
        return;
      }
      scheduleDeltaFlush();
    };

    const handleMouseUp = (e: MouseEvent): void => {
      if (e.button !== 0) return;
      isDraggingRef.current = false;
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
        flushPendingMovement();
      }
    };

    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('blur', cancelDrag);

    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('blur', cancelDrag);
      cancelDrag();

      hasMovedRef.current = false;
    };
  }, [draggable, positionLockedRef]);

  const wrapClick = useCallback((handler: () => void) => async () => {
    try {
      if (hasMovedRef.current) return;
      const session = dragSessionRef.current;
      if (!session) {
        handler();
        return;
      }

      await session.position;
      if (dragSessionRef.current === session && !hasMovedRef.current) handler();
    } catch {

    }
  }, []);

  return { wrapClick };
}
