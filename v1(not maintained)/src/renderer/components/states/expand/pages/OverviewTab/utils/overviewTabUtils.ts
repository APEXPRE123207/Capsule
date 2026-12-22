

import {
  DEFAULT_LAYOUT,
  DEFAULT_OVERVIEW_GRADIENT_COLORS,
  OVERVIEW_CLOCK_STYLE_OPTIONS,
  OVERVIEW_WIDGET_OPTIONS,
} from '../config/overviewConfig';
import type { CSSProperties } from 'react';
import type {
  OverviewClockParts,
  OverviewClockStyle,
  OverviewLayoutConfig,
  OverviewWidgetType,
} from '../types/overviewTypes';
import type { TodoItem } from './types';

function isHexColor(value: unknown): value is string {
  return typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value);
}

export function normalizeOverviewLayoutConfig(raw: unknown): OverviewLayoutConfig {
  if (!raw || typeof raw !== 'object') {
    return DEFAULT_LAYOUT;
  }
  const candidate = raw as {
    left?: unknown;
    right?: unknown;
    clockStyle?: unknown;
    gradientColors?: {
      start?: unknown;
      middle?: unknown;
      end?: unknown;
    };
  };
  const widgetValues = new Set<OverviewWidgetType>(OVERVIEW_WIDGET_OPTIONS.map((item) => item.value));
  const clockStyleValues = new Set<OverviewClockStyle>(OVERVIEW_CLOCK_STYLE_OPTIONS.map((item) => item.value));
  const gradientColorsRaw = candidate.gradientColors;

  return {
    left: typeof candidate.left === 'string' && widgetValues.has(candidate.left as OverviewWidgetType)
      ? candidate.left as OverviewWidgetType
      : DEFAULT_LAYOUT.left,
    right: typeof candidate.right === 'string' && widgetValues.has(candidate.right as OverviewWidgetType)
      ? candidate.right as OverviewWidgetType
      : DEFAULT_LAYOUT.right,
    clockStyle: typeof candidate.clockStyle === 'string' && clockStyleValues.has(candidate.clockStyle as OverviewClockStyle)
      ? candidate.clockStyle as OverviewClockStyle
      : DEFAULT_LAYOUT.clockStyle,
    gradientColors: {
      start: isHexColor(gradientColorsRaw?.start) ? gradientColorsRaw.start : DEFAULT_OVERVIEW_GRADIENT_COLORS.start,
      middle: isHexColor(gradientColorsRaw?.middle) ? gradientColorsRaw.middle : DEFAULT_OVERVIEW_GRADIENT_COLORS.middle,
      end: isHexColor(gradientColorsRaw?.end) ? gradientColorsRaw.end : DEFAULT_OVERVIEW_GRADIENT_COLORS.end,
    },
  };
}

export function getOverviewClockParts(now: Date): OverviewClockParts {
  return {
    hh: now.getHours().toString().padStart(2, '0'),
    mm: now.getMinutes().toString().padStart(2, '0'),
    ss: now.getSeconds().toString().padStart(2, '0'),
    yyyy: now.getFullYear(),
    month: (now.getMonth() + 1).toString().padStart(2, '0'),
    day: now.getDate().toString().padStart(2, '0'),
  };
}

export function buildGradientClockVars(layoutConfig: OverviewLayoutConfig): CSSProperties | undefined {
  if (layoutConfig.clockStyle !== 'gradient' && layoutConfig.clockStyle !== 'minimal') return undefined;
  return {
    '--ov-clock-gradient-start': layoutConfig.gradientColors.start,
    '--ov-clock-gradient-middle': layoutConfig.gradientColors.middle,
    '--ov-clock-gradient-end': layoutConfig.gradientColors.end,
  } as CSSProperties;
}

export function toggleTodoDone(todos: TodoItem[], id: number): TodoItem[] {
  return todos.map(t => t.id === id ? { ...t, done: !t.done } : t);
}

export function toggleSubTodoDone(todos: TodoItem[], todoId: number, subId: number): TodoItem[] {
  return todos.map(t => {
    if (t.id !== todoId || !t.subTodos) return t;
    return { ...t, subTodos: t.subTodos.map(s => s.id === subId ? { ...s, done: !s.done } : s) };
  });
}

export function removeTodoById(todos: TodoItem[], id: number): TodoItem[] {
  return todos.filter(t => t.id !== id);
}

export function moveItem<T>(items: T[], fromIndex: number, toIndex: number): T[] {
  const updated = [...items];
  const [moved] = updated.splice(fromIndex, 1);
  updated.splice(toIndex, 0, moved);
  return updated;
}
