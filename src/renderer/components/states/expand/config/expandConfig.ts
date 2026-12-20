



import type { MaxExpandTab } from '../../../../store/types';
import type { ExpandLoadingTab, NavDotId } from '../types/expandTypes';


export const FALLBACK_MAX_EXPAND_TAB: MaxExpandTab = 'settings';


export const HOVER_LOADING_TAB: ExpandLoadingTab = 'overview';


export const NAV_DOT_DEFAULT_LABELS: Record<NavDotId, string> = {
  hover: 'Back',
  overview: 'Overview',
  song: 'Music',
  tools: 'Tools',
  translation: 'Translation',
  performanceMonitor: 'Performance',
  agentUsage: 'Usage',
  maxExpand: 'Full View',
};
