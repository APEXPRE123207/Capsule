

import { useTranslation } from 'react-i18next';
import { SvgIcon } from '../../../../../../utils/SvgIcon';
import useSongVolume from '../hooks/useSongVolume';
import type { CSSProperties, ReactElement } from 'react';

export default function SongVolumeControl(): ReactElement {
  const { t } = useTranslation();
  const { volume, isAvailable, handleVolumeChange } = useSongVolume();
  const valueText = isAvailable ? `${volume}%` : t('hover.volume.unavailable');
  /* eslint-disable better-tailwindcss/no-unknown-classes */
  return (
    <div className="song-volume" title={t('hover.volume.title')}>
      <img className="song-volume-icon-img" src={volume === 0 ? SvgIcon.MUTE : SvgIcon.VOLUME} alt="" />
      <input className="song-volume-slider" type="range" min={0} max={100} step={1}
        value={volume} disabled={!isAvailable} onChange={handleVolumeChange}
        aria-label={t('hover.volume.sliderLabel')} aria-valuetext={valueText}
        style={{ '--song-volume': `${volume}%` } as CSSProperties} />
      <span className="song-volume-value" aria-hidden="true">{valueText}</span>
    </div>
  );
  /* eslint-enable better-tailwindcss/no-unknown-classes */
}
