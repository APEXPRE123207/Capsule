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
 * @file WhitelistStep.tsx
       
 */

import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { WHITELIST_OPTIONS } from '../config/whitelistOptions';
import { useWhitelistSelect } from '../hooks/useWhitelistSelect';
import type { WhitelistStepProps } from '../types';

export function WhitelistStep({ onNext, onPrev }: WhitelistStepProps): ReactElement {
  const { t } = useTranslation();
  const { selected, toggle } = useWhitelistSelect();

  return (
    <div className="guide-step">
      <div className="guide-step-header">
        <h2>{t('guide.whitelist.title', { defaultValue: 'Select Players' })}</h2>
        <p>{t('guide.whitelist.subtitle', { defaultValue: 'Choose players to monitor' })}</p>
      </div>
      <div className="guide-whitelist-list">
        {WHITELIST_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            className={`guide-whitelist-option${selected.includes(opt.value) ? ' selected' : ''}`}
            onClick={(): void => { toggle(opt.value); }}
          >
            <img className="guide-whitelist-icon" src={opt.icon} alt="" />
            <span>{t(opt.labelKey, { defaultValue: opt.value })}</span>
          </button>
        ))}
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
