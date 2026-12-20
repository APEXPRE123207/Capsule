

import { useTranslation } from 'react-i18next';
import { SvgIcon } from '../../../../../../utils/SvgIcon';
import { formatProgressTime } from '../../../../hover/pages/lyric/utils/lyricUtils';
import useSongProgress from '../hooks/useSongProgress';
import SongVolumeControl from './songVolumeControl';
import type { CSSProperties, ReactElement } from 'react';
import type { SongPlayerBarProps } from '../types/songTypes';

export default function SongPlayerBar({ song, controls }: SongPlayerBarProps): ReactElement {
  const { t } = useTranslation();
  const { trackKey, canSeek, isMusicPlaying, isPlaying } = song;
  const { handlePrev, handlePlayPause, handleNext } = controls;
  const { sliderRef, handlePreview, durationMs, displayPositionMs, progressPercent } = useSongProgress(song);
  const positionText = formatProgressTime(displayPositionMs);
  const durationText = formatProgressTime(durationMs);
  /* eslint-disable better-tailwindcss/no-unknown-classes */
  return (
    <footer className="song-player-bar">
      <input key={trackKey} ref={sliderRef} className="song-progress-slider" type="range" min={0} max={durationMs || 1} step="any"
        value={displayPositionMs} disabled={!canSeek} onChange={handlePreview}
        aria-label={t('hover.music.seek')}
        aria-valuetext={t('hover.music.seekValue', { position: positionText, duration: durationText })}
        style={{ '--song-progress': `${progressPercent}%` } as CSSProperties} />
      <span className="song-player-times">
        <span>{positionText}</span>
        <span className="song-player-duration"> / {durationText}</span>
      </span>
      <div className="song-controls">
        <button type="button" onClick={handlePrev} disabled={!isMusicPlaying} aria-label={t('songTab.controls.prev')} title={t('songTab.controls.prev')}>
          <img className="song-control-icon-img" src={SvgIcon.PREVIOUS_SONG} alt="" />
        </button>
        <button className="song-play" data-playing={isPlaying} type="button" onClick={handlePlayPause} disabled={!isMusicPlaying} aria-label={t(isPlaying ? 'songTab.controls.pause' : 'songTab.controls.play')} title={t(isPlaying ? 'songTab.controls.pause' : 'songTab.controls.play')}>
          <img className="song-control-icon-img" src={isPlaying ? SvgIcon.PAUSE : SvgIcon.CONTINUE} alt="" />
        </button>
        <button type="button" onClick={handleNext} disabled={!isMusicPlaying} aria-label={t('songTab.controls.next')} title={t('songTab.controls.next')}>
          <img className="song-control-icon-img" src={SvgIcon.NEXT_SONG} alt="" />
        </button>
      </div>
      <SongVolumeControl />
    </footer>
  );
  /* eslint-enable better-tailwindcss/no-unknown-classes */
}
