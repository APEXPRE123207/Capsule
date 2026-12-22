



import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SvgIcon } from '../../../../../../../utils/SvgIcon';
import { readEffectiveAudioVolume } from '../../../../../../../utils/audio/volume';
import {
  MOKUGYO_AUDIO_SRC,
  MOKUGYO_FLOAT_DURATION_MS,
  MOKUGYO_HIT_ANIMATION_MS,
} from '../../utils/overviewUtils';

interface MokugyoFloatingMerit {
  id: number;
  driftX: number;
}


export function MokugyoWidget(): React.ReactElement {
  const { t } = useTranslation();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hitResetTimerRef = useRef<number | null>(null);
  const floatingTimerRef = useRef<Record<number, number>>({});
  const [hitting, setHitting] = useState(false);
  const [meritCount, setMeritCount] = useState(0);
  const [floatingMerits, setFloatingMerits] = useState<MokugyoFloatingMerit[]>([]);

  useEffect(() => {
    const audio = new Audio(MOKUGYO_AUDIO_SRC);
    audio.preload = 'auto';
    audioRef.current = audio;

    return () => {
      if (hitResetTimerRef.current !== null) {
        window.clearTimeout(hitResetTimerRef.current);
      }
      Object.values(floatingTimerRef.current).forEach((timerId) => {
        window.clearTimeout(timerId);
      });
      floatingTimerRef.current = {};
      const current = audioRef.current;
      if (current) {
        current.pause();
        current.src = '';
      }
      audioRef.current = null;
    };
  }, []);

  const handleStrike = useCallback((): void => {
    setMeritCount((prev) => prev + 1);
    setHitting(false);
    window.requestAnimationFrame(() => {
      setHitting(true);
    });

    const floatingId = Date.now() + Math.floor(Math.random() * 1000);
    const driftX = Math.floor(Math.random() * 22) - 11;
    setFloatingMerits((prev) => [...prev, { id: floatingId, driftX }]);
    const timer = window.setTimeout(() => {
      setFloatingMerits((prev) => prev.filter((item) => item.id !== floatingId));
      delete floatingTimerRef.current[floatingId];
    }, MOKUGYO_FLOAT_DURATION_MS);
    floatingTimerRef.current[floatingId] = timer;

    if (hitResetTimerRef.current !== null) {
      window.clearTimeout(hitResetTimerRef.current);
    }
    hitResetTimerRef.current = window.setTimeout(() => {
      setHitting(false);
      hitResetTimerRef.current = null;
    }, MOKUGYO_HIT_ANIMATION_MS);

    const audio = audioRef.current;
    if (!audio) return;
    try {
      audio.currentTime = 0;
    } catch {
      // noop
    }
    audio.play().then(async () => {
      const targetVolume = await readEffectiveAudioVolume('effect').catch(() => 1);
      audio.volume = targetVolume;
    }).catch(() => { });
  }, []);

  return (
    <div className="ov-dash-widget ov-dash-mokugyo-widget">
      <div className="ov-dash-widget-header">
        <span className="ov-dash-widget-title">{t('overview.mokugyo.title', { defaultValue: 'Electronic Mokugyo' })}</span>
        <span className="ov-dash-mokugyo-count">
          {t('overview.mokugyo.total', { defaultValue: 'Total Merit' })} {meritCount}
        </span>
      </div>
      <div className="ov-dash-mokugyo-body">
        <div className="ov-dash-mokugyo-float-layer" aria-hidden="true">
          {floatingMerits.map((item) => (
            <span
              key={item.id}
              className="ov-dash-mokugyo-float"
              style={{ '--mokugyo-float-dx': `${item.driftX}px` } as React.CSSProperties}
            >
              {t('overview.mokugyo.plusOne', { defaultValue: 'Merit +1' })}
            </span>
          ))}
        </div>
        <button
          className="ov-dash-mokugyo-hit-btn"
          type="button"
          onClick={handleStrike}
          title={t('overview.mokugyo.strike', { defaultValue: 'Strike once' })}
          aria-label={t('overview.mokugyo.strike', { defaultValue: 'Strike once' })}
        >
          <img
            src={SvgIcon.APP}
            alt=""
            aria-hidden="true"
            className={`ov-dash-mokugyo-icon${hitting ? ' ov-dash-mokugyo-icon--hit' : ''}`}
          />
        </button>
      </div>
    </div>
  );
}
