



import type { DragEvent, RefObject } from 'react';
import type { AppShortcut, TodoItem } from '../utils/types';


export type OverviewWidgetType = 'shortcuts' | 'todo' | 'song' | 'countdown' | 'pomodoro' | 'urlFavorites' | 'album' | 'mokugyo' | 'breakReminder' | 'worldClock' | 'alarm' | 'performanceMonitor' | 'agentQuota';


export type OverviewClockStyle = 'classic' | 'gradient' | 'minimal';

export interface OverviewGradientColors {
  start: string;
  middle: string;
  end: string;
}


export interface OverviewLayoutConfig {
  left: OverviewWidgetType;
  right: OverviewWidgetType;
  clockStyle: OverviewClockStyle;
  gradientColors: OverviewGradientColors;
}


export interface OverviewClockParts {
  hh: string;
  mm: string;
  ss: string;
  yyyy: number;
  month: string;
  day: string;
}


export interface UseOverviewTabReturn {
  now: Date;
  todos: TodoItem[];
  expandedId: number | null;
  apps: AppShortcut[];
  layoutConfig: OverviewLayoutConfig;
  dragIndexRef: RefObject<number | null>;
  dragOverIndex: number | null;
  openTargetPage: (target: string) => void;
  openWorldClockPage: () => void;
  openApp: (path: string) => void;
  handleAppDragStart: (e: DragEvent, index: number) => void;
  handleAppDragOver: (e: DragEvent, index: number) => void;
  handleAppDrop: (e: DragEvent, dropIndex: number) => void;
  handleAppDragEnd: () => void;
  toggleExpand: (id: number) => void;
  toggleDone: (id: number) => void;
  toggleSubDone: (todoId: number, subId: number) => void;
  removeTodo: (id: number) => void;
}
