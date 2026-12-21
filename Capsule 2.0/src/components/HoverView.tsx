// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207) — MIT License
import { useState } from 'react';
import {
  Activity,
  Contrast,
  Crop,
  EyeOff,
  Pause,
  Play,
  Power,
  RotateCcw,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatTemp, invoke } from '../lib/ipc';
import { createWheelStepper } from '../lib/wheel';
import type { HoverTab, MediaInfo, Settings, TimerState, WeatherInfo } from '../types';
import { MusicView } from './MusicView';
import { WeatherCard } from './WeatherView';

const timerWheel = createWheelStepper({ threshold: 48, cooldownMs: 110, lockPerGesture: false });
const pad = (n: number) => String(n).padStart(2, '0');

interface HoverViewProps {
  hoverTab: HoverTab;
  setHoverTab: (t: HoverTab) => void;
  clock: Date;
  weather: WeatherInfo | null;
  media: MediaInfo;
  settings: Settings;
  timer: TimerState;
  setTimer: React.Dispatch<React.SetStateAction<TimerState>>;
  onExpand: () => void;
  onMonitor: () => void;
  onScreenshot: () => void;
  onRefreshWeather: () => void;
  onMediaAction: (action: string, ms?: number) => void;
}

export function HoverView(props: HoverViewProps) {
  const { hoverTab, setHoverTab, clock, weather, media, settings, timer, setTimer } = props;
  const [rightPanel, setRightPanel] = useState<'timer' | 'volume' | 'brightness'>('timer');
  const [vol, setVol] = useState({ level: 60, muted: false });
  const [bright, setBright] = useState({ level: 75, ok: true, msg: '' });

  const dots: Array<HoverTab | 'expand'> = ['tools', 'music', 'weather', 'expand'];
  const timeStr = clock.toLocaleTimeString('en-GB', { hour12: false });
  const dateStr = clock.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const tempStr = weather ? ` · ${formatTemp(weather.tempC, settings.tempUnit)}` : '';

  const [hh, mm, ss] =
    timer.running || timer.paused
      ? [Math.floor(timer.remaining / 3600), Math.floor((timer.remaining % 3600) / 60), timer.remaining % 60]
      : [timer.h, timer.m, timer.s];

  const onDigitWheel = (e: React.WheelEvent, key: 'h' | 'm' | 's', max: number) => {
    e.preventDefault();
    e.stopPropagation();
    if (timer.running || timer.paused) return;
    const step = timerWheel.consume(e.nativeEvent);
    if (step === 0) return;
    setTimer((prev) => {
      let next = prev[key] + (step < 0 ? 1 : -1);
      if (next < 0) next = max;
      if (next > max) next = 0;
      return { ...prev, [key]: next };
    });
  };

  const toggleVolume = async () => {
    if (rightPanel === 'volume') { setRightPanel('timer'); return; }
    const v = await invoke<{ level: number; muted: boolean }>('audio_get_volume').catch(() => vol);
    setVol(v);
    setRightPanel('volume');
  };

  const toggleBrightness = async () => {
    if (rightPanel === 'brightness') { setRightPanel('timer'); return; }
    try {
      const level = await invoke<number>('brightness_get');
      setBright({ level, ok: true, msg: '' });
    } catch (err) {
      setBright((b) => ({ ...b, ok: false, msg: String(err) }));
    }
    setRightPanel('brightness');
  };

  return (
    <div className="flex h-full w-full items-center gap-2 px-4">
      <div className="flex shrink-0 flex-col items-center justify-center gap-[5px] py-1 pr-1.5">
        {dots.map((d) => (
          <button
            key={d}
            title={d}
            onClick={(e) => {
              e.stopPropagation();
              if (d === 'expand') props.onExpand();
              else setHoverTab(d);
            }}
            className={`nav-dot ${hoverTab === d ? 'active' : ''}`}
          />
        ))}
      </div>

      <div className="flex h-full min-w-0 flex-1 items-center">
        {hoverTab === 'music' && (
          <MusicView media={media} settings={settings} lyricsLines={[]} activeLyricIdx={-1} lyricsLoading={false} lyricsPlain="" compact onAction={props.onMediaAction} />
        )}

        {hoverTab === 'weather' && (
          <WeatherCard weather={weather} unit={settings.tempUnit} onRefresh={props.onRefreshWeather} />
        )}

        {hoverTab === 'tools' && (
          <div className="flex w-full items-center justify-between gap-2">
            {/* Left 6 quick icons */}
            <div className="grid shrink-0 grid-cols-3 gap-x-1 gap-y-0.5">
              <button onClick={() => invoke('hide_window')} title="Hide Capsule" className="flex h-7 w-7 items-center justify-center rounded-md transition hover:scale-110 active:scale-95">
                <EyeOff className="h-[18px] w-[18px]" />
              </button>
              <button onClick={toggleBrightness} title="Brightness" className={`flex h-7 w-7 items-center justify-center rounded-md transition hover:scale-110 active:scale-95 ${rightPanel === 'brightness' ? 'opacity-100' : 'opacity-85'}`}>
                <Contrast className="h-[18px] w-[18px]" />
              </button>
              <button onClick={props.onScreenshot} title="Screenshot" className="flex h-7 w-7 items-center justify-center rounded-md transition hover:scale-110 active:scale-95">
                <Crop className="h-[18px] w-[18px]" />
              </button>
              <button onClick={() => invoke('quit_app')} title="Quit Capsule" className="flex h-7 w-7 items-center justify-center rounded-md transition hover:scale-110 hover:text-red-400 active:scale-95">
                <Power className="h-[18px] w-[18px]" />
              </button>
              <button onClick={toggleVolume} title="Volume" className={`flex h-7 w-7 items-center justify-center rounded-md transition hover:scale-110 active:scale-95 ${rightPanel === 'volume' ? 'opacity-100' : 'opacity-85'}`}>
                {vol.muted ? <VolumeX className="h-[18px] w-[18px]" /> : <Volume2 className="h-[18px] w-[18px]" />}
              </button>
              <button onClick={props.onMonitor} title="System Monitor" className="flex h-7 w-7 items-center justify-center rounded-md transition hover:scale-110 active:scale-95">
                <Activity className="h-[18px] w-[18px]" />
              </button>
            </div>

            <div className="h-7 w-px shrink-0 bg-white/20" />

            {/* Center Time + Date + Live Temp */}
            <div className="flex min-w-0 flex-1 flex-col items-center justify-center text-center">
              <div className="text-[15px] leading-tight font-semibold tracking-tight tabular-nums">{timeStr}</div>
              <div className="truncate text-[11px] text-[var(--fg-muted)] tabular-nums">
                {dateStr}{tempStr}
              </div>
            </div>

            <div className="h-7 w-px shrink-0 bg-white/20" />

            {/* Right: Countdown Timer or Volume / Brightness Slider */}
            {rightPanel === 'volume' && (
              <div className="flex w-[190px] shrink-0 flex-col gap-1">
                <div className="flex justify-between text-[10px]">
                  <span className="text-[var(--fg-muted)]">Volume</span>
                  <span className="tabular-nums">{vol.muted ? 'Muted' : `${vol.level}%`}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      const next = !vol.muted;
                      setVol((v) => ({ ...v, muted: next }));
                      invoke('audio_set_mute', { muted: next });
                    }}
                    className="flex h-6 w-6 items-center justify-center rounded-md hover:bg-[var(--surface-hover)]"
                  >
                    {vol.muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={vol.level}
                    onChange={(e) => {
                      const level = Number(e.target.value);
                      setVol((v) => ({ ...v, level }));
                      invoke('audio_set_volume', { level });
                    }}
                    className="flex-1 accent-[var(--fg)]"
                  />
                </div>
              </div>
            )}

            {rightPanel === 'brightness' && (
              <div className="flex w-[190px] shrink-0 flex-col gap-1">
                <div className="flex justify-between text-[10px]">
                  <span className="text-[var(--fg-muted)]">Brightness</span>
                  <span className="tabular-nums">{bright.ok ? `${bright.level}%` : 'N/A'}</span>
                </div>
                {bright.ok ? (
                  <div className="flex items-center gap-1.5">
                    <Sun className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={bright.level}
                      onChange={(e) => {
                        const level = Number(e.target.value);
                        setBright((b) => ({ ...b, level }));
                      }}
                      onMouseUp={(e) => {
                        invoke('brightness_set', { level: Number((e.target as HTMLInputElement).value) })
                          .catch((err) => setBright((b) => ({ ...b, ok: false, msg: String(err) })));
                      }}
                      className="flex-1 accent-[var(--fg)]"
                    />
                  </div>
                ) : (
                  <div className="truncate text-[10px] text-[var(--fg-dim)]">{bright.msg || 'Unsupported display'}</div>
                )}
              </div>
            )}

            {rightPanel === 'timer' && (
              <div className="flex shrink-0 flex-col items-end gap-0.5 pr-1">
                <div className="flex items-center gap-1.5 text-[9px] text-[var(--fg-dim)]">
                  <span>Countdown</span>
                  <span>· scroll</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="flex items-center gap-0.5">
                    {([['h', hh, 23], ['m', mm, 59], ['s', ss, 59]] as const).map(([k, val, max], idx) => (
                      <div key={k} className="flex items-center gap-0.5">
                        {idx > 0 && <span className="text-[16px] font-semibold text-white/45">:</span>}
                        <span
                          onWheel={(e) => onDigitWheel(e, k, max)}
                          className="h-[26px] w-[32px] cursor-ns-resize rounded-[5px] bg-white/10 text-center text-[17px] leading-[26px] font-semibold tabular-nums transition hover:bg-white/20"
                        >
                          {pad(val)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => {
                      setTimer((prev) => {
                        if (prev.running && !prev.paused) return { ...prev, paused: true };
                        if (prev.paused) return { ...prev, paused: false };
                        const total = prev.h * 3600 + prev.m * 60 + prev.s;
                        if (total <= 0) return prev;
                        return { ...prev, remaining: total, running: true, paused: false };
                      });
                    }}
                    className="flex h-6 w-6 items-center justify-center rounded-md hover:bg-white/10"
                    title={timer.running && !timer.paused ? 'Pause' : 'Start'}
                  >
                    {timer.running && !timer.paused ? <Pause className="h-3.5 w-3.5 fill-current" /> : <Play className="h-3.5 w-3.5 fill-current" />}
                  </button>
                  <button
                    onClick={() => setTimer({ h: 0, m: 0, s: 0, remaining: 0, running: false, paused: false })}
                    className="flex h-6 w-6 items-center justify-center rounded-md hover:bg-white/10"
                    title="Reset"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
