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
 * @file useLyricModeSetting.ts
       
 */

import { useState, useCallback, useEffect } from 'react';

interface UseLyricModeSettingReturn {

  karaoke: boolean;

  setKaraoke: (enabled: boolean) => void;
}

export function useLyricModeSetting(): UseLyricModeSettingReturn {
  const [karaoke, setKaraokeState] = useState(false);

  useEffect(() => {
    window.api.musicLyricsKaraokeGet().then((val) => {
      setKaraokeState(val);
    }).catch(() => { });
  }, []);

  useEffect(() => {
    const unsub = window.api.onSettingsChanged((channel, value) => {
      if (channel === 'music:lyrics-karaoke') {
        setKaraokeState(typeof value === 'boolean' ? value : false);
      }
    });
    return unsub;
  }, []);

  const setKaraoke = useCallback((enabled: boolean): void => {
    setKaraokeState(enabled);
    window.api.musicLyricsKaraokeSet(enabled).catch(() => { });
  }, []);

  return { karaoke, setKaraoke };
}
