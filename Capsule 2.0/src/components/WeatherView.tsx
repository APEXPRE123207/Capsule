// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207) — MIT License
import { Cloud, RotateCcw } from 'lucide-react';
import { formatTemp, WMO_TEXT } from '../lib/ipc';
import type { WeatherInfo } from '../types';

interface WeatherCardProps {
  weather: WeatherInfo | null;
  unit: 'C' | 'F';
  onRefresh: () => void;
}

export function WeatherCard({ weather, unit, onRefresh }: WeatherCardProps) {
  if (!weather) {
    return <div className="flex h-full w-full items-center justify-center text-xs text-[var(--fg-muted)]">Loading weather…</div>;
  }

  return (
    <div className="flex h-full w-full items-center gap-3">
      <div className="flex shrink-0 items-center gap-2">
        <Cloud className="h-6 w-6 text-[var(--accent)]" />
        <div>
          <div className="text-xl leading-none font-bold tabular-nums">{formatTemp(weather.tempC, unit)}</div>
          <div className="mt-0.5 text-[10px] text-[var(--fg-muted)]">{weather.city} · {weather.desc}</div>
        </div>
      </div>
      <div className="h-8 w-px shrink-0 bg-[var(--border)]" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        {weather.forecast.map((d) => {
          const day = new Date(`${d.date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short' });
          return (
            <div key={d.date} className="flex items-center justify-between gap-2 text-[11px]">
              <span className="w-8 text-[var(--fg-muted)]">{day}</span>
              <span className="flex-1 truncate">{WMO_TEXT[d.code] || 'Clear'}</span>
              <span className="w-8 text-right text-[var(--fg-dim)]">{d.rain}%</span>
              <span className="w-20 text-right tabular-nums">{formatTemp(d.min, unit)} / {formatTemp(d.max, unit)}</span>
            </div>
          );
        })}
      </div>
      <button onClick={(e) => { e.stopPropagation(); onRefresh(); }} className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg hover:bg-[var(--surface-hover)]" title="Refresh">
        <RotateCcw className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
