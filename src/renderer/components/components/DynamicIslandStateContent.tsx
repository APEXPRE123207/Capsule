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
 * @file DynamicIslandStateContent.tsx
       
 */

import type { JSX } from 'react';
import type { NotificationData, WeatherData } from '../../store/types';
import { IdleClockContent, HoverClockContent } from './IslandClockContent';
import { NotificationContent } from '../states/notification/NotificationContent';
import { ExpandedContent } from '../states/expand';
import { MaxExpandContent } from '../states/maxExpand/MaxExpandContent';
import { LyricsContent } from '../states/lyrics/LyricsContent';
import { LyricsTranslationContent } from '../states/lyricsTranslation/LyricsTranslationContent';
import { GuideContent } from '../states/guide/GuideContent';
import { FileTransferContent } from '../states/fileTransfer';
import type { IslandState } from '../hooks/useDynamicIslandShell';

interface DynamicIslandStateContentProps {
  state: IslandState;
  weather: WeatherData;
  timerState: 'idle' | 'running' | 'paused';
  remainingSeconds: number;
  pomodoroRunning: boolean;
  pomodoroRemaining: number;
  notification: NotificationData;
}

export function DynamicIslandStateContent({
  state,
  weather,
  timerState,
  remainingSeconds,
  pomodoroRunning,
  pomodoroRemaining,
  notification,
}: DynamicIslandStateContentProps): JSX.Element | null {
  if (state === 'idle') {
    return (
      <IdleClockContent
        weather={weather}
        timerState={timerState}
        remainingSeconds={remainingSeconds}
        pomodoroRunning={pomodoroRunning}
        pomodoroRemaining={pomodoroRemaining}
      />
    );
  }

  if (state === 'hover') {
    return (
      <HoverClockContent
      />
    );
  }

  if (state === 'expanded') return <ExpandedContent />;

  if (state === 'notification') {
    return (
      <NotificationContent
        title={notification.title}
        body={notification.body}
        icon={notification.icon}
        type={notification.type}
        sourceAppId={notification.sourceAppId}
        updateVersion={notification.updateVersion}
        updateSourceLabel={notification.updateSourceLabel}
        weatherAlertTime={notification.weatherAlertTime}
        startupUpdateSource={notification.startupUpdateSource}
        startupUpdateResolvedUrl={notification.startupUpdateResolvedUrl}
        urls={notification.urls}
        breakReminderItemId={notification.breakReminderItemId}
        agentName={notification.agentName}
      />
    );
  }

  if (state === 'maxExpand') return <MaxExpandContent />;
  if (state === 'lyrics') return <LyricsContent />;
  if (state === 'lyricsTranslation') return <LyricsTranslationContent />;
  if (state === 'guide') return <GuideContent />;
  if (state === 'fileTransfer') return <FileTransferContent />;

  return null;
}
