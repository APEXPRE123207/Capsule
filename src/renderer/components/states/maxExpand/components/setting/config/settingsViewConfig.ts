



import type { OverviewClockStyle, OverviewWidgetType } from '../../../../expand/pages/OverviewTab';

export const OVERVIEW_WIDGET_LABEL_KEYS: Record<OverviewWidgetType, string> = {
  shortcuts: 'settings.app.layout.widgetNames.shortcuts',
  todo: 'settings.app.layout.widgetNames.todo',
  song: 'settings.app.layout.widgetNames.song',
  countdown: 'settings.app.layout.widgetNames.countdown',
  pomodoro: 'settings.app.layout.widgetNames.pomodoro',
  urlFavorites: 'settings.app.layout.widgetNames.urlFavorites',
  album: 'settings.app.layout.widgetNames.album',
  mokugyo: 'settings.app.layout.widgetNames.mokugyo',
  breakReminder: 'settings.app.layout.widgetNames.breakReminder',
  worldClock: 'settings.app.layout.widgetNames.worldClock',
  alarm: 'settings.app.layout.widgetNames.alarm',
  performanceMonitor: 'settings.app.layout.widgetNames.performanceMonitor',
  agentQuota: 'settings.app.layout.widgetNames.agentQuota',
};

export const OVERVIEW_CLOCK_STYLE_LABEL_KEYS: Record<OverviewClockStyle, string> = {
  classic: 'settings.app.layout.clockStyleNames.classic',
  gradient: 'settings.app.layout.clockStyleNames.gradient',
  minimal: 'settings.app.layout.clockStyleNames.minimal',
};
