

/**
 * @file useToolsTab.ts
       
 */

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { APPS_STORE_KEY, DROP_FEEDBACK_MS, MAX_APPS } from '../config/toolsConfig';
import { getAppNameFromPath, isLaunchablePath } from '../utils/toolsUtils';
import type { AppShortcut, UseToolsTabReturn } from '../types/toolsTypes';

export function useToolsTab(): UseToolsTabReturn {
  const { t } = useTranslation();
  const [apps, setApps] = useState<AppShortcut[]>([]);
  const [appsLoaded, setAppsLoaded] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [dropError, setDropError] = useState(false);
  const [dropDuplicate, setDropDuplicate] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const editRef = useRef<HTMLInputElement>(null);
  const dragCountRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    window.api.storeRead(APPS_STORE_KEY).then((data) => {
      if (cancelled) return;
      if (Array.isArray(data)) setApps(data as AppShortcut[]);
      setAppsLoaded(true);
    }).catch(() => { if (!cancelled) setAppsLoaded(true); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!appsLoaded) return;
    window.api.storeWrite(APPS_STORE_KEY, apps).catch(() => { });
  }, [apps, appsLoaded]);

  useEffect(() => {
    const preventDragDefault = (e: DragEvent): void => {
      e.preventDefault();
    };
    document.addEventListener('dragover', preventDragDefault);
    document.addEventListener('drop', preventDragDefault);
    return () => {
      document.removeEventListener('dragover', preventDragDefault);
      document.removeEventListener('drop', preventDragDefault);
    };
  }, []);

  useEffect(() => {
    if (editingId !== null && editRef.current) {
      editRef.current.focus();
      editRef.current.select();
    }
  }, [editingId]);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCountRef.current = 0;
    setDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    let hasInvalid = false;
    let hasValid = false;
    let hasDuplicate = false;
    let addedCount = 0;
    for (let i = 0; i < files.length; i++) {
      const filePath = window.api.getPathForFile(files[i]);
      if (!filePath) continue;
      if (!isLaunchablePath(filePath)) { hasInvalid = true; continue; }
      if (apps.some(a => a.path === filePath)) { hasDuplicate = true; continue; }
      if (apps.length + addedCount >= MAX_APPS) break;
      hasValid = true;
      const name = getAppNameFromPath(filePath) || t('toolsTab.defaultAppName', { defaultValue: 'App' });
      try {
        const iconBase64 = await window.api.getFileIcon(filePath);
        setApps(prev => prev.length >= MAX_APPS ? prev : [...prev, { id: Date.now() + Math.random(), name, path: filePath, iconBase64 }]);
        addedCount += 1;
      } catch { /* noop */ }
    }
    if (hasInvalid && !hasValid) {
      setDropError(true);
      setTimeout(() => setDropError(false), DROP_FEEDBACK_MS);
    } else if (hasDuplicate && !hasValid) {
      setDropDuplicate(true);
      setTimeout(() => setDropDuplicate(false), DROP_FEEDBACK_MS);
    }
  }, [apps]);

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCountRef.current += 1;
    if (dragCountRef.current === 1) setDragOver(true);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCountRef.current -= 1;
    if (dragCountRef.current <= 0) {
      dragCountRef.current = 0;
      setDragOver(false);
    }
  }, []);

  const removeApp = useCallback((id: number) => {
    setApps(prev => prev.filter(a => a.id !== id));
    if (editingId === id) setEditingId(null);
  }, [editingId]);

  const startEdit = useCallback((app: AppShortcut) => {
    setEditingId(app.id);
    setEditName(app.name);
  }, []);

  const confirmEdit = useCallback(() => {
    if (editingId === null) return;
    const trimmed = editName.trim();
    if (trimmed) {
      setApps(prev => prev.map(a => a.id === editingId ? { ...a, name: trimmed } : a));
    }
    setEditingId(null);
  }, [editingId, editName]);

  const openApp = useCallback((path: string) => {
    window.api.openFile(path).catch(() => { });
  }, []);

  return {
    apps,
    dragOver,
    dropError,
    dropDuplicate,
    editingId,
    editName,
    editRef,
    setEditName,
    setEditingId,
    handleDrop,
    handleDragEnter,
    handleDragOver,
    handleDragLeave,
    removeApp,
    startEdit,
    confirmEdit,
    openApp,
  };
}
