

/**
 * @file useClipboardHistoryItems.ts
       
 */

import { useShallow } from 'zustand/react/shallow';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import useIslandStore from '../../../../../../store/slices';
import { DEFAULT_HISTORY_LIMIT, EXIT_MAX_EXPAND_ON_COPY_STORE_KEY, HISTORY_ENABLED_STORE_KEY, HISTORY_LIMIT_STORE_KEY, LOCAL_STORAGE_KEY, POLL_INTERVAL_MS, STORE_KEY } from '../config/clipboardHistoryConfig';
import type { ClipboardHistoryItem, UseClipboardHistoryItemsReturn } from '../types/clipboardHistoryTypes';
import { isRecordableClipboardText, normalizeClipboardText, persistHistory, sanitizeHistory } from '../utils/clipboardHistoryUtils';

export function useClipboardHistoryItems(
  showCopyFeedback: (type: 'success' | 'error', text: string) => void,
): UseClipboardHistoryItemsReturn {
  const { t } = useTranslation();
  const { setIdle, setLyrics } = useIslandStore(useShallow((store) => ({
    setIdle: store.setIdle,
    setLyrics: store.setLyrics,
  })));
  const [items, setItems] = useState<ClipboardHistoryItem[]>([]);
  const [historyEnabled, setHistoryEnabled] = useState<boolean>(true);
  const [historyLimit, setHistoryLimit] = useState<number>(DEFAULT_HISTORY_LIMIT);
  const [exitMaxExpandOnCopy, setExitMaxExpandOnCopy] = useState<boolean>(false);
  const [loaded, setLoaded] = useState(false);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [editText, setEditText] = useState('');
  const editTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  const adjustTextareaHeight = useCallback((el: HTMLTextAreaElement | null): void => {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, []);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      window.api.storeRead(HISTORY_ENABLED_STORE_KEY),
      window.api.storeRead(HISTORY_LIMIT_STORE_KEY),
      window.api.storeRead(EXIT_MAX_EXPAND_ON_COPY_STORE_KEY),
    ]).then(([enabledRaw, limitRaw, exitRaw]) => {
      if (cancelled) return;
      const nextEnabled = typeof enabledRaw === 'boolean' ? enabledRaw : true;
      const nextLimit = typeof limitRaw === 'number' && Number.isFinite(limitRaw)
        ? Math.max(1, Math.min(50, Math.round(limitRaw)))
        : DEFAULT_HISTORY_LIMIT;
      const nextExitOnCopy = typeof exitRaw === 'boolean' ? exitRaw : false;
      setHistoryEnabled(nextEnabled);
      setHistoryLimit(nextLimit);
      setExitMaxExpandOnCopy(nextExitOnCopy);
      return nextLimit;
    }).then((resolvedLimit) => {
      if (cancelled) return;
      return window.api.storeRead(STORE_KEY).then((data) => {
        if (cancelled) return;
        const limit = resolvedLimit ?? DEFAULT_HISTORY_LIMIT;
        if (Array.isArray(data) && data.length > 0) {
          setItems(sanitizeHistory(data, limit));
        } else {
          try {
            const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
            if (raw) {
              const parsed = sanitizeHistory(JSON.parse(raw) as unknown[], limit);
              setItems(parsed);
              window.api.storeWrite(STORE_KEY, parsed).catch(() => { });
            }
          } catch {
            // noop
          }
        }
        setLoaded(true);
      });
    }).catch(() => {
      if (cancelled) return;
      setHistoryEnabled(true);
      setHistoryLimit(DEFAULT_HISTORY_LIMIT);
      setExitMaxExpandOnCopy(false);
      try {
        const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (raw) setItems(sanitizeHistory(JSON.parse(raw) as unknown[], DEFAULT_HISTORY_LIMIT));
      } catch {
        // noop
      }
      setLoaded(true);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setItems((prev) => prev.slice(0, historyLimit));
  }, [historyLimit]);

  useEffect(() => {
    if (!loaded) return;
    persistHistory(items);
  }, [items, loaded]);

  useEffect(() => {
    if (!historyEnabled) return;
    let timerId: number | null = null;
    let disposed = false;
    let lastText = '';

    const poll = async (): Promise<void> => {
      try {
        const rawText = await window.api.clipboardReadText();
        if (disposed) return;
        const normalized = normalizeClipboardText(rawText);
        if (!isRecordableClipboardText(normalized) || normalized === lastText) return;
        lastText = normalized;
        setItems((prev) => {
          if (prev[0]?.text === normalized) return prev;
          const now = Date.now();
          const next: ClipboardHistoryItem = {
            id: now,
            text: normalized,
            createdAt: now,
          };
          return [next, ...prev.filter((row) => row.text !== normalized)].slice(0, historyLimit);
        });
      } catch {
        // noop
      }
    };

    void poll();
    timerId = window.setInterval(() => {
      void poll();
    }, POLL_INTERVAL_MS);

    return () => {
      disposed = true;
      if (timerId !== null) {
        window.clearInterval(timerId);
      }
    };
  }, [historyEnabled, historyLimit]);

  useEffect(() => {
    if (expandedId === null) return;
    adjustTextareaHeight(editTextareaRef.current);
  }, [editText, expandedId, adjustTextareaHeight]);

  const handleToggleExpand = useCallback((item: ClipboardHistoryItem): void => {
    if (expandedId === item.id) {
      setExpandedId(null);
      setEditText('');
      return;
    }
    setExpandedId(item.id);
    setEditText(item.text);
  }, [expandedId]);

  const handleSaveEdit = useCallback((id: number): void => {
    const nextText = editText.replace(/\r\n/g, '\n');
    if (!nextText.trim()) return;
    setItems((prev) => prev.map((item) => (
      item.id === id
        ? { ...item, text: nextText }
        : item
    )));
  }, [editText]);

  const handleCopy = useCallback((item: ClipboardHistoryItem): void => {
    const text = expandedId === item.id ? editText : item.text;
    window.api.clipboardWriteText(text)
      .then(() => {
        showCopyFeedback('success', t('clipboardHistoryTab.messages.copySuccess', { defaultValue: 'Copied to clipboard' }));
        if (exitMaxExpandOnCopy) {
          const store = useIslandStore.getState();
          if (store.isMusicPlaying) {
            setLyrics();
          } else {
            setIdle(true);
          }
        }
      })
      .catch(() => {
        showCopyFeedback('error', t('clipboardHistoryTab.messages.copyFailed', { defaultValue: 'Copy failed, please try again' }));
      });
  }, [expandedId, editText, exitMaxExpandOnCopy, showCopyFeedback, t, setIdle, setLyrics]);

  return {
    items, setItems, historyLimit, loaded,
    expandedId, setExpandedId, editText, setEditText,
    editTextareaRef, adjustTextareaHeight,
    handleToggleExpand, handleSaveEdit, handleCopy,
  };
}
