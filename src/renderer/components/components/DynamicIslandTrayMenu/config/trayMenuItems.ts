



import type { TrayMenuItemConfig } from '../types';


export const TRAY_MENU_ITEMS: readonly TrayMenuItemConfig[] = [
  { kind: 'action', action: 'show-island', labelKey: 'tray.showIsland', requiresWindow: true },
  { kind: 'action', action: 'hide-island', labelKey: 'tray.hideIsland', requiresWindow: true },
  { kind: 'action', action: 'open-settings', labelKey: 'tray.openSettings', standaloneOnly: true },
  { kind: 'toggle', action: 'toggle-always-on-top', labelKey: 'tray.alwaysOnTop', requiresWindow: true },
  { kind: 'separator', id: 'window-actions' },
  { kind: 'action', action: 'open-log-folder', labelKey: 'tray.openLogFolder' },
  { kind: 'action', action: 'restart', labelKey: 'tray.restart' },
  { kind: 'separator', id: 'app-actions' },
  { kind: 'action', action: 'quit', labelKey: 'tray.quit', danger: true },
];
