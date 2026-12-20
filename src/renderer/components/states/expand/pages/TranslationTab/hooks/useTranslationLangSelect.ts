

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { computeLangMenuStyle } from '../utils/translationUtils';
import type { UseTranslationLangSelectReturn } from '../types/translationTypes';

export function useTranslationLangSelect(optionCount: number): UseTranslationLangSelectReturn {
  const [open, setOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState<CSSProperties>({});
  const wrapperRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || !wrapperRef.current) return;

    const rect = wrapperRef.current.getBoundingClientRect();
    const containerRect = wrapperRef.current.closest('.translation-tab')?.getBoundingClientRect();
    const containerBottom = containerRect?.bottom ?? window.innerHeight;
    setMenuStyle(computeLangMenuStyle(rect, containerBottom, optionCount));
  }, [open, optionCount]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent): void => {
      const target = event.target as Node;
      if (wrapperRef.current?.contains(target)) return;
      if (menuRef.current?.contains(target)) return;
      setOpen(false);
    };

    if (open) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  return { open, setOpen, menuStyle, wrapperRef, menuRef };
}
