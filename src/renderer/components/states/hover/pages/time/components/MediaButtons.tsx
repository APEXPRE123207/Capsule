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
 * @file MediaButtons.tsx
       
 */

import { type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { SvgIcon } from '../../../../../../utils/SvgIcon';
import type { TimePanelMode } from '../types/timeTabTypes';

interface MediaButtonsProps {
  activePanel: TimePanelMode;
  onPanelToggle: (panel: Exclude<TimePanelMode, 'countdown'>) => void;
}

export function MediaButtons({
  activePanel,
  onPanelToggle,
}: MediaButtonsProps): ReactElement {
  const { t } = useTranslation();

  return (
    <div className="media-buttons">
      <button
        className="action-btn"
        onClick={() => onPanelToggle('brightness')}
        title={t('hover.media.brightness', { defaultValue: 'Brightness' })}
        aria-label={t('hover.media.brightness', { defaultValue: 'Brightness' })}
        aria-pressed={activePanel === 'brightness'}
      >
        <img src={SvgIcon.BRIGHTNESS} alt={t('hover.media.brightness', { defaultValue: 'Brightness' })} className="action-btn-icon" />
      </button>
      <button
        className="action-btn"
        onClick={() => onPanelToggle('volume')}
        title={t('hover.media.volume', { defaultValue: 'Volume' })}
        aria-label={t('hover.media.volume', { defaultValue: 'Volume' })}
        aria-pressed={activePanel === 'volume'}
      >
        <img src={SvgIcon.VOLUME} alt={t('hover.media.volume', { defaultValue: 'Volume' })} className="action-btn-icon" />
      </button>
    </div>
  );
}
