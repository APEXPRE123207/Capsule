



import { SvgIcon } from '../../../../../../utils/SvgIcon';
import type { MaxExpandTab } from '../../../../../../store/types';


export const MAX_EXPAND_APPS = {
  song: { icon: SvgIcon.MUSIC },
  album: { icon: SvgIcon.PHOTO_ALBUM },
  urlFavorites: { icon: SvgIcon.BOOKMARK_ON },
  localFileSearch: { icon: SvgIcon.SEARCH },
  clipboardHistory: { icon: SvgIcon.COPY },
  calculator: { icon: SvgIcon.CALCULATOR },
  toolbox: { icon: SvgIcon.PLUGIN },
  settings: { icon: SvgIcon.SETTING },
} as const satisfies Record<MaxExpandTab, { icon: string }>;

export const MAX_EXPAND_APP_TABS = Object.keys(MAX_EXPAND_APPS) as MaxExpandTab[];


export const APP_LAUNCHER_LONG_PRESS_MS = 450;


export const APP_LAUNCHER_MOVE_TOLERANCE = 8;


export const APP_LAUNCHER_DRAG_SCALE = 1.15;


export const APP_LAUNCHER_HOLD_RING_OUTSET = 5;
