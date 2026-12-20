

/**
 * @file PositionSettingsPage.tsx
       
 */

import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import type { AppSettingsSectionProps } from './types';
import IslandScaleSettingsCard from './islandScaleSettingsCard';

type PositionSettingsPageProps = Pick<
  AppSettingsSectionProps,
  | 'islandPositionOffset'
  | 'islandPositionLocked'
  | 'onIslandPositionLockedChange'
  | 'applyIslandPositionOffset'
  | 'islandPositionInput'
  | 'setIslandPositionInput'
  | 'applyIslandPositionInput'
  | 'islandPositionInputChanged'
  | 'cancelIslandPositionInput'
  | 'islandDisplaySelection'
  | 'islandDisplayOptions'
  | 'setIslandDisplaySelection'
>;

export function PositionSettingsPage({
  islandPositionOffset,
  islandPositionLocked,
  onIslandPositionLockedChange,
  applyIslandPositionOffset,
  islandPositionInput,
  setIslandPositionInput,
  applyIslandPositionInput,
  islandPositionInputChanged,
  cancelIslandPositionInput,
  islandDisplaySelection,
  islandDisplayOptions,
  setIslandDisplaySelection,
}: PositionSettingsPageProps): ReactElement {
  const { t } = useTranslation();

  return (
    <div className="max-expand-settings-section">
      <div className="settings-cards">
        <IslandScaleSettingsCard />
        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.app.position.displayTitle', { defaultValue: 'Display Selection' })}</div>
            <div className="settings-card-subtitle">{t('settings.app.position.displayHint', { defaultValue: 'Choose which monitor shows Dynamic Island in multi-display setups. Takes effect after restart.' })}</div>
          </div>
          <div className="settings-hotkey-row">
            <label className="settings-field" style={{ flex: 1 }}>
              <span className="settings-field-label">{t('settings.app.position.displayLabel', { defaultValue: 'Target Display' })}</span>
              <select
                className="settings-field-input"
                value={islandDisplaySelection}
                onChange={(e) => {
                  setIslandDisplaySelection(e.target.value);
                }}
              >
                {islandDisplayOptions.map((item) => (
                  <option key={item.id} value={item.id}>{item.label}</option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.app.position.quickAdjustTitle', { defaultValue: 'Quick Nudge' })}</div>
            <div className="settings-card-subtitle">{t('settings.app.position.quickAdjustHint', { defaultValue: 'Each click moves the island by 10px and saves automatically.' })}</div>
          </div>
          <div className="settings-hotkey-row">
            <button className="settings-hotkey-btn" type="button" onClick={() => applyIslandPositionOffset(islandPositionOffset.x - 10, islandPositionOffset.y)}>{t('settings.app.position.moveLeft', { defaultValue: 'Left 10' })}</button>
            <button className="settings-hotkey-btn" type="button" onClick={() => applyIslandPositionOffset(islandPositionOffset.x + 10, islandPositionOffset.y)}>{t('settings.app.position.moveRight', { defaultValue: 'Right 10' })}</button>
            <button className="settings-hotkey-btn" type="button" onClick={() => applyIslandPositionOffset(islandPositionOffset.x, islandPositionOffset.y - 10)}>{t('settings.app.position.moveUp', { defaultValue: 'Up 10' })}</button>
            <button className="settings-hotkey-btn" type="button" onClick={() => applyIslandPositionOffset(islandPositionOffset.x, islandPositionOffset.y + 10)}>{t('settings.app.position.moveDown', { defaultValue: 'Down 10' })}</button>
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.app.position.lockTitle', { defaultValue: 'Lock Dynamic Island Position' })}</div>
            <div className="settings-card-subtitle">{t('settings.app.position.lockHint', { defaultValue: 'When enabled, mouse dragging is disabled only in pill mode. Position calibration remains available.' })}</div>
          </div>
          <div className="settings-card-inline-row">
            <label className="settings-card-check">
              <input
                type="checkbox"
                checked={islandPositionLocked}
                onChange={(e) => onIslandPositionLockedChange(e.target.checked)}
              />
              {t('settings.app.position.lockToggle', { defaultValue: 'Lock the Dynamic Island position in pill mode' })}
            </label>
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.app.position.preciseTitle', { defaultValue: 'Precise Offset' })}</div>
            <div className="settings-card-subtitle">{t('settings.app.position.preciseHint', { defaultValue: 'Enter horizontal / vertical offset (px). Press Enter or click Apply to commit.' })}</div>
          </div>
          <div className="settings-hotkey-row">
            <label className="settings-field" style={{ flex: 1 }}>
              <span className="settings-field-label">{t('settings.app.position.xLabel', { defaultValue: 'Horizontal X (px)' })}</span>
              <input
                className="settings-field-input"
                type="number"
                min={-2000}
                max={2000}
                value={islandPositionInput.x}
                onChange={(e) => {
                  setIslandPositionInput((prev) => ({ ...prev, x: e.target.value }));
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    applyIslandPositionInput();
                  }
                }}
              />
            </label>
            <label className="settings-field" style={{ flex: 1 }}>
              <span className="settings-field-label">{t('settings.app.position.yLabel', { defaultValue: 'Vertical Y (px)' })}</span>
              <input
                className="settings-field-input"
                type="number"
                min={-1200}
                max={1200}
                value={islandPositionInput.y}
                onChange={(e) => {
                  setIslandPositionInput((prev) => ({ ...prev, y: e.target.value }));
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    applyIslandPositionInput();
                  }
                }}
              />
            </label>
          </div>
          <div className="settings-hotkey-row">
            <button className="settings-hotkey-btn" type="button" onClick={applyIslandPositionInput} disabled={!islandPositionInputChanged}>{t('settings.app.position.apply', { defaultValue: 'Apply' })}</button>
            <button className="settings-hotkey-btn" type="button" onClick={cancelIslandPositionInput} disabled={!islandPositionInputChanged}>{t('settings.app.position.cancel', { defaultValue: 'Cancel' })}</button>
            <button className="settings-hotkey-btn" type="button" onClick={() => applyIslandPositionOffset(0, 0)}>{t('settings.app.position.resetDefault', { defaultValue: 'Reset default position' })}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
