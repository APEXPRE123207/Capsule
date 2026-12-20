

/**
 * @file LyricsTab.tsx
       
 */

import type { ReactElement } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useShallow } from 'zustand/react/shallow';
import useIslandStore from '../../../../../../store/slices';
import { SvgIcon } from '../../../../../../utils/SvgIcon';
import { truncateByVisualWidth } from '../utils/lyricUtils';
import { SilkyWave } from './SilkyWave';
import { MusicBgWavePreview } from '../../../../maxExpand/components/setting/components/app/preview/MusicBgWavePreview';
import { HOVER_MUSIC_BG_STYLE_STORE_KEY } from '../../../../maxExpand/components/setting/config/settingsTabConfig';
import { LyricsProgress } from './LyricsProgress';

type HoverMusicBgStyle = 'silky' | 'wave';

const SEEK_EXIT_MS = 200;

function cancelTimer(timerId: number | null): null {
  if (timerId !== null) window.clearTimeout(timerId);
  return null;
}

export function LyricsTab(): ReactElement {
  const { t } = useTranslation();
  const {
    isMusicPlaying,
    isPlaying,
    mediaInfo,
    coverImage,
    dominantColor,
    currentDurationMs,
  } = useIslandStore(useShallow((store) => ({
    isMusicPlaying: store.isMusicPlaying,
    isPlaying: store.isPlaying,
    mediaInfo: store.mediaInfo,
    coverImage: store.coverImage,
    dominantColor: store.dominantColor,
    currentDurationMs: store.currentDurationMs,
  })));

  const [bgStyle, setBgStyle] = useState<HoverMusicBgStyle>('silky');
  const [seekMode, setSeekMode] = useState(false);
  const [progressExiting, setProgressExiting] = useState(false);
  const progressExitTimerRef = useRef<number | null>(null);

  useEffect(() => {
    window.api.storeRead(HOVER_MUSIC_BG_STYLE_STORE_KEY).then((v) => {
      if (v === 'silky' || v === 'wave') setBgStyle(v);
    }).catch(() => { });
  }, []);

  useEffect(() => () => {
    progressExitTimerRef.current = cancelTimer(progressExitTimerRef.current);
  }, []);

  const handleShowProgress = useCallback((): void => {
    progressExitTimerRef.current = cancelTimer(progressExitTimerRef.current);
    setProgressExiting(false);
    setSeekMode(true);
  }, []);

  const handleShowInfo = useCallback((): void => {
    progressExitTimerRef.current = cancelTimer(progressExitTimerRef.current);
    setSeekMode(false);
    setProgressExiting(true);
    progressExitTimerRef.current = window.setTimeout(() => {
      progressExitTimerRef.current = null;
      setProgressExiting(false);
    }, SEEK_EXIT_MS);
  }, []);

  const handlePlayPause = () => window.api?.mediaPlayPause();
  const handlePrev = () => window.api?.mediaPrev();
  const handleNext = () => window.api?.mediaNext();

  const hasTimeline = isMusicPlaying && Number.isFinite(currentDurationMs) && currentDurationMs > 0;
  const seekVisible = hasTimeline && seekMode;
  const progressMounted = hasTimeline && (seekMode || progressExiting);

  const artistText = truncateByVisualWidth(mediaInfo.artist || t('hover.music.unknownArtist', { defaultValue: 'Unknown artist' }), 50);
  const albumText = truncateByVisualWidth(mediaInfo.title || t('hover.music.unknownTitle', { defaultValue: 'Unknown title' }), 45);

  const waveColor = dominantColor ?? [0, 0, 0];

  return (
    <div className={`lrc-tab-wrapper ${isPlaying ? 'playing' : ''}`}>
      <div className="lrc-vinyl-disc">
        <div
          className="lrc-vinyl-cover"
          style={coverImage ? { backgroundImage: `url(${coverImage})` } : undefined}
        />
      </div>

      <div className={`lrc-info-section ${seekVisible ? 'seeking' : ''}`}>
        <button type="button" className="lrc-info-toggle" onClick={handleShowProgress} disabled={!hasTimeline} inert={seekVisible}
          title={hasTimeline ? t('hover.music.showProgress', { defaultValue: 'Show playback progress' }) : undefined}>
          <span className={`lrc-title ${!isMusicPlaying ? 'inactive' : ''}`}>
            {albumText}
          </span>

          <span className="lrc-artist">{artistText}</span>
        </button>

        {progressMounted && <LyricsProgress onShowInfo={handleShowInfo} />}
      </div>

      <div className="lrc-media-controls">
        <button
          className="lrc-media-btn"
          onClick={(e) => { e.stopPropagation(); handlePrev(); }}
          title={t('hover.music.prev', { defaultValue: 'Previous' })}
          disabled={!isMusicPlaying}
        >
          <img src={SvgIcon.PREVIOUS_SONG} alt={t('hover.music.prev', { defaultValue: 'Previous' })} className="lrc-media-btn-icon lrc-media-btn-icon--sm" />
        </button>
        <button
          className="lrc-media-btn lrc-play-btn"
          onClick={(e) => { e.stopPropagation(); handlePlayPause(); }}
          title={isPlaying ? t('hover.music.pause', { defaultValue: 'Pause' }) : t('hover.music.play', { defaultValue: 'Play' })}
          disabled={!isMusicPlaying}
        >
          {isPlaying ? (
            <img src={SvgIcon.PAUSE} alt={t('hover.music.pause', { defaultValue: 'Pause' })} className="lrc-media-btn-icon" />
          ) : (
            <img src={SvgIcon.CONTINUE} alt={t('hover.music.play', { defaultValue: 'Play' })} className="lrc-media-btn-icon" />
          )}
        </button>
        <button
          className="lrc-media-btn"
          onClick={(e) => { e.stopPropagation(); handleNext(); }}
          title={t('hover.music.next', { defaultValue: 'Next' })}
          disabled={!isMusicPlaying}
        >
          <img src={SvgIcon.NEXT_SONG} alt={t('hover.music.next', { defaultValue: 'Next' })} className="lrc-media-btn-icon lrc-media-btn-icon--sm" />
        </button>
      </div>

      <div className="lrc-wave-container">
        {bgStyle === 'wave' ? (
          <MusicBgWavePreview color={waveColor} playing={isPlaying} />
        ) : (
          <SilkyWave color={waveColor} playing={isPlaying} />
        )}
      </div>
    </div>
  );
}
