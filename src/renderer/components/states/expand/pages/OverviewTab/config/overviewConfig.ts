



import type {
  OverviewClockStyle,
  OverviewGradientColors,
  OverviewLayoutConfig,
  OverviewWidgetType,
} from '../types/overviewTypes';


export const OVERVIEW_WIDGET_OPTIONS: { value: OverviewWidgetType }[] = [
  { value: 'shortcuts' },
  { value: 'song' },
  { value: 'album' },
  { value: 'urlFavorites' },
  { value: 'performanceMonitor' },
  { value: 'pomodoro' },
  { value: 'mokugyo' },
  { value: 'breakReminder' },
];


export const OVERVIEW_CLOCK_STYLE_OPTIONS: { value: OverviewClockStyle }[] = [
  { value: 'classic' },
  { value: 'gradient' },
  { value: 'minimal' },
];

export const DEFAULT_OVERVIEW_GRADIENT_COLORS: OverviewGradientColors = {
  start: '#7be4ff',
  middle: '#8da8ff',
  end: '#ffd28a',
};

export const LAYOUT_STORE_KEY = 'overview-layout';
export const DEFAULT_LAYOUT: OverviewLayoutConfig = {
  left: 'shortcuts',
  right: 'song',
  clockStyle: 'classic',
  gradientColors: DEFAULT_OVERVIEW_GRADIENT_COLORS,
};


export const LEGACY_TODOS_LOCAL_STORAGE_KEY = 'eIsland_todos';
