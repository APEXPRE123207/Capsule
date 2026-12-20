

import { useEffect, type CSSProperties, type MouseEvent as ReactMouseEvent, type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { useLyricsDisplayStore } from '../../../store/lyricsDisplayStore';
import useIslandStore from '../../../store/slices';
import { SvgIcon } from '../../../utils/SvgIcon';
import { useLyricsSettings } from './hooks/useLyricsSettings';
import { useMusicLightSettings } from '../../hooks/useMusicLights';
import { useBeijingClock } from './hooks/useBeijingClock';
import { useAutoIdle } from './hooks/useAutoIdle';
import { useCurrentLyric } from './hooks/useCurrentLyric';
import { useKaraokeScrollProgress } from './hooks/useKaraokeScrollProgress';
import { KaraokeSyllableLine } from './components/KaraokeSyllableLine';
import { ScrollingText } from './components/ScrollingText';
import '../../../styles/lyrics/lyrics.css';

/**
 * 歌词状态内容组件
 * @description 鼠标离开 hover 且正在播放音乐时显示，左侧专辑封面+光晕，右侧歌词
 */
const LYRICS_WIDTH_STORAGE_KEY = 'capsule-lyrics-custom-width';
const MIN_LYRICS_WIDTH = 320;
const MAX_LYRICS_WIDTH = 820;

function applyStoredLyricsWidth(): void {
  try {
    const raw = localStorage.getItem(LYRICS_WIDTH_STORAGE_KEY);
    const parsed = raw ? Number(raw) : NaN;
    if (Number.isFinite(parsed)) {
      const clamped = Math.max(MIN_LYRICS_WIDTH, Math.min(MAX_LYRICS_WIDTH, Math.round(parsed)));
      document.documentElement.style.setProperty('--lyrics-custom-width', `${clamped}px`);
    } else {
      document.documentElement.style.removeProperty('--lyrics-custom-width');
    }
  } catch {
    // ignore storage errors
  }
}

export function LyricsContent(): ReactElement {
  useEffect(() => {
    applyStoredLyricsWidth();
  }, []);

  const handleResizeMouseDown = (event: ReactMouseEvent<HTMLDivElement>): void => {
    event.preventDefault();
    event.stopPropagation();
    const shell = event.currentTarget.closest('.island-shell') as HTMLElement | null;
    if (!shell) return;
    const startX = event.clientX;
    const startWidth = shell.getBoundingClientRect().width;
    const onMove = (moveEvent: MouseEvent): void => {
      const delta = (moveEvent.clientX - startX) * 2;
      const next = Math.max(MIN_LYRICS_WIDTH, Math.min(MAX_LYRICS_WIDTH, Math.round(startWidth + delta)));
      document.documentElement.style.setProperty('--lyrics-custom-width', `${next}px`);
    };
    const onUp = (upEvent: MouseEvent): void => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      const delta = (upEvent.clientX - startX) * 2;
      const next = Math.max(MIN_LYRICS_WIDTH, Math.min(MAX_LYRICS_WIDTH, Math.round(startWidth + delta)));
      try { localStorage.setItem(LYRICS_WIDTH_STORAGE_KEY, String(next)); } catch { /* ignore */ }
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const handleResizeDoubleClick = (event: ReactMouseEvent<HTMLDivElement>): void => {
    event.preventDefault();
    event.stopPropagation();
    document.documentElement.style.removeProperty('--lyrics-custom-width');
    try { localStorage.removeItem(LYRICS_WIDTH_STORAGE_KEY); } catch { /* ignore */ }
  };
  const { t } = useTranslation();
  const isMusicPlaying = useIslandStore((s) => s.isMusicPlaying);
  const isPlaying = useIslandStore((s) => s.isPlaying);
  const coverImage = useIslandStore((s) => s.coverImage);
  const dominantColor = useIslandStore((s) => s.dominantColor);
  const syncedLyrics = useIslandStore((s) => s.syncedLyrics);
  const lyricsLoading = useIslandStore((s) => s.lyricsLoading);
  const currentPositionMs = useIslandStore((s) => s.currentPositionMs);
  const mediaInfo = useIslandStore((s) => s.mediaInfo);
  const setIdle = useIslandStore((s) => s.setIdle);

  const songTitleMode = useLyricsDisplayStore((s) => s.lyricsEnabled === false);

  const { karaokeEnabled, clockEnabled, musicOuterGlowEffectEnabled } = useLyricsSettings();
  const lights = useMusicLightSettings();
  const clockText = useBeijingClock(clockEnabled);
  useAutoIdle(isMusicPlaying, setIdle);
  const { currentIdx, hasLyrics, isIntro, currentLine, currentText, hasSyllables } = useCurrentLyric(syncedLyrics, lyricsLoading, currentPositionMs);
  const karaokeScrollProgress = useKaraokeScrollProgress(karaokeEnabled, currentLine, hasSyllables, isIntro, currentPositionMs);

  const [r, g, b] = dominantColor;
  // 前奏、未获取到歌词与歌词功能关闭时共用同一套元数据展示：居中歌名与浮动音符。
  const showSongMetadata = songTitleMode || (!lyricsLoading && (!hasLyrics || isIntro));

  return (
    <div className="lyrics-content" data-playing={isPlaying}>
      {/* Ambient breathing wave inside island body */}
      <div
        className={`idle-glow${isMusicPlaying && coverImage && musicOuterGlowEffectEnabled && lights.showAmbientWave ? ' active ambient-reactive' : ''}${isMusicPlaying && coverImage && !isPlaying && musicOuterGlowEffectEnabled ? ' paused' : ''}`}
        style={isMusicPlaying && coverImage && musicOuterGlowEffectEnabled && lights.showAmbientWave
          ? {
            background: lights.colorMode === 'capsule'
              ? 'radial-gradient(ellipse at 18% 50%, rgba(192, 132, 252, 0.34) 0%, rgba(34, 211, 238, 0.22) 38%, transparent 70%)'
              : lights.colorMode === 'white'
                ? 'radial-gradient(ellipse at 15% 50%, rgba(255, 255, 255, 0.26) 0%, transparent 65%)'
                : `radial-gradient(ellipse at 14% 50%, rgba(${r}, ${g}, ${b}, 0.38) 0%, transparent 65%)`,
          }
          : undefined}
      />

      {/* Left: Album cover + mini live equalizer bars */}
      <div className="lyrics-left">
        <div
          className={`idle-album-cover${!isPlaying ? ' paused' : ''}${isMusicPlaying && coverImage && musicOuterGlowEffectEnabled ? ' glowing' : ''}`}
          style={{
            backgroundImage: coverImage ? `url(${coverImage})` : undefined,
            ...(isMusicPlaying && coverImage && musicOuterGlowEffectEnabled ? { boxShadow: `0 0 12px 4px rgba(${r}, ${g}, ${b}, 0.5)` } : {}),
          }}
        />
        {isMusicPlaying && lights.showEqualizer && (
          <div className={`lyrics-eq${!isPlaying ? ' paused' : ''} eq-color-${lights.colorMode}`} aria-hidden="true">
            <span className="lyrics-eq-bar" style={{ '--eq-level': 'var(--audio-bar-1, 0.25)' } as CSSProperties} />
            <span className="lyrics-eq-bar" style={{ '--eq-level': 'var(--audio-bar-2, 0.45)' } as CSSProperties} />
            <span className="lyrics-eq-bar" style={{ '--eq-level': 'var(--audio-bar-3, 0.7)' } as CSSProperties} />
            <span className="lyrics-eq-bar" style={{ '--eq-level': 'var(--audio-bar-4, 0.4)' } as CSSProperties} />
            <span className="lyrics-eq-bar" style={{ '--eq-level': 'var(--audio-bar-5, 0.28)' } as CSSProperties} />
          </div>
        )}
      </div>

      {/* 中间：当前北京时间 */}
      {clockEnabled && clockText && (
        <span className="lyrics-time">{clockText}</span>
      )}

      {/* 右侧：歌词 / 前奏居中；歌词功能关闭时只显示歌名 */}
      <div className="lyrics-right">
        {showSongMetadata ? (
          <>
            <span className="lyrics-intro-title-center">{mediaInfo.title}</span>
            <img src={SvgIcon.MUSIC} alt="" className="lyrics-intro-icon" />
          </>
        ) : lyricsLoading ? (
          <div className="lyrics-loading">
            <span className="lyrics-loading-dot" />
            <span className="lyrics-loading-dot" />
            <span className="lyrics-loading-dot" />
            <span className="lyrics-loading-label">{t('songTab.lyrics.loading')}</span>
          </div>
        ) : currentText ? (
          <ScrollingText
            key={currentIdx}
            className={`lyrics-current-line${karaokeEnabled && hasSyllables ? ' lyrics-karaoke' : ''}`}
            scrollProgress={karaokeScrollProgress}
          >
            {karaokeEnabled && hasSyllables && currentLine ? (
              <KaraokeSyllableLine
                syllables={currentLine.syllables!}
                lineStartMs={currentLine.time_ms}
                posMs={currentPositionMs}
              />
            ) : (
              currentText
            )}
          </ScrollingText>
        ) : (
          <span className="lyrics-empty">{t('songTab.lyrics.empty')} {t('songTab.lyrics.enjoyMusic', { defaultValue: 'Enjoy the music' })}</span>
        )}
      </div>

      <div
        className="lyrics-resize-handle"
        title="Drag to resize · Double-click for auto-fit"
        onMouseDown={handleResizeMouseDown}
        onDoubleClick={handleResizeDoubleClick}
      />
    </div>
  );
}
