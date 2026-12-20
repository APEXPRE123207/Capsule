

import { useTranslation } from 'react-i18next';
import { SONG_SKELETON_ROWS } from '../config/songConstants';
import type { ReactElement } from 'react';

export default function SongLyricsSkeleton(): ReactElement {
  const { t } = useTranslation();
  /* eslint-disable better-tailwindcss/no-unknown-classes */
  return (
    <div className="song-lyrics-skeleton" role="status" aria-busy="true" aria-label={t('songTab.lyrics.loading')}>
      <div className="song-skeleton-lines" aria-hidden="true">
        {SONG_SKELETON_ROWS.map((key) => (
          <div className="song-skeleton-row" key={key}>
            <span className="settings-skeleton-block settings-skeleton-sweep song-skeleton-original" />
            <span className="settings-skeleton-block settings-skeleton-sweep song-skeleton-translation" />
          </div>
        ))}
      </div>
    </div>
  );
  /* eslint-enable better-tailwindcss/no-unknown-classes */
}
