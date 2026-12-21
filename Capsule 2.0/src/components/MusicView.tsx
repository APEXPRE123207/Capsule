// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207) — MIT License
import { useEffect, useRef } from 'react';
import { ExternalLink, Music2, Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { fmtTime, invoke } from '../lib/ipc';
import type { LyricLine, MediaInfo, Settings } from '../types';
import { MiniEq } from './Visualizer';

interface MusicViewProps {
  media: MediaInfo;
  settings: Settings;
  lyricsLines: LyricLine[];
  activeLyricIdx: number;
  lyricsLoading: boolean;
  lyricsPlain: string;
  compact: boolean;
  onAction: (action: string, ms?: number) => void;
}

export function MusicView({
  media,
  settings,
  lyricsLines,
  activeLyricIdx,
  lyricsLoading,
  lyricsPlain,
  compact,
  onAction,
}: MusicViewProps) {
  const activeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!compact && activeRef.current) {
      activeRef.current.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }, [activeLyricIdx, compact]);

  if (!media.active) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-center">
        <Music2 className="h-6 w-6 text-[var(--fg-dim)]" />
        <div className="text-sm font-medium text-[var(--fg-muted)]">No active media playing</div>
        <div className="text-[11px] text-[var(--fg-dim)]">Start Spotify, YouTube Music, or any Windows media player.</div>
      </div>
    );
  }

  const dur = Math.max(1, media.durationMs || 1);
  const pos = Math.min(dur, media.positionMs || 0);
  const pct = (pos / dur) * 100;
  const spin = settings.lightsSpinRing !== false && media.isPlaying ? 'animate-capsule-spin' : '';
  const openSpotify = () => {
    const q = `${media.title || ''} ${media.artist || ''}`.trim();
    invoke('open_url', { url: `https://open.spotify.com/search/${encodeURIComponent(q)}` });
  };

  if (compact) {
    return (
      <div className="flex h-full w-full min-w-0 items-center gap-3">
        <img
          src={media.cover || 'assets/capsule_logo.png'}
          alt=""
          className={`h-12 w-12 shrink-0 object-cover shadow-md ${spin ? `rounded-full ${spin}` : 'rounded-xl'}`}
        />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-sm font-semibold">{media.title}</span>
            {settings.lightsMiniEq !== false && media.isPlaying && <MiniEq active />}
          </div>
          <span className="truncate text-[11px] text-[var(--fg-muted)]">
            {media.artist || 'Unknown artist'}{media.album ? ` · ${media.album}` : ''}
          </span>
          <div className="mt-1 flex items-center gap-2">
            <span className="text-[10px] text-[var(--fg-dim)] tabular-nums">{fmtTime(pos)}</span>
            <input
              type="range"
              aria-label="Seek track"
              min={0}
              max={dur}
              value={pos}
              onChange={(e) => onAction('seek', Number(e.target.value))}
              className="capsule-range flex-1"
              style={{
                background: `linear-gradient(to right, var(--fg) ${pct.toFixed(1)}%, rgba(255,255,255,0.16) ${pct.toFixed(1)}%)`,
              }}
            />
            <span className="text-[10px] text-[var(--fg-dim)] tabular-nums">{fmtTime(media.durationMs || 0)}</span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button onClick={() => onAction('prev')} className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-[var(--surface-hover)]" title="Previous" aria-label="Previous track">
            <SkipBack className="h-4 w-4 fill-current" />
          </button>
          <button onClick={() => onAction('toggle')} className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-[var(--fg)] hover:bg-white/25" title="Play / Pause" aria-label={media.isPlaying ? 'Pause' : 'Play'}>
            {media.isPlaying ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current" />}
          </button>
          <button onClick={() => onAction('next')} className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-[var(--surface-hover)]" title="Next" aria-label="Next track">
            <SkipForward className="h-4 w-4 fill-current" />
          </button>
          <button onClick={openSpotify} className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-[var(--surface-hover)]" title="Open in Spotify" aria-label="Open in Spotify">
            <ExternalLink className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 w-full gap-3">
      <div className="flex w-[275px] shrink-0 flex-col justify-between rounded-2xl border border-white/[0.06] bg-white/[0.04] p-4">
        <div className="flex flex-col items-center gap-2.5 text-center">
          <img
            src={media.cover || 'assets/capsule_logo.png'}
            alt=""
            className={`h-24 w-24 rounded-full object-cover shadow-lg ring-2 ring-white/10 ${spin}`}
          />
          <div className="w-full truncate text-[15px] font-bold">{media.title}</div>
          <div className="w-full truncate text-xs text-[var(--fg-muted)]">{media.artist || 'Unknown artist'}</div>
          {media.album && <div className="w-full truncate text-[11px] text-[var(--fg-dim)]">{media.album}</div>}
        </div>

        <div className="flex flex-col gap-2">
          <input
            type="range"
            aria-label="Seek track"
            min={0}
            max={dur}
            value={pos}
            onChange={(e) => onAction('seek', Number(e.target.value))}
            className="capsule-range w-full"
            style={{
              background: `linear-gradient(to right, var(--fg) ${pct.toFixed(1)}%, rgba(255,255,255,0.16) ${pct.toFixed(1)}%)`,
            }}
          />
          <div className="flex justify-between text-[10px] text-[var(--fg-dim)] tabular-nums">
            <span>{fmtTime(pos)}</span>
            <span>{fmtTime(media.durationMs || 0)}</span>
          </div>
          <div className="flex items-center justify-center gap-2.5 pt-1">
            <button onClick={() => onAction('prev')} aria-label="Previous track" className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[var(--surface-hover)]">
              <SkipBack className="h-4 w-4 fill-current" />
            </button>
            <button onClick={() => onAction('toggle')} aria-label={media.isPlaying ? 'Pause' : 'Play'} className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--fg)] text-slate-950 transition hover:brightness-95">
              {media.isPlaying ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current" />}
            </button>
            <button onClick={() => onAction('next')} aria-label="Next track" className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[var(--surface-hover)]">
              <SkipForward className="h-4 w-4 fill-current" />
            </button>
          </div>
          <div className="flex items-center justify-between pt-1">
            <span className="rounded-full bg-white/[0.08] px-2 py-0.5 text-[10px] font-medium text-[var(--fg-muted)]">
              {(media.appId || 'SMTC').split('!')[0].slice(0, 18)}
            </span>
            <button onClick={openSpotify} className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-[11px] hover:bg-white/[0.09]">
              <ExternalLink className="h-3 w-3" /> Spotify
            </button>
          </div>
        </div>
      </div>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col rounded-2xl border border-white/[0.06] bg-white/[0.04] p-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-semibold">Synced Lyrics</span>
          <span className="text-[10px] text-[var(--fg-dim)]">Offset: {settings.lyricsOffsetMs || 0} ms</span>
        </div>
        <div className="capsule-scroll flex flex-1 flex-col items-center gap-2.5 py-4 text-center" style={{ fontFamily: 'var(--lyrics-font)' }}>
          {lyricsLoading && <div className="py-10 text-xs text-[var(--fg-muted)]">Loading lyrics…</div>}
          {!lyricsLoading && lyricsLines.length > 0 && lyricsLines.map((line, i) => {
            const active = i === activeLyricIdx;
            return (
              <div
                key={`${line.timeMs}-${i}`}
                ref={active ? activeRef : null}
                onClick={() => onAction('seek', line.timeMs)}
                className={`max-w-[95%] cursor-pointer transition-all duration-200 ${
                  active ? 'scale-[1.03] text-[15px] font-bold text-[var(--fg)]' : 'text-[13px] text-[var(--fg-dim)] hover:text-[var(--fg-muted)]'
                }`}
              >
                {line.text}
              </div>
            );
          })}
          {!lyricsLoading && lyricsLines.length === 0 && lyricsPlain && (
            <div className="whitespace-pre-line text-xs leading-relaxed text-[var(--fg-muted)]">{lyricsPlain}</div>
          )}
          {!lyricsLoading && lyricsLines.length === 0 && !lyricsPlain && (
            <div className="py-10 text-xs text-[var(--fg-muted)]">No synced lyrics found for this track.</div>
          )}
        </div>
      </div>
    </div>
  );
}
