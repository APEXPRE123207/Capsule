/*
 * eIsland - A sleek, Apple Dynamic Island inspired floating widget for Windows, built with Electron.
  
 *
      
 * Copyright (C) 2026 pyisland.com
 *
   [](https://github.com/  APEX)
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 */

/**
 * @file OverviewTab.tsx
       
 */

import { useTranslation } from 'react-i18next';
import { getDayName, getDayJi, getDayYi, getLunarDate } from '../../../../../../utils/timeUtils';
import { useOverviewTab } from '../hooks/useOverviewTab';
import { buildGradientClockVars, getOverviewClockParts } from '../utils/overviewTabUtils';
import {
  AlbumCarouselWidget,
  BreakReminderWidget,
  MokugyoWidget,
  PomodoroWidget,
  ShortcutsWidget,
  SongWidget,
  UrlFavoritesWidget,
  PerformanceMonitorWidget,
} from './OverviewWidgets';
import type { ReactElement, ReactNode } from 'react';
import type { OverviewWidgetType } from '../types/overviewTypes';

export function OverviewTab(): ReactElement {
  const { t } = useTranslation();
  const {
    now,
    todos,
    expandedId,
    apps,
    layoutConfig,
    dragIndexRef,
    dragOverIndex,
    openTargetPage,
    openWorldClockPage,
    openApp,
    handleAppDragStart,
    handleAppDragOver,
    handleAppDrop,
    handleAppDragEnd,
    toggleExpand,
    toggleDone,
    toggleSubDone,
    removeTodo,
  } = useOverviewTab();
  const { hh, mm, ss, yyyy, month, day } = getOverviewClockParts(now);
  const gradientClockVars = buildGradientClockVars(layoutConfig);
  const dayName = t(`overview.time.weekdays.${now.getDay()}`, { defaultValue: getDayName(now) });

  const renderWidget = (type: OverviewWidgetType): ReactNode => {
    switch (type) {
      case 'shortcuts':
        return (
          <ShortcutsWidget
            apps={apps}
            dragIndex={dragIndexRef.current}
            dragOverIndex={dragOverIndex}
            onOpenApp={openApp}
            onDragStart={handleAppDragStart}
            onDragOver={handleAppDragOver}
            onDrop={handleAppDrop}
            onDragEnd={handleAppDragEnd}
          />
        );
      case 'todo':
        return (
          <TodoWidget
            todos={todos}
            expandedId={expandedId}
            onOpenTodoPage={() => openTargetPage('todo')}
            onToggleExpand={toggleExpand}
            onToggleDone={toggleDone}
            onToggleSubDone={toggleSubDone}
            onRemoveTodo={removeTodo}
          />
        );
      case 'song':
        return <SongWidget />;
      case 'album':
        return <AlbumCarouselWidget openAlbumPage={() => openTargetPage('album')} />;
      case 'pomodoro':
        return <PomodoroWidget />;
      case 'mokugyo':
        return <MokugyoWidget />;
      case 'urlFavorites':
        return <UrlFavoritesWidget openUrlFavoritesPage={() => openTargetPage('urlFavorites')} />;
      case 'breakReminder':
        return <BreakReminderWidget openBreakReminderPage={() => openTargetPage('settings')} />;
      case 'performanceMonitor':
        return <PerformanceMonitorWidget />;
      default:
        return null;
    }
  };

  return (
    <div className="expand-tab-panel overview-dashboard">

      <div className="ov-dash-slot ov-dash-slot-left">
        {renderWidget(layoutConfig.left)}
      </div>

      <div className={`ov-dash-time ov-dash-time--${layoutConfig.clockStyle}`} style={gradientClockVars}>
        <span className="ov-dash-date">{t('overview.time.date', { defaultValue: '{{yyyy}}-{{month}}-{{day}} {{dayName}}', yyyy, month, day, dayName })}</span>
        <span className="ov-dash-clock">{layoutConfig.clockStyle === 'minimal' ? `${hh}:${mm}` : `${hh}:${mm}:${ss}`}</span>
        <span className="ov-dash-lunar">{getLunarDate(now)}</span>
        {layoutConfig.clockStyle !== 'minimal' && (
          <div className="ov-dash-yiji">
            <div className="ov-dash-yiji-row">
              <span className="ov-dash-yiji-label yi">{t('overview.time.yi', { defaultValue: 'P' })}</span>
              <span className="ov-dash-yiji-items">{getDayYi(now).slice(0, 3).join(' · ')}</span>
            </div>
            <div className="ov-dash-yiji-row">
              <span className="ov-dash-yiji-label ji">{t('overview.time.ji', { defaultValue: 'C' })}</span>
              <span className="ov-dash-yiji-items">{getDayJi(now).slice(0, 3).join(' · ')}</span>
            </div>
          </div>
        )}
      </div>

      <div className="ov-dash-slot ov-dash-slot-right">
        {renderWidget(layoutConfig.right)}
      </div>
    </div>
  );
}
