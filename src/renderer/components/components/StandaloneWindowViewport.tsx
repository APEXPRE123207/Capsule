/*
 * Capsule - A sleek, Apple Dynamic Island inspired floating widget for Windows.
 */

import { lazy, Suspense, type ComponentType, type JSX, type LazyExoticComponent } from 'react';
import { useTranslation } from 'react-i18next';
import type { WindowTab } from '../config/standaloneWindowConfig';

const UrlFavoritesTab = lazy(() => import('../states/maxExpand/components/urlFavorites').then((module) => ({ default: module.UrlFavoritesTab })));
const AlbumTab = lazy(() => import('../states/maxExpand/components/album/components/AlbumTab').then((module) => ({ default: module.AlbumTab })));
const LocalFileSearchTab = lazy(() => import('../states/maxExpand/components/localFileSearch/components/LocalFileSearchTab').then((module) => ({ default: module.LocalFileSearchTab })));
const ClipboardHistoryTab = lazy(() => import('../states/maxExpand/components/clipBoardHistory').then((module) => ({ default: module.ClipboardHistoryTab })));
const SettingsTab = lazy(() => import('../states/maxExpand/components/setting').then((module) => ({ default: module.SettingsTab })));
const ToolboxTab = lazy(() => import('../states/maxExpand/components/toolbox').then((module) => ({ default: module.ToolboxTab })));
const FileTransferContent = lazy(() => import('../states/fileTransfer').then((module) => ({ default: module.FileTransferContent })));

type LazyPage = LazyExoticComponent<ComponentType>;

const TAB_PAGES: Record<Exclude<WindowTab, 'settings'>, LazyPage> = {
  urlFavorites: UrlFavoritesTab,
  album: AlbumTab,
  localFileSearch: LocalFileSearchTab,
  clipboardHistory: ClipboardHistoryTab,
  toolbox: ToolboxTab,
};

const SETTINGS_STATE_PAGES: Partial<Record<string, LazyPage>> = {
  fileTransfer: FileTransferContent,
};

function resolvePage(activeTab: WindowTab, state: string): LazyPage {
  if (activeTab === 'settings') return SETTINGS_STATE_PAGES[state] ?? SettingsTab;
  return TAB_PAGES[activeTab] ?? SettingsTab;
}

interface StandaloneWindowViewportProps {
  activeTab: WindowTab;
  state: string;
}

export function StandaloneWindowViewport({ activeTab, state }: StandaloneWindowViewportProps): JSX.Element {
  const { t } = useTranslation();
  const Page = resolvePage(activeTab, state);
  return (
    <div className="cw-viewport">
      <Suspense fallback={<div className="cw-viewport-loading">{t('standalone.loading', 'Loading...')}</div>}>
        <Page />
      </Suspense>
    </div>
  );
}
