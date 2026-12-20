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
 * @file PerformanceMetricGrid.tsx
       
 */

import { useTranslation } from 'react-i18next';
import {
  PERFORMANCE_MONITOR_METRIC_KEYS,
  type PerformanceMonitorChartColors,
  type PerformanceMonitorMetricKey,
} from '../../../../../../utils/performanceMonitorColors';
import type { ReactElement } from 'react';

interface PerformanceMetricValue {
  percent: number | null;
  temperature: number | null;
}

export type PerformanceWidgetMetrics = Record<PerformanceMonitorMetricKey, PerformanceMetricValue>;

interface PerformanceMetricGridProps {
  metrics: PerformanceWidgetMetrics;
  colors: PerformanceMonitorChartColors;
}

const METRIC_LABEL_KEYS: Record<PerformanceMonitorMetricKey, string> = {
  cpu: 'expanded.performanceMonitor.labels.cpu',
  gpu: 'expanded.performanceMonitor.labels.gpu',
  memory: 'expanded.performanceMonitor.labels.memory',
  disk: 'expanded.performanceMonitor.labels.disk',
};

export function PerformanceMetricGrid({ metrics, colors }: PerformanceMetricGridProps): ReactElement {
  const { t } = useTranslation();
  return (
    <div className="ov-dash-performance-grid">
      {PERFORMANCE_MONITOR_METRIC_KEYS.map((key) => {
        const { percent, temperature } = metrics[key];
        return (
          <div key={key} className="ov-dash-performance-item">
            <div className="ov-dash-performance-head">
              <span className="ov-dash-performance-label">{t(METRIC_LABEL_KEYS[key])}</span>
              {temperature !== null && <span className="ov-dash-performance-temp">{`${temperature}℃`}</span>}
              <span className="ov-dash-performance-value">{percent === null ? '--' : `${percent}%`}</span>
            </div>
            <div className="ov-dash-performance-track">

              <div className="ov-dash-performance-fill" style={{ background: colors[key], transform: `scaleX(${(percent ?? 0) / 100})` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function PerformanceMetricSkeleton(): ReactElement {
  const { t } = useTranslation();
  return (
    <div className="ov-dash-performance-grid" role="status" aria-busy="true" aria-label={t('expanded.performanceMonitor.loading')}>
      {PERFORMANCE_MONITOR_METRIC_KEYS.map((key) => (
        <div key={key} className="ov-dash-performance-item ov-dash-performance-skeleton">
          <div className="ov-dash-performance-head">
            <span className="ov-dash-performance-skeleton-block ov-dash-performance-skeleton-label" />
            <span className="ov-dash-performance-skeleton-block ov-dash-performance-skeleton-value" />
          </div>
          <div className="ov-dash-performance-track" />
        </div>
      ))}
    </div>
  );
}
