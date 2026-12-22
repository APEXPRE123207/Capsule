

import { useTranslation } from 'react-i18next';
import { SvgIcon } from '../../../../../../utils/SvgIcon';
import { ScrollingText } from '../../../../lyrics/components/ScrollingText';
import type { ReactElement } from 'react';
import type { SongArtworkProps } from '../types/songTypes';

export default function SongArtwork({ song }: SongArtworkProps): ReactElement {
  const { t } = useTranslation();
  const { mediaInfo, coverImage, trackKey } = song;
  const title = mediaInfo.title || t('songTab.meta.notPlaying');
  const artist = mediaInfo.artist || t('hover.music.unknownArtist');
  /* eslint-disable better-tailwindcss/no-unknown-classes */
  return (
    <div className="song-artwork-column">
      <div className="song-cover">
        {coverImage ? <img src={coverImage} alt={title} draggable={false} /> : <img className="song-placeholder-icon-img" src={SvgIcon.MUSIC} alt="" />}
      </div>
      <div className="song-meta">
        <div className="song-title" role="heading" aria-level={2} title={title}>
          <ScrollingText key={trackKey} className="song-title-text">{title}</ScrollingText>
        </div>
        <p className="song-artist" title={artist}>{artist}</p>
        {mediaInfo.album && <p className="song-album" title={mediaInfo.album}>{mediaInfo.album}</p>}
      </div>

    </div>
  );
  /* eslint-enable better-tailwindcss/no-unknown-classes */
}
