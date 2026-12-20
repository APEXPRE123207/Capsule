

/**
 * @file SmtcStep.tsx
       
 */

import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { useSmtcTest } from '../hooks/useSmtcTest';
import { extractPlayerName, getPlayerIcon } from '../utils/smtcUtils';
import { SvgIcon, PlayerIcon } from '../../../../../utils/SvgIcon';
import { MarqueeText } from './MarqueeText';
import type { SmtcStepProps } from '../types';

export function SmtcStep({ onNext, onPrev }: SmtcStepProps): ReactElement {
  const { t } = useTranslation();
  const { status, meta } = useSmtcTest();
  const [r, g, b] = meta?.dominantColor ?? [0, 0, 0];

  return (
    <div className="guide-step">
      <div className="guide-step-header">
        <h2>{t('guide.smtc.title', { defaultValue: 'SMTC Media Test' })}</h2>
        <p>{t('guide.smtc.subtitle', { defaultValue: 'Check if system media transport controls are available' })}</p>
      </div>

      <div className="guide-smtc-content">
        {(status === 'loading' || status === 'no-media') && (
          <div className="guide-smtc-empty">
            <div className="guide-smtc-spinner" />
            <p className="guide-smtc-hint">
              {t('guide.smtc.hint', { defaultValue: 'Play a song with your media player' })}
            </p>
          </div>
        )}

        {status === 'success' && meta && (
          <div className="guide-smtc-result">
            <div className="guide-smtc-media-row">
              <div className="guide-smtc-left">
                <div
                  className="guide-smtc-glow"
                  style={{
                    background: `radial-gradient(ellipse at center, rgba(${r}, ${g}, ${b}, 0.4) 0%, transparent 70%)`,
                  }}
                />
                <div
                  className={`guide-smtc-cover${!meta.isPlaying ? ' paused' : ''}`}
                  style={{
                    backgroundImage: meta.coverImage ? `url(${meta.coverImage})` : undefined,
                    boxShadow: `0 0 20px 6px rgba(${r}, ${g}, ${b}, 0.35)`,
                  }}
                />
              </div>
              <div className="guide-smtc-right">
                <MarqueeText className="guide-smtc-title">{meta.title}</MarqueeText>
                <MarqueeText className="guide-smtc-artist">{meta.artist}</MarqueeText>
                {meta.album && <MarqueeText className="guide-smtc-album">{meta.album}</MarqueeText>}
                <div className="guide-smtc-info">
                  <span className="guide-smtc-info-label">
                    {t('guide.smtc.player', { defaultValue: 'Player' })}
                  </span>
                  <span className="guide-smtc-info-value">
                    {getPlayerIcon(meta.sourceAppId) && (
                      <img
                        src={PlayerIcon[getPlayerIcon(meta.sourceAppId)!]}
                        alt=""
                        className="guide-smtc-player-icon"
                      />
                    )}
                    {extractPlayerName(meta.sourceAppId) || t('guide.smtc.unknownPlayer', { defaultValue: 'Unknown' })}
                  </span>
                </div>
              </div>
            </div>

            <div className="guide-smtc-controls">
              <button
                className="guide-smtc-ctrl-btn"
                onClick={(): void => { window.api?.mediaPrev(); }}
                title={t('guide.smtc.prev', { defaultValue: 'Previous' })}
              >
                <img src={SvgIcon.PREVIOUS_SONG} alt="" className="guide-smtc-ctrl-icon guide-smtc-ctrl-icon--sm" />
              </button>
              <button
                className="guide-smtc-ctrl-btn guide-smtc-ctrl-btn--play"
                onClick={(): void => { window.api?.mediaPlayPause(); }}
                title={meta.isPlaying
                  ? t('guide.smtc.pause', { defaultValue: 'Pause' })
                  : t('guide.smtc.play', { defaultValue: 'Play' })}
              >
                {meta.isPlaying ? (
                  <img src={SvgIcon.PAUSE} alt="" className="guide-smtc-ctrl-icon" />
                ) : (
                  <img src={SvgIcon.CONTINUE} alt="" className="guide-smtc-ctrl-icon" />
                )}
              </button>
              <button
                className="guide-smtc-ctrl-btn"
                onClick={(): void => { window.api?.mediaNext(); }}
                title={t('guide.smtc.next', { defaultValue: 'Next' })}
              >
                <img src={SvgIcon.NEXT_SONG} alt="" className="guide-smtc-ctrl-icon guide-smtc-ctrl-icon--sm" />
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="guide-step-footer">
        <button className="guide-prev-btn" onClick={onPrev}>
          {t('guide.actions.prev', { defaultValue: 'Previous' })}
        </button>
        <button className="guide-next-btn" onClick={onNext}>
          {t('guide.actions.next', { defaultValue: 'Next' })}
        </button>
      </div>
    </div>
  );
}
