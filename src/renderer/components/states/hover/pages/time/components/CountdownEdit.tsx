

/**
 * @file CountdownEdit.tsx
       
 */

import { type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { SvgIcon } from '../../../../../../utils/SvgIcon';
import { BrightnessControl } from './BrightnessControl';
import { ToolButtons } from './ToolButtons';
import { VolumeControl } from './VolumeControl';
import { useCountdownEdit } from '../hooks/useCountdownEdit';
import type { TimePanelMode } from '../types/timeTabTypes';
import { padZero } from '../utils/timerUtils';

interface CountdownEditProps {
  activePanel: TimePanelMode;
}

export function CountdownEdit({ activePanel }: CountdownEditProps): ReactElement {
  const { t } = useTranslation();
  const {
    timerState,
    isEditing,
    inputHours,
    inputMinutes,
    inputSeconds,
    h,
    m,
    s,
    timerInputsRef,
    handleInputChange,
    handleStart,
    handlePause,
    handleResume,
    handleReset,
  } = useCountdownEdit();

  return (
    <div className="timer-container">
      <ToolButtons />

      <div className="timer-tools-divider" />

      <div className="timer-main-shell">
        <div className={`timer-main${activePanel !== 'countdown' ? ' timer-main-hidden' : ''}`}>
          <div className="timer-title-row">
            <div className="timer-title">
              <span className="text-[10px] text-[var(--color-island-text)] leading-tight">{t('hover.timer.title', { defaultValue: 'Countdown' })}</span>
            </div>
            <span className="text-[10px] text-[var(--color-island-text)] opacity-60 leading-tight ml-2">{t('hover.timer.editHint', { defaultValue: 'Scroll wheel to edit time' })}</span>
          </div>
          <div className="timer-main-row">
            {isEditing ? (
              <div className="timer-inputs" ref={timerInputsRef}>
                <input
                  type="text"
                  className="timer-input"
                  value={inputHours}
                  onChange={(e) => handleInputChange(e.target.value, 'inputHours', 23)}
                  data-setter="inputHours"
                  data-max="23"
                  maxLength={2}
                />
                <span className="timer-sep">:</span>
                <input
                  type="text"
                  className="timer-input"
                  value={inputMinutes}
                  onChange={(e) => handleInputChange(e.target.value, 'inputMinutes', 59)}
                  data-setter="inputMinutes"
                  data-max="59"
                  maxLength={2}
                />
                <span className="timer-sep">:</span>
                <input
                  type="text"
                  className="timer-input"
                  value={inputSeconds}
                  onChange={(e) => handleInputChange(e.target.value, 'inputSeconds', 59)}
                  data-setter="inputSeconds"
                  data-max="59"
                  maxLength={2}
                />
              </div>
            ) : (
              <div className="timer-display">
                <span className="timer-value">{padZero(h)}</span>
                <span className="timer-sep">:</span>
                <span className="timer-value">{padZero(m)}</span>
                <span className="timer-sep">:</span>
                <span className="timer-value">{padZero(s)}</span>
              </div>
            )}

            <div className="timer-controls">
              {timerState === 'running' ? (
                <button className="timer-btn timer-btn-pause" onClick={handlePause} title={t('hover.timer.actions.pause', { defaultValue: 'Pause' })}>
                  <img src={SvgIcon.PAUSE} alt={t('hover.timer.actions.pause', { defaultValue: 'Pause' })} className="timer-btn-icon" />
                </button>
              ) : timerState === 'paused' ? (
                <button className="timer-btn timer-btn-start" onClick={handleResume} title={t('hover.timer.actions.resume', { defaultValue: 'Resume' })}>
                  <img src={SvgIcon.CONTINUE} alt={t('hover.timer.actions.resume', { defaultValue: 'Resume' })} className="timer-btn-icon" />
                </button>
              ) : (
                <button className="timer-btn timer-btn-start" onClick={handleStart} title={t('hover.timer.actions.start', { defaultValue: 'Start' })}>
                  <img src={SvgIcon.CONTINUE} alt={t('hover.timer.actions.start', { defaultValue: 'Start' })} className="timer-btn-icon" />
                </button>
              )}
              <button className="timer-btn timer-btn-reset" onClick={handleReset} title={t('hover.timer.actions.reset', { defaultValue: 'Reset' })}>
                <img src={SvgIcon.REVERT} alt={t('hover.timer.actions.reset', { defaultValue: 'Reset' })} className="timer-btn-icon" />
              </button>
            </div>
          </div>
        </div>
        {activePanel === 'brightness' && <BrightnessControl />}
        {activePanel === 'volume' && <VolumeControl />}
      </div>
    </div>
  );
}
