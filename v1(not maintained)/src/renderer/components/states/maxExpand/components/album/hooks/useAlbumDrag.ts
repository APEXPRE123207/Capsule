



import { useState } from 'react';
import type { DragEvent } from 'react';
import type { UseAlbumDragReturn } from '../types/albumTypes';


export function useAlbumDrag(onDropFiles: (files: FileList | File[] | null) => void): UseAlbumDragReturn {
  const [dragOverPage, setDragOverPage] = useState(false);

  const handleDragOver = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    if (!dragOverPage) setDragOverPage(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>): void => {
    if (event.currentTarget === event.target) setDragOverPage(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>): void => {
    event.preventDefault();
    setDragOverPage(false);
    const files = event.dataTransfer?.files;
    if (files) onDropFiles(files);
  };

  return { dragOverPage, handleDragOver, handleDragLeave, handleDrop };
}
