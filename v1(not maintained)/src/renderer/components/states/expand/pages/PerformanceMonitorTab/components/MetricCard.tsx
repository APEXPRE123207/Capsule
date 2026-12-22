

import { clampPercent } from '../utils/performanceMonitorUtils';
import type { ReactElement } from 'react';
import type { MetricCardProps } from '../types/performanceMonitorTypes';

export function MetricCard({ label, value, valueText, detail, temperature, accent }: MetricCardProps): ReactElement {
  const percent = clampPercent(value);
  return (
    <div className="pm-metric-card">
      <div
        className="pm-meter-ring"
        style={{ background: `conic-gradient(${accent} ${percent * 3.6}deg, rgba(var(--color-text-rgb), 0.1) 0deg)` }}
      >
        <div className="pm-meter-core">{valueText}</div>
      </div>
      <div className="pm-metric-body">
        <div className="pm-metric-head">
          <span className="pm-metric-label">{label}</span>
          <span className="pm-metric-temp">{temperature}</span>
        </div>
        <div className="pm-metric-detail">{detail}</div>
        <div className="pm-progress-track">
          <div className="pm-progress-fill" style={{ width: `${percent}%`, background: accent }} />
        </div>
      </div>
    </div>
  );
}
