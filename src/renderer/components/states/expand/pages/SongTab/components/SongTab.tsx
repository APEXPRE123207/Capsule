

/**
 * @file SongTab.tsx
       
 */

import { useTranslation } from 'react-i18next';
import { SvgIcon } from '../../../../../../utils/SvgIcon';
import { formatTime } from '../../../../../../utils/timeUtils';
import { abbreviateWeatherDescription } from '../../../../../../utils/weatherText';
import { useSongTab } from '../hooks/useSongTab';
import { formatCountdownRemaining } from '../utils/songUtils';
import { KaraokeSyllableLine } from './KaraokeSyllableLine';
import { MarqueeLyricText } from './MarqueeLyricText';
import { WaveCanvas } from './WaveCanvas';
import type { CSSProperties, ReactElement } from 'react';

export function SongTab(): ReactElement {
  const { t } = useTranslation();
  const {
    isMusicPlaying,
    isPlaying,
    mediaInfo,
    syncedLyrics,
    lyricsLoading,
    coverImage,
    dominantColor,
    weather,
    countdown,
    currentPositionMs,
    now,
    karaokeEnabled,
    timerRunning,
    timerMM,
    timerSS,
    dayName,
    hasLyrics,
    isIntro,
    lines,
    currentLine,
    hasSyllables,
    handlePlayPause,
    handlePrev,
    handleNext,
  } = useSongTab();

  return (
    <div className="expand-tab-panel ov-panel">
      <WaveCanvas color={dominantColor} playing={isPlaying} />

      <div className="ov-left">
        <div
          className={`ov-disc ${isPlaying ? 'spinning' : ''}`}
          style={{ '--disc-glow': `rgba(${dominantColor[0]}, ${dominantColor[1]}, ${dominantColor[2]}, 0.45)` } as CSSProperties}
        >
          <div
            className="ov-disc-cover"
            style={coverImage ? { backgroundImage: `url(${coverImage})` } : undefined}
          />
        </div>
        <div className="ov-meta">
          <span className="ov-meta-title">{mediaInfo.title || t('songTab.meta.notPlaying', { defaultValue: 'Not playing' })}</span>
          <span className="ov-meta-artist">{mediaInfo.artist || ''}</span>
          {mediaInfo.album && <span className="ov-meta-album">{mediaInfo.album}</span>}
          <div className="ov-controls">
            <button className="ov-ctrl-btn" onClick={(e) => { e.stopPropagation(); handlePrev(); }} disabled={!isMusicPlaying} title={t('songTab.controls.prev', { defaultValue: 'Previous' })}>
              <img src={SvgIcon.PREVIOUS_SONG} alt={t('songTab.controls.prev', { defaultValue: 'Previous' })} className="ov-ctrl-icon ov-ctrl-icon--sm" />
            </button>
            <button className="ov-ctrl-btn ov-ctrl-play" onClick={(e) => { e.stopPropagation(); handlePlayPause(); }} disabled={!isMusicPlaying} title={isPlaying ? t('songTab.controls.pause', { defaultValue: 'Pause' }) : t('songTab.controls.play', { defaultValue: 'Play' })}>
              <img src={isPlaying ? SvgIcon.PAUSE : SvgIcon.CONTINUE} alt={isPlaying ? t('songTab.controls.pause', { defaultValue: 'Pause' }) : t('songTab.controls.play', { defaultValue: 'Play' })} className="ov-ctrl-icon" />
            </button>
            <button className="ov-ctrl-btn" onClick={(e) => { e.stopPropagation(); handleNext(); }} disabled={!isMusicPlaying} title={t('songTab.controls.next', { defaultValue: 'Next' })}>
              <img src={SvgIcon.NEXT_SONG} alt={t('songTab.controls.next', { defaultValue: 'Next' })} className="ov-ctrl-icon ov-ctrl-icon--sm" />
            </button>
          </div>
        </div>
      </div>

      <div className="ov-center">
        {lyricsLoading && (
          <div className="ov-lrc-loading">
            <span className="ov-lrc-loading-dot" />
            <span className="ov-lrc-loading-dot" />
            <span className="ov-lrc-loading-dot" />
            <span className="ov-lrc-loading-label">{t('songTab.lyrics.loading', { defaultValue: 'Loading lyrics' })}</span>
          </div>
        )}
        {!lyricsLoading && !hasLyrics && isMusicPlaying && <span className="ov-lrc-hint">{t('songTab.lyrics.empty', { defaultValue: 'No lyrics' })}</span>}
        {!isMusicPlaying && (
          <div className="ov-onboarding">
            <div className="ov-onboarding-title">{t('songTab.onboarding.title', { defaultValue: 'Music Overview' })}</div>
            <div className="ov-onboarding-desc">{t('songTab.onboarding.desc', { defaultValue: 'Once music starts, real-time info appears here' })}</div>
            <div className="ov-onboarding-features">
              <div className="ov-onboarding-feat"><span className="ov-onboarding-dot" /><span>{t('songTab.onboarding.feature1', { defaultValue: 'Cover disc, live lyrics, and waveform animation' })}</span></div>
              <div className="ov-onboarding-feat"><span className="ov-onboarding-dot" /><span>{t('songTab.onboarding.feature2', { defaultValue: 'Time, weather, and countdown at a glance' })}</span></div>
            </div>
            <div className="ov-onboarding-hint">{t('songTab.onboarding.hint', { defaultValue: 'Play any song to begin' })}</div>
          </div>
        )}
        {isIntro && (
          <div className="ov-lrc-container">
            <img src={SvgIcon.MUSIC} alt="" className="ov-lrc-intro-icon" />
            {syncedLyrics!.slice(0, 2).map((line, i) => (
              <div key={`intro-${i}`} className="ov-lrc-line">
                {line.text}
              </div>
            ))}
          </div>
        )}
        {hasLyrics && !isIntro && (
          <div className="ov-lrc-container">
            {lines.map((line) => (
              <div
                key={line.key}
                className={`ov-lrc-line ${line.isCurrent ? 'current' : ''}`}
              >
                <MarqueeLyricText>
                  {line.isCurrent && karaokeEnabled && hasSyllables && currentLine ? (
                    <KaraokeSyllableLine
                      syllables={currentLine.syllables!}
                      lineStartMs={currentLine.time_ms}
                      posMs={currentPositionMs}
                    />
                  ) : (
                    line.text
                  )}
                </MarqueeLyricText>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="ov-right">
        <div className="ov-time">
          <span className="ov-time-clock">{formatTime(now)}</span>
          <span className="ov-time-day">{dayName}</span>
        </div>
        {weather && (
          <div className="ov-weather">
            <span className="ov-weather-temp">{Math.round(weather.temperature)}°</span>
            <span className="ov-weather-desc">{abbreviateWeatherDescription(weather.description, t)}</span>
          </div>
        )}
        {countdown.enabled && (
          <div className="ov-countdown">
            <span className="ov-countdown-label">{countdown.label}</span>
            <span className="ov-countdown-value">{formatCountdownRemaining(countdown.targetDate, t)}</span>
          </div>
        )}
        {timerRunning && (
          <div className="ov-timer">
            <span className="ov-timer-value">{timerMM}:{timerSS}</span>
          </div>
        )}
      </div>
    </div>
  );
}
