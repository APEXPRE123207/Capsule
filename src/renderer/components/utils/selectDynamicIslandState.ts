/*
 * eIsland - A sleek, Apple Dynamic Island inspired floating widget for Windows, built with Electron.
 *     /eIsland
 *
      
 * Copyright (C) 2026 pyisland.com
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 */

import type { IIslandStore } from '../../store/types';

export default function selectDynamicIslandState(store: IIslandStore) {
  return {
    state: store.state,
    hoverTab: store.hoverTab,
    expandTab: store.expandTab,
    maxExpandSongActive: store.state === 'maxExpand' && store.maxExpandTab === 'song'
      && !(store.maxExpandAppModeEnabled && store.maxExpandLauncherVisible),
    weather: store.weather,
    timerData: store.timerData,
    notification: store.notification,
    pomodoroRunning: store.pomodoroRunning,
    pomodoroRemaining: store.pomodoroRemaining,
    setHover: store.setHover,
    setIdle: store.setIdle,
    setExpanded: store.setExpanded,
    setCli: store.setCli,
    setLyrics: store.setLyrics,
    setLyricsTranslation: store.setLyricsTranslation,
    setHoverTab: store.setHoverTab,
    setAnnouncement: store.setAnnouncement,
    setAgentVoiceInput: store.setAgentVoiceInput,
    setFileTransfer: store.setFileTransfer,
    setTimerData: store.setTimerData,
    setNotification: store.setNotification,
    handleNowPlayingUpdate: store.handleNowPlayingUpdate,
    updateProgress: store.updateProgress,
    coverImage: store.coverImage,
    isMusicPlaying: store.isMusicPlaying,
    isPlaying: store.isPlaying,
    dominantColor: store.dominantColor,
    setDominantColor: store.setDominantColor,
    setSyncedLyrics: store.setSyncedLyrics,
    setTranslationLyrics: store.setTranslationLyrics,
    setLyricsLoading: store.setLyricsLoading,
    syncedLyrics: store.syncedLyrics,
    lyricsLoading: store.lyricsLoading,
    translationLyrics: store.translationLyrics,
    springAnimation: store.springAnimation,
    animationSpeed: store.animationSpeed,
    shapeMode: store.shapeMode,
  };
}
