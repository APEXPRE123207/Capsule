



import type { TrayMenuAction } from '../../../../../shared/trayMenu';


export interface TrayUserSummary {

  loggedIn: boolean;

  name: string;

  avatar: string | null;

  email: string;

  isPro: boolean;

  proExpireDate: string | null;
}


export interface TrayNowPlaying {

  title: string;

  artist: string;

  isPlaying: boolean;

  thumbnail: string | null;

  durationMs: number;

  positionMs: number;

  positionTimestampMs: number;

  playbackRate: number;
}


export type TrayMenuItemConfig =
  | {
    kind: 'action' | 'toggle';
    action: TrayMenuAction;

    labelKey: string;

    requiresWindow?: boolean;

    standaloneOnly?: boolean;

    danger?: boolean;
  }
  | {
    kind: 'separator';

    id: string;
  };
