

import { useRef, useState } from 'react';
import type { Dispatch, DragEvent, RefObject, SetStateAction } from 'react';
import type { UrlFavoriteItem } from '../types/urlFavoritesTypes';

export interface UseUrlFavoritesDndReturn {
  draggingId: number | null;
  dragOverId: number | null;
  dragMovedRef: RefObject<boolean>;
  handleDragStart: (e: DragEvent<HTMLButtonElement>, id: number) => void;
  handleDragOver: (e: DragEvent<HTMLDivElement>, id: number) => void;
  handleDrop: (e: DragEvent<HTMLDivElement>, id: number) => void;
  resetDragState: () => void;
}

export function useUrlFavoritesDnd(
  setFavorites: Dispatch<SetStateAction<UrlFavoriteItem[]>>,
): UseUrlFavoritesDndReturn {
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [dragOverId, setDragOverId] = useState<number | null>(null);
  const dragFromIdRef = useRef<number | null>(null);
  const dragMovedRef = useRef(false);

  const resetDragState = (): void => {
    dragFromIdRef.current = null;
    setDraggingId(null);
    setDragOverId(null);
    window.setTimeout(() => {
      dragMovedRef.current = false;
    }, 0);
  };

  const handleDragStart = (e: DragEvent<HTMLButtonElement>, id: number): void => {
    dragFromIdRef.current = id;
    dragMovedRef.current = false;
    setDraggingId(id);
    setDragOverId(id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(id));
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>, id: number): void => {
    if (dragFromIdRef.current === null) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragFromIdRef.current !== id) dragMovedRef.current = true;
    setDragOverId(id);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>, id: number): void => {
    e.preventDefault();
    const fromId = dragFromIdRef.current;
    if (fromId === null || fromId === id) {
      resetDragState();
      return;
    }

    setFavorites((prev) => {
      const fromIndex = prev.findIndex((item) => item.id === fromId);
      const toIndex = prev.findIndex((item) => item.id === id);
      if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return prev;
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });

    resetDragState();
  };

  return {
    draggingId,
    dragOverId,
    dragMovedRef,
    handleDragStart,
    handleDragOver,
    handleDrop,
    resetDragState,
  };
}
