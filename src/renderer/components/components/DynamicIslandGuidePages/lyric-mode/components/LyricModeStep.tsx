/*
 * eIsland - A sleek, Apple Dynamic Island inspired floating widget for Windows, built with Electron.
  
 *
      
 * Copyright (C) 2026 pyisland.com
 *
   [](https://github.com/  APEX)
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 */

/**
 * @file LyricModeStep.tsx
       
 */

import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { LYRIC_MODE_OPTIONS } from '../config/lyricModeOptions';
import { useLyricModeSetting } from '../hooks/useLyricModeSetting';
import type { LyricModeStepProps } from '../types';

function getSampleLyrics(t: TFunction): string[] {
  return [
    t('guide.lyricMode.sampleLyrics.0', { defaultValue: 'This is a sample lyric line' }),
    t('guide.lyricMode.sampleLyrics.1', { defaultValue: 'Music floating in the air' }),
    t('guide.lyricMode.sampleLyrics.2', { defaultValue: 'Melody gently echoes' }),
    t('guide.lyricMode.sampleLyrics.3', { defaultValue: 'Every note is singing along' }),
  ];
}

function NormalPreview({ lyrics }: { lyrics: string[] }): ReactElement {
  return (
    <div className="guide-lyric-mode-preview-box">
      <span className="guide-lyric-mode-line dim">{lyrics[0]}</span>
      <span className="guide-lyric-mode-line current">{lyrics[1]}</span>
      <span className="guide-lyric-mode-line dim">{lyrics[2]}</span>
      <span className="guide-lyric-mode-line dimmer">{lyrics[3]}</span>
    </div>
  );
}

function KaraokePreview({ lyrics }: { lyrics: string[] }): ReactElement {
  return (
    <div className="guide-lyric-mode-preview-box">
      <span className="guide-lyric-mode-line dim">{lyrics[0]}</span>
      <span className="guide-lyric-mode-line sweep">{lyrics[1]}</span>
      <span className="guide-lyric-mode-line dim">{lyrics[2]}</span>
      <span className="guide-lyric-mode-line dimmer">{lyrics[3]}</span>
    </div>
  );
}

export function LyricModeStep({ onNext, onPrev }: LyricModeStepProps): ReactElement {
  const { t } = useTranslation();
  const { karaoke, setKaraoke } = useLyricModeSetting();
  const lyrics = getSampleLyrics(t);

  return (
    <div className="guide-step">
      <div className="guide-step-header">
        <h2>{t('guide.lyricMode.title', { defaultValue: 'Lyric Display Mode' })}</h2>
        <p>{t('guide.lyricMode.subtitle', { defaultValue: 'Choose how lyrics are highlighted' })}</p>
      </div>
      <div className="guide-lyric-mode-content">
        <div className="guide-lyric-mode-card-list">
          {LYRIC_MODE_OPTIONS.map((opt) => {
            const previewKey = opt.value ? 'karaoke' : 'normal';
            const Preview = opt.value ? KaraokePreview : NormalPreview;
            return (
              <button
                key={previewKey}
                className={`guide-lyric-mode-card${karaoke === opt.value ? ' selected' : ''}`}
                onClick={(): void => { setKaraoke(opt.value); }}
              >
                <div className="guide-lyric-mode-preview">
                  <Preview lyrics={lyrics} />
                </div>
                <span className="guide-lyric-mode-card-label">
                  {t(opt.labelKey, { defaultValue: previewKey })}
                </span>
                <span className="guide-lyric-mode-card-desc">
                  {t(opt.descKey, { defaultValue: '' })}
                </span>
              </button>
            );
          })}
        </div>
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
