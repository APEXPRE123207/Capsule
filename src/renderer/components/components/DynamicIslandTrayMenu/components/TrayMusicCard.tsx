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
 * @file TrayMusicCard.tsx
       
 */

import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { SvgIcon } from '../../../../utils/SvgIcon';
import { hasPlaybackTimeline } from '../utils/trayPlayback';
import { TrayMusicSeekBar } from './TrayMusicSeekBar';
import type { TrayNowPlaying } from '../types';
import '../styles/tray-menu-skeleton.css';

interface TrayMusicCardProps {

  nowPlaying: TrayNowPlaying | null;

  loading: boolean;

  openCount: number;

  menuVisible: boolean;

  onTogglePlayback: () => void;

  onPrevious: () => void;

  onNext: () => void;

  onSeek: (positionMs: number) => void;
}

export function TrayMusicCard({ nowPlaying, loading, openCount, menuVisible, onTogglePlayback, onPrevious, onNext, onSeek }: TrayMusicCardProps): ReactElement {
  const { t } = useTranslation();

  if (loading) {
    return (
      <div className="tray-music-card tray-music-card-with-seek" aria-busy="true" aria-label={t('tray.music.label')}>
        <div className="tray-music-card-main">
          <span className="tray-skeleton-block tray-skeleton-cover" />
          <span className="tray-skeleton-lines">
            <span className="tray-skeleton-block tray-skeleton-line" />
            <span className="tray-skeleton-block tray-skeleton-line tray-skeleton-line-short" />
          </span>
          <span className="tray-skeleton-controls">
            <span className="tray-skeleton-block tray-skeleton-button" />
            <span className="tray-skeleton-block tray-skeleton-button" />
            <span className="tray-skeleton-block tray-skeleton-button" />
          </span>
        </div>
        <span className="tray-skeleton-block tray-skeleton-seek" />
      </div>
    );
  }

  const idle = !nowPlaying;
  const seekable = hasPlaybackTimeline(nowPlaying);
  const playLabel = nowPlaying?.isPlaying ? t('tray.music.pause') : t('tray.music.play');

  return (
    <div className={`tray-music-card${idle ? ' tray-music-card-idle' : ''}${seekable ? ' tray-music-card-with-seek' : ''}`} aria-label={t('tray.music.label')}>
      <div className="tray-music-card-main">
        <div className="tray-music-card-cover">
          {nowPlaying?.thumbnail
            ? <img src={nowPlaying.thumbnail} alt={nowPlaying.title} />
            : <img className="tray-music-card-cover-icon" src={SvgIcon.MUSIC} alt="" />}
        </div>
        <div className="tray-music-card-info">
          <div className="tray-music-card-title">{nowPlaying?.title ?? t('tray.music.idle')}</div>
          <div className="tray-music-card-artist">
            {idle ? t('tray.music.idleHint') : nowPlaying.artist || t('tray.music.unknownArtist')}
          </div>
        </div>
        <div className="tray-music-card-controls">
          <button type="button" className="tray-music-card-btn" disabled={idle} title={t('tray.music.previous')} aria-label={t('tray.music.previous')} onClick={onPrevious}>
            <img className="tray-music-card-btn-icon tray-music-card-btn-icon-sm" src={SvgIcon.PREVIOUS_SONG} alt="" />
          </button>
          <button type="button" className="tray-music-card-btn tray-music-card-btn-play" disabled={idle} title={playLabel} aria-label={playLabel} onClick={onTogglePlayback}>
            <img className="tray-music-card-btn-icon" src={nowPlaying?.isPlaying ? SvgIcon.PAUSE : SvgIcon.CONTINUE} alt="" />
          </button>
          <button type="button" className="tray-music-card-btn" disabled={idle} title={t('tray.music.next')} aria-label={t('tray.music.next')} onClick={onNext}>
            <img className="tray-music-card-btn-icon tray-music-card-btn-icon-sm" src={SvgIcon.NEXT_SONG} alt="" />
          </button>
        </div>
      </div>

      {seekable && <TrayMusicSeekBar key={`${openCount}\n${nowPlaying.title}\n${nowPlaying.artist}`} nowPlaying={nowPlaying} active={menuVisible} onSeek={onSeek} />}
    </div>
  );
}
