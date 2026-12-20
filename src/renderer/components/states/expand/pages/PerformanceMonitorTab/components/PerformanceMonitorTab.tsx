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
 * @file PerformanceMonitorTab.tsx
       
 */

import { useTranslation } from 'react-i18next';
import { usePerformanceMonitorTab } from '../hooks/usePerformanceMonitorTab';
import { buildPerformanceDashboard } from '../utils/performanceMonitorUtils';
import { MetricCard } from './MetricCard';
import type { ReactElement } from 'react';

export function PerformanceMonitorTab(): ReactElement {
  const { t } = useTranslation();
  const {
    snapshot,
    monitoringEnabled,
    failed,
    chartColors,
    startMonitoring,
    stopMonitoring,
    handleHidePage,
    openHardwareSettings,
  } = usePerformanceMonitorTab();

  if (!snapshot) {
    return (
      <div className="expand-tab-panel pm-tab-panel">
        <div className="pm-panel-wrap pm-panel-loading">
          <div className={`pm-loading${monitoringEnabled ? '' : ' pm-loading--idle'}`}>
            {monitoringEnabled && !failed && <span className="pm-loading-spinner" aria-hidden="true" />}
            <span className="pm-loading-text">
              {!monitoringEnabled
                ? t('expanded.performanceMonitor.startHint', { defaultValue: 'Click Start Monitoring on first entry' })
                : failed
                  ? t('expanded.performanceMonitor.error', { defaultValue: 'System performance data is unavailable' })
                  : t('expanded.performanceMonitor.loading', { defaultValue: 'Loading system performance data...' })}
            </span>
            {!monitoringEnabled && (
              <div className="pm-start-actions">
                <button className="pm-start-monitor-btn" type="button" onClick={startMonitoring}>
                  {t('expanded.performanceMonitor.startMonitor', { defaultValue: 'Start Monitoring' })}
                </button>
                <button className="pm-start-monitor-btn pm-start-monitor-btn--secondary" type="button" onClick={handleHidePage}>
                  {t('expanded.performanceMonitor.hidePage', { defaultValue: 'Hide This Page' })}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  const { metrics, infoItems } = buildPerformanceDashboard(snapshot, chartColors, t);

  return (
    <div className="expand-tab-panel pm-tab-panel">
      <div className="pm-panel-wrap">
        <div className="pm-dashboard-head">
          <div className="pm-title-group">
            <span className="pm-title">{t('expanded.performanceMonitor.title', { defaultValue: 'System Performance' })}</span>
            <div className="pm-subtitle-row">
              <span className="pm-subtitle">{t('expanded.performanceMonitor.subtitle', { defaultValue: 'Live hardware status and temperatures' })}</span>
              <button
                className={`pm-monitor-toggle-btn${monitoringEnabled ? ' pm-monitor-toggle-btn--stop' : ''}`}
                type="button"
                onClick={monitoringEnabled ? stopMonitoring : startMonitoring}
              >
                {monitoringEnabled
                  ? t('expanded.performanceMonitor.stopMonitor', { defaultValue: 'Stop Monitoring' })
                  : t('expanded.performanceMonitor.startMonitor', { defaultValue: 'Start Monitoring' })}
              </button>
            </div>
          </div>
          <button className="pm-hardware-settings-link" type="button" onClick={openHardwareSettings}>
            {t('expanded.performanceMonitor.hardwareSettingsLink', { defaultValue: 'Hardware looks different? Click to adjust' })}
          </button>
        </div>
        <div className="pm-dashboard-body">
          <div className="pm-info-panel">
            {infoItems.map((item) => (
              <div className="pm-info-row" key={item.label}>
                <span className="pm-info-label">{item.label}</span>
                <span className="pm-info-value">{item.value}</span>
              </div>
            ))}
          </div>
          <div className="pm-metrics-grid">
            {metrics.map((metric) => (
              <MetricCard
                key={metric.label}
                label={metric.label}
                value={metric.value}
                valueText={metric.valueText}
                detail={metric.detail}
                temperature={metric.temperature}
                accent={metric.accent}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
