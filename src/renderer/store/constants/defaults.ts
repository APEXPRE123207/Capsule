

import type { CountdownConfig, TimerData } from '../types';

export function getDefaultCountdown(): CountdownConfig {
  const now = new Date();
  const target = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  return {
    targetDate: target.toISOString(),
    label: 'Tomorrow',
    enabled: true,
  };
}

export function getDefaultTimerData(): TimerData {
  return {
    state: 'idle',
    remainingSeconds: 0,
    inputHours: '00',
    inputMinutes: '00',
    inputSeconds: '00',
  };
}

export const emptyNotification = {
  title: '',
  body: '',
};

export const emptyMediaInfo = {
  title: '',
  artist: '',
  album: '',
  duration_ms: 0,
};