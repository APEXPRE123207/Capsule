

/**
 * @file useToolboxNavigation.ts
       
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_TOOLBOX_NAV_ORDER, TOOLBOX_NAV_CARD_MAP, TOOLBOX_NAV_CONFIG_STORE_KEY } from '../../tools/config/commonToolboxConfig';
import { applyToolboxNavEdits, getHiddenToolboxCards, getVisibleToolboxCards, readToolboxNavConfig, searchToolboxCards } from '../utils/toolboxNavigation';
import type { ToolboxNavEdit } from '../utils/toolboxNavigation';
import type { TFunction } from 'i18next';
import type { DragEvent } from 'react';
import type { DownloadPageKey } from '../../tools/config/downloadToolConfig';
import type { FileCompressionPageKey } from '../../tools/config/fileCompressionToolConfig';
import type { FormatFactoryPageKey } from '../../tools/config/formatFactoryToolConfig';
import type { ToolboxIndexCardId, ToolboxSidebarKey, ToolboxNavigationState } from '../types';

export function useToolboxNavigation(t: TFunction, language: string): ToolboxNavigationState {
  const [activeSidebar, setActiveSidebar] = useState<ToolboxSidebarKey>('index');
  const [downloadPage, setDownloadPage] = useState<DownloadPageKey>('create');
  const [fileCompressionPage, setFileCompressionPage] = useState<FileCompressionPageKey>('imageCompression');
  const [formatFactoryPage, setFormatFactoryPage] = useState<FormatFactoryPageKey>('image');
  const [navOrder, setNavOrder] = useState<ToolboxIndexCardId[]>(DEFAULT_TOOLBOX_NAV_ORDER);
  const [hiddenNavOrder, setHiddenNavOrder] = useState<ToolboxIndexCardId[]>([]);
  const [navEditMode, setNavEditMode] = useState(false);
  const [navSaving, setNavSaving] = useState(false);
  const [navSaveError, setNavSaveError] = useState(false);
  const editsRef = useRef<ToolboxNavEdit[]>([]);
  const editedRef = useRef(false);
  const savingRef = useRef(false);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);
  const dragIdxRef = useRef<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const visibleCards = useMemo(() => getVisibleToolboxCards(navOrder), [navOrder]);

  const hiddenCards = useMemo(() => getHiddenToolboxCards(hiddenNavOrder, visibleCards), [hiddenNavOrder, visibleCards]);

  const searchResults = useMemo(() => searchToolboxCards(searchQuery, t), [searchQuery, language, t]);

  const persistToolboxNavConfig = async (): Promise<boolean> => {
    if (savingRef.current) return false;
    savingRef.current = true;
    setNavSaving(true);
    setNavSaveError(false);
    try {

      const commit = async (attempt: number): Promise<void> => {
        const { raw, config } = await readToolboxNavConfig();
        const next = applyToolboxNavEdits(config, editsRef.current);
        const result = await window.api.storeCompareAndSwap(TOOLBOX_NAV_CONFIG_STORE_KEY, raw, next);
        if (result === 'conflict') {
          if (attempt >= 4) throw new Error('Toolbox navigation save conflicts exceeded retry limit');
          return commit(attempt + 1);
        }
        if (result !== 'updated') throw new Error('Toolbox navigation save failed');
        setNavOrder(next.visibleOrder);
        setHiddenNavOrder(next.hiddenOrder);
        editsRef.current = [];
      };
      await commit(0);
      return true;
    } catch {
      setNavSaveError(true);
      setNavEditMode(true);
      return false;
    } finally {
      savingRef.current = false;
      setNavSaving(false);
    }
  };

  const resetToolboxNavConfig = (): void => {
    if (savingRef.current) return;
    editedRef.current = true;
    editsRef.current = [{ type: 'reset' }];
    const nextVisible = [...DEFAULT_TOOLBOX_NAV_ORDER];
    const nextHidden: ToolboxIndexCardId[] = [];
    setNavOrder(nextVisible);
    setHiddenNavOrder(nextHidden);
    persistToolboxNavConfig().catch(() => undefined);
  };

  const navigateByCard = (cardId: ToolboxIndexCardId): void => {
    const card = TOOLBOX_NAV_CARD_MAP.get(cardId);
    if (!card) return;
    setActiveSidebar(card.sidebar);
    if (card.downloadPage) setDownloadPage(card.downloadPage);
    if (card.fileCompressionPage) setFileCompressionPage(card.fileCompressionPage);
    if (card.formatFactoryPage) setFormatFactoryPage(card.formatFactoryPage);
  };

  useEffect(() => {
    let cancelled = false;
    readToolboxNavConfig().then(({ config }) => {
      if (cancelled || editedRef.current) return;
      setNavOrder(config.visibleOrder);
      setHiddenNavOrder(config.hiddenOrder);
    }).catch(() => { });
    return () => { cancelled = true; };
  }, []);

  const toggleNavEditMode = async (): Promise<void> => {
    if (savingRef.current) return;
    editedRef.current = true;
    if (navEditMode) {
      if (await persistToolboxNavConfig()) setNavEditMode(false);
    } else setNavEditMode(true);
  };
  const removeCard = (cardId: ToolboxIndexCardId): void => {
    if (savingRef.current) return;
    editedRef.current = true;
    editsRef.current.push({ type: 'remove', id: cardId });
    const nextVisible = navOrder.filter((id) => id !== cardId);
    const nextHidden = hiddenNavOrder.includes(cardId)
      ? hiddenNavOrder
      : [...hiddenNavOrder, cardId];
    setNavOrder(nextVisible);
    setHiddenNavOrder(nextHidden);
  };
  const addCard = (cardId: ToolboxIndexCardId): void => {
    if (savingRef.current) return;
    editedRef.current = true;
    editsRef.current.push({ type: 'add', id: cardId });
    const nextVisible = navOrder.includes(cardId)
      ? navOrder
      : [...navOrder, cardId];
    const nextHidden = hiddenNavOrder.filter((id) => id !== cardId);
    setNavOrder(nextVisible);
    setHiddenNavOrder(nextHidden);
  };
  const handleDragStart = (event: DragEvent<HTMLDivElement>, index: number): void => {
    dragIdxRef.current = index;
    event.dataTransfer.effectAllowed = 'move';
  };
  const handleDragOver = (event: DragEvent<HTMLDivElement>, index: number): void => {
    event.preventDefault();
    setDragOverIdx(index);
  };
  const handleDragLeave = (): void => setDragOverIdx(null);
  const handleDrop = (event: DragEvent<HTMLDivElement>, index: number): void => {
    event.preventDefault();
    setDragOverIdx(null);
    const from = dragIdxRef.current;
    if (savingRef.current || from === null || from === index) return;
    const nextOrder = visibleCards.map((item) => item.id);
    const [moved] = nextOrder.splice(from, 1);
    if (!moved) return;
    nextOrder.splice(index, 0, moved);
    editedRef.current = true;
    editsRef.current.push({ type: 'move', id: moved, before: nextOrder[index + 1] ?? null });
    setNavOrder(nextOrder);
  };
  const handleDragEnd = (): void => {
    dragIdxRef.current = null;
    setDragOverIdx(null);
  };

  return {
    activeSidebar, setActiveSidebar, downloadPage, setDownloadPage,
    fileCompressionPage, setFileCompressionPage, formatFactoryPage, setFormatFactoryPage,
    navEditMode, navSaving, navSaveError, dragOverIdx, searchQuery, setSearchQuery, visibleCards, hiddenCards, searchResults,
    resetToolboxNavConfig, navigateByCard, toggleNavEditMode, removeCard, addCard,
    handleDragStart, handleDragOver, handleDragLeave, handleDrop, handleDragEnd,
  };
}
