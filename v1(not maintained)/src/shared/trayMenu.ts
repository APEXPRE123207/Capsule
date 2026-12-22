

export type TrayMenuAction =
  | 'show-island'
  | 'hide-island'
  | 'open-settings'
  | 'toggle-always-on-top'
  | 'open-log-folder'
  | 'restart'
  | 'quit';

export const TRAY_MENU_ACTIONS: readonly TrayMenuAction[] = [
  'show-island',
  'hide-island',
  'open-settings',
  'toggle-always-on-top',
  'open-log-folder',
  'restart',
  'quit',
];

export interface TrayMenuState {

  windowAvailable: boolean;

  alwaysOnTop: boolean;

  standaloneMode: boolean;

  language: string;
}

export const TRAY_MENU_CHANNELS = {

  open: 'tray-menu:open',

  mounted: 'tray-menu:mounted',

  ready: 'tray-menu:ready',

  action: 'tray-menu:action',

  close: 'tray-menu:close',
} as const;

export function isTrayMenuAction(value: unknown): value is TrayMenuAction {
  return typeof value === 'string' && (TRAY_MENU_ACTIONS as readonly string[]).includes(value);
}
