

import type { NavDotId } from '../config/shellConstants';

const NAV_LABEL_MAP: Record<string, string> = {
  expanded: 'Back',
  todo: 'Todo',
  urlFavorites: 'URL Favorites',
  album: 'Album',
  mail: 'Mail',
  localFileSearch: 'File Search',
  clipboardHistory: 'Clipboard',
  aiChat: 'AI Chat',
  memo: 'Memo',
  countdown: 'Countdown',
  alarm: 'Alarm',
  toolbox: 'Toolbox',
  miniGame: 'Mini Game',
  stock: 'Stocks',
  cli: 'CLI',
  calculator: 'Calculator',
  worldClock: 'World Clock',
  calendar: 'Calendar',
  song: 'Music',
  settings: 'Settings',
};

export function getDefaultNavLabel(id: NavDotId): string {
  return NAV_LABEL_MAP[id] ?? id;
}
