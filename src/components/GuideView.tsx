// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207) — MIT License
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Radio, Sparkles } from 'lucide-react';
import { invoke } from '../lib/ipc';
import type { MediaSessionItem, Settings } from '../types';

interface GuideViewProps {
  settings: Settings;
  onUpdate: <K extends keyof Settings>(key: K, value: Settings[K]) => Promise<void>;
  onComplete: () => void;
}

const COMMON_PLAYERS = ['Spotify', 'Apple Music', 'Chrome', 'Edge', 'VLC'];

export function GuideView({ settings, onUpdate, onComplete }: GuideViewProps) {
  const [step, setStep] = useState(0);
  const [sessions, setSessions] = useState<MediaSessionItem[]>([]);
  const wl = settings.musicWhitelist || [];

  const togglePlayer = (name: string) => {
    const idx = wl.findIndex((w) => w.toLowerCase() === name.toLowerCase());
    const next = idx >= 0 ? wl.filter((_, i) => i !== idx) : [...wl, name];
    onUpdate('musicWhitelist', next);
  };

  const detect = async () => {
    const list = await invoke<MediaSessionItem[]>('media_sessions').catch(() => []);
    setSessions(Array.isArray(list) ? list : []);
  };

  const totalSteps = 5;
  const isLast = step === totalSteps - 1;

  return (
    <div className="flex h-full w-full flex-col justify-between px-9 pt-7 pb-5">
      <div className="relative flex flex-1 items-center justify-center overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="flex w-full max-w-[580px] flex-col items-center gap-4 text-center"
          >
            {step === 0 && (
              <>
                <img src="assets/capsule_logo.png" alt="Capsule" className="h-20 w-20 rounded-full shadow-lg" />
                <h1 className="text-3xl font-bold tracking-tight">Welcome to Capsule</h1>
                <p className="max-w-md text-sm text-[var(--fg-muted)]">
                  A lightweight Dynamic Island for Windows. Fast, quiet,
                  and always under your control.
                </p>
              </>
            )}

            {step === 1 && (
              <>
                <h2 className="text-xl font-bold">Music Player Whitelist</h2>
                <p className="text-xs text-[var(--fg-muted)]">
                  Leave empty to track all players, or select the apps you want monitored.
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {COMMON_PLAYERS.map((p) => {
                    const active = wl.some((w) => w.toLowerCase() === p.toLowerCase());
                    return (
                      <button
                        key={p}
                        onClick={() => togglePlayer(p)}
                        className={`flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                          active
                            ? 'border-transparent bg-[var(--accent)] text-slate-950'
                            : 'border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)]'
                        }`}
                      >
                        {active && <Check className="h-3.5 w-3.5" />}
                        {p}
                      </button>
                    );
                  })}
                </div>
                <button
                  onClick={detect}
                  className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs hover:bg-[var(--surface-hover)]"
                >
                  <Radio className="h-3.5 w-3.5 text-[var(--accent)]" /> Detect Active Players
                </button>
                {sessions.length > 0 && (
                  <div className="capsule-scroll flex max-h-28 w-full flex-col gap-1.5">
                    {sessions.map((s) => {
                      const short = (s.appId || 'Unknown').split('!')[0];
                      const on = wl.some((w) => w.toLowerCase() === short.toLowerCase());
                      return (
                        <div key={s.appId} className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-left">
                          <div className="min-w-0">
                            <div className="truncate text-xs font-semibold">{short}</div>
                            <div className="truncate text-[10px] text-[var(--fg-dim)]">{s.title || (s.isPlaying ? 'Playing' : 'Idle')}</div>
                          </div>
                          <button
                            onClick={() => togglePlayer(short)}
                            className={`rounded-md px-2.5 py-1 text-[11px] font-medium ${on ? 'bg-[var(--accent)] text-slate-950' : 'bg-[var(--surface-hover)]'}`}
                          >
                            {on ? 'Added' : 'Add'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {step === 2 && (
              <>
                <h2 className="text-xl font-bold">Choose Theme</h2>
                <div className="grid w-full grid-cols-3 gap-3">
                  {(['dark', 'light', 'system'] as const).map((th) => {
                    const active = settings.theme === th;
                    return (
                      <button
                        key={th}
                        onClick={() => onUpdate('theme', th)}
                        className={`rounded-2xl border p-4 text-left transition ${
                          active
                            ? 'border-[var(--accent)] bg-[rgba(var(--accent-rgb),0.14)]'
                            : 'border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)]'
                        }`}
                      >
                        <div className="text-sm font-semibold capitalize">{th}</div>
                        <div className="mt-1 text-[11px] text-[var(--fg-muted)]">
                          {th === 'system' ? 'Follow Windows' : `${th} glass surface`}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <h2 className="text-xl font-bold">Choose Island Shape</h2>
                <div className="grid w-full grid-cols-2 gap-3">
                  <button
                    onClick={() => onUpdate('shapeMode', 'pill')}
                    className={`rounded-2xl border p-4 text-left transition ${
                      settings.shapeMode === 'pill'
                        ? 'border-[var(--accent)] bg-[rgba(var(--accent-rgb),0.14)]'
                        : 'border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)]'
                    }`}
                  >
                    <div className="text-sm font-semibold">Floating Pill</div>
                    <div className="mt-1 text-xs text-[var(--fg-muted)]">
                      Rounded floating bubble. Click &amp; drag anywhere on screen.
                    </div>
                  </button>
                  <button
                    onClick={() => onUpdate('shapeMode', 'notch')}
                    className={`rounded-2xl border p-4 text-left transition ${
                      settings.shapeMode === 'notch'
                        ? 'border-[var(--accent)] bg-[rgba(var(--accent-rgb),0.14)]'
                        : 'border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)]'
                    }`}
                  >
                    <div className="text-sm font-semibold">Top Notch</div>
                    <div className="mt-1 text-xs text-[var(--fg-muted)]">
                      Pinned cleanly flush with the top center of your monitor.
                    </div>
                  </button>
                </div>
              </>
            )}

            {step === 4 && (
              <>
                <div className="flex items-center gap-2 text-xl font-bold">
                  <Sparkles className="h-5 w-5 text-[var(--accent)]" /> Music &amp; Behavior
                </div>
                <div className="flex w-full max-w-md flex-col gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left text-xs">
                  <label className="flex items-center justify-between">
                    <span>Synchronized Lyrics (LRCLIB)</span>
                    <input type="checkbox" checked={settings.lyricsEnabled} onChange={(e) => onUpdate('lyricsEnabled', e.target.checked)} className="accent-[var(--accent)]" />
                  </label>
                  <label className="flex items-center justify-between">
                    <span>Bass-Reactive Perimeter Lights</span>
                    <input type="checkbox" checked={settings.lightsEnabled} onChange={(e) => onUpdate('lightsEnabled', e.target.checked)} className="accent-[var(--accent)]" />
                  </label>
                  <label className="flex items-center justify-between">
                    <span>Click to expand (easier dragging)</span>
                    <input type="checkbox" checked={settings.clickToExpand} onChange={(e) => onUpdate('clickToExpand', e.target.checked)} className="accent-[var(--accent)]" />
                  </label>
                </div>
                <p className="text-[11px] text-[var(--fg-dim)]">
                  Replay this wizard anytime via Settings → Behavior → Reset Guide.
                </p>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-between pt-3">
        <div className="flex items-center gap-1.5">
          {Array.from({ length: totalSteps }, (_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all duration-200 ${
                i === step ? 'w-5 bg-[var(--accent)]' : 'w-1.5 bg-[var(--fg-dim)]'
              }`}
            />
          ))}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => (step === 0 ? onComplete() : setStep((s) => s - 1))}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-1.5 text-xs font-medium hover:bg-[var(--surface-hover)]"
          >
            {step === 0 ? 'Skip' : 'Back'}
          </button>
          <button
            onClick={() => (isLast ? onComplete() : setStep((s) => s + 1))}
            className="rounded-xl bg-[var(--accent)] px-5 py-1.5 text-xs font-semibold text-slate-950 transition hover:brightness-110"
          >
            {isLast ? 'Start Capsule' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
}
