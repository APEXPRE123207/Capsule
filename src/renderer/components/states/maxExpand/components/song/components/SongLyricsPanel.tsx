

import { useTranslation } from 'react-i18next';
import { SvgIcon } from '../../../../../../utils/SvgIcon';
import { KaraokeSyllableLine } from '../../../../lyrics/components/KaraokeSyllableLine';
import SongLyricsSkeleton from './songLyricsSkeleton';
import type { ReactElement } from 'react';
import type { SongLyricsPanelProps } from '../types/songTypes';

export default function SongLyricsPanel({ song, scroll }: SongLyricsPanelProps): ReactElement {
  const { t } = useTranslation();
  const { blocks, currentIndex, karaokeEnabled, positionMs, canSeek, hasLyrics, showSkeleton, isMusicPlaying } = song;
  const { lyricsRef, handleBrowse, handleSeek } = scroll;
  const statusText = isMusicPlaying ? t('songTab.lyrics.empty') : t('songTab.onboarding.hint');
  /* eslint-disable better-tailwindcss/no-unknown-classes */
  return (
    <div className="song-lyrics-viewport">
      {showSkeleton && <SongLyricsSkeleton />}
      {hasLyrics && (
        <div className="song-lyrics" ref={lyricsRef} onWheel={handleBrowse} onTouchMove={handleBrowse} onPointerDown={handleBrowse}
          role="region" aria-label={t('songTab.lyrics.all')}>
          {blocks.map((block, index) => (
            <button className="song-lyric-block" key={block.time_ms} type="button" data-time={block.time_ms}
              aria-current={index === currentIndex ? 'true' : undefined} disabled={!canSeek} onClick={handleSeek}>
              <span className="song-lyric-original">
                {index === currentIndex && karaokeEnabled && block.syllables?.length ? (
                  <KaraokeSyllableLine syllables={block.syllables} lineStartMs={block.time_ms} posMs={positionMs} />
                ) : block.text}
              </span>
              {block.translation && <span className="song-lyric-translation">{block.translation}</span>}
            </button>
          ))}
        </div>
      )}
      {!hasLyrics && !showSkeleton && (
        <div className="song-empty" role="status">
          <img className="song-placeholder-icon-img" src={SvgIcon.MUSIC} alt="" />
          <p>{statusText}</p>
        </div>
      )}
    </div>
  );
  /* eslint-enable better-tailwindcss/no-unknown-classes */
}
