/*
 * Capsule - A sleek, Apple Dynamic Island inspired floating widget for Windows.
 */

import type { ReactElement } from 'react';
import type { MaxExpandTab } from '../../../store/types';
import { MaxExpandContentShell } from './MaxExpandContentShell';
import { UrlFavoritesTab } from './components/urlFavorites';
import { LocalFileSearchTab } from './components/localFileSearch/components/LocalFileSearchTab';
import { ClipboardHistoryTab } from './components/clipBoardHistory';
import { AlbumTab } from './components/album/components/AlbumTab';
import { SettingsTab } from './components/setting';
import { ToolboxTab } from './components/toolbox';
import { CalculatorTab } from './components/calculator';
import SongTab from './components/song';

function renderEagerActiveTab(activeTab: MaxExpandTab, loadingFallback: ReactElement, contentReady: boolean): ReactElement | null {
  if (!contentReady) return loadingFallback;
  if (activeTab === 'song') return <SongTab />;
  if (activeTab === 'album') return <AlbumTab />;
  if (activeTab === 'urlFavorites') return <UrlFavoritesTab />;
  if (activeTab === 'localFileSearch') return <LocalFileSearchTab />;
  if (activeTab === 'clipboardHistory') return <ClipboardHistoryTab />;
  if (activeTab === 'calculator') return <CalculatorTab />;
  if (activeTab === 'toolbox') return <ToolboxTab />;
  if (activeTab === 'settings') return <SettingsTab />;
  return null;
}

export function MaxExpandContentEager(): ReactElement {
  return <MaxExpandContentShell renderActiveTab={renderEagerActiveTab} deferContent={false} />;
}
