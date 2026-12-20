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
 * @file ToolButtons.tsx
       
 */

import { type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { SvgIcon } from '../../../../../../utils/SvgIcon';
import { useToolButtons } from '../hooks/useToolButtons';

export function ToolButtons(): ReactElement {
  const { t } = useTranslation();
  const { handleScreenshot, handleTaskManager } = useToolButtons();

  return (
    <div className="timer-tools">
      <button className="action-btn" onClick={handleScreenshot} title={t('hover.tools.screenshot', { defaultValue: 'Screenshot' })}>
        <img src={SvgIcon.SCREENSHOT} alt={t('hover.tools.screenshot', { defaultValue: 'Screenshot' })} className="action-btn-icon" />
      </button>
      <button className="action-btn" onClick={handleTaskManager} title={t('hover.tools.taskManager', { defaultValue: 'Task Manager' })}>
        <img src={SvgIcon.TASK_MANAGER} alt={t('hover.tools.taskManager', { defaultValue: 'Task Manager' })} className="action-btn-icon" />
      </button>
    </div>
  );
}
