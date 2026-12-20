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
 * @file WelcomeStep.tsx
       
 */

import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import type { WelcomeStepProps } from '../types';

export function WelcomeStep({ onComplete, onPrev }: WelcomeStepProps): ReactElement {
  const { t } = useTranslation();

  return (
    <div className="guide-step">
      <div className="guide-step-header">
        <h2>{t('guide.welcome.title', { defaultValue: 'Welcome to Capsule' })}</h2>
        <p>{t('guide.welcome.subtitle', { defaultValue: 'Setup complete, start your Dynamic Island experience' })}</p>
      </div>
      <div className="guide-welcome-video">
        <video
          src="../video/introoo.mp4"
          autoPlay
          muted
          playsInline
        />
      </div>
      <div className="guide-step-footer">
        <button className="guide-prev-btn" onClick={onPrev}>
          {t('guide.actions.prev', { defaultValue: 'Previous' })}
        </button>
        <button className="guide-next-btn" onClick={onComplete}>
          {t('guide.actions.start', { defaultValue: 'Get Started' })}
        </button>
      </div>
    </div>
  );
}
