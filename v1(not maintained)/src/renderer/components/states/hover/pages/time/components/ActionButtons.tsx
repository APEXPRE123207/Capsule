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
 * @file ActionButtons.tsx
       
 */

import { type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { SvgIcon } from '../../../../../../utils/SvgIcon';
import { useActionButtons } from '../hooks/useActionButtons';
import type { ActionButtonsProps } from '../types/timeTabTypes';

export function ActionButtons({
  hideIcon = SvgIcon.HIDE,
  powerOffIcon = SvgIcon.POWER_OFF,
}: ActionButtonsProps): ReactElement {
  const { t } = useTranslation();
  const { handleHide, handleQuit } = useActionButtons();

  return (
    <div className="action-buttons">
      <button
        className="action-btn"
        onClick={handleHide}
        title={t('hover.actions.hideIsland', { defaultValue: 'Hide Dynamic Island' })}
        aria-label={t('hover.actions.hideIsland', { defaultValue: 'Hide Dynamic Island' })}
      >
        <img src={hideIcon} alt={t('hover.actions.hide', { defaultValue: 'Hide' })} className="action-btn-icon" />
      </button>
      <button
        className="action-btn"
        onClick={handleQuit}
        title={t('hover.actions.quitIsland', { defaultValue: 'Quit Dynamic Island' })}
        aria-label={t('hover.actions.quitIsland', { defaultValue: 'Quit Dynamic Island' })}
      >
        <img src={powerOffIcon} alt={t('hover.actions.quit', { defaultValue: 'Quit' })} className="action-btn-icon" />
      </button>
    </div>
  );
}
