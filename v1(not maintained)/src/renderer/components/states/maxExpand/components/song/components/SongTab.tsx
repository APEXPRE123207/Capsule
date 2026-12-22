

import { useTranslation } from 'react-i18next';
import useSongData from '../hooks/useSongData';
import useSongLyricsScroll from '../hooks/useSongLyricsScroll';
import useSongMediaControls from '../hooks/useSongMediaControls';
import SongArtwork from './songArtwork';
import SongLyricsPanel from './songLyricsPanel';
import SongPlayerBar from './songPlayerBar';
import type { CSSProperties, ReactElement } from 'react';
import '../../../../../../styles/lyrics/lyrics.css';
import '../../../../../../styles/settings/modules/settings-skeleton.css';
import '../styles/song.css';

export default function SongTab(): ReactElement {
  const { t } = useTranslation();
  const song = useSongData();
  const scroll = useSongLyricsScroll(song);
  const controls = useSongMediaControls();
  /* eslint-disable better-tailwindcss/no-unknown-classes */
  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <section className="max-expand-tab-panel song-panel" onKeyDown={scroll.handleKeyDown}
      aria-label={t('maxExpand.nav.song')}
      style={{ '--song-accent': song.dominantColor.join(', ') } as CSSProperties}>
      <div className="song-layout">
        <SongArtwork song={song} />
        <SongLyricsPanel song={song} scroll={scroll} />
      </div>
      <SongPlayerBar song={song} controls={controls} />
    </section>
  );
  /* eslint-enable better-tailwindcss/no-unknown-classes */
}
