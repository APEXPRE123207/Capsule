// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207) — MIT License
import { useEffect, useMemo, useState } from 'react';
import { AppWindow, FolderOpen, Pin, RefreshCw, Search } from 'lucide-react';
import { invoke } from '../lib/ipc';
import type { AppEntry, Settings } from '../types';

interface LauncherViewProps {
  settings: Settings;
  onUpdate: <K extends keyof Settings>(key: K, value: Settings[K]) => Promise<void>;
}

export function LauncherView({ settings, onUpdate }: LauncherViewProps) {
  const [apps, setApps] = useState<AppEntry[]>([]);
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);

  const scan = async () => {
    setBusy(true);
    try {
      const list = await invoke<AppEntry[]>('discover_apps');
      setApps(Array.isArray(list) ? list : []);
    } catch {
      setApps([]);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => { scan(); }, []);

  const pinned = settings.pinnedApps || [];
  const togglePin = (path: string) => {
    const next = pinned.includes(path) ? pinned.filter((p) => p !== path) : [...pinned, path];
    onUpdate('pinnedApps', next);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q ? apps.filter((a) => a.name.toLowerCase().includes(q)) : apps;
    return [...list].sort((a, b) => Number(pinned.includes(b.path)) - Number(pinned.includes(a.path)) || a.name.localeCompare(b.name));
  }, [apps, query, pinned]);

  return (
    <div className="flex h-full min-h-0 flex-col gap-2">
      <div className="flex shrink-0 items-center gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--fg-dim)]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Start Menu apps…"
            className="capsule-input w-full pl-8"
          />
        </div>
        <button
          onClick={scan}
          disabled={busy}
          className="flex shrink-0 items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs hover:bg-[var(--surface-hover)] disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} /> Rescan
        </button>
      </div>

      <div className="capsule-scroll grid flex-1 grid-cols-3 content-start gap-2 pr-1">
        {filtered.map((app) => {
          const isPinned = pinned.includes(app.path);
          return (
            <div
              key={app.path}
              className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 transition ${
                isPinned
                  ? 'border-[rgba(var(--accent-rgb),0.45)] bg-[rgba(var(--accent-rgb),0.09)]'
                  : 'border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)]'
              }`}
            >
              <button
                onClick={() => invoke('open_file', { path: app.path })}
                className="flex min-w-0 flex-1 items-center gap-2 text-left"
                title={app.path}
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[rgba(var(--accent-rgb),0.15)] text-[var(--accent)]">
                  <AppWindow className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-xs font-medium">{app.name}</div>
                  <div className="text-[10px] text-[var(--fg-dim)] uppercase">{app.ext || 'app'}</div>
                </div>
              </button>
              <button
                onClick={() => togglePin(app.path)}
                className={`rounded-md p-1 hover:bg-[var(--surface-hover)] ${isPinned ? 'text-[var(--accent)]' : 'text-[var(--fg-dim)]'}`}
                title={isPinned ? 'Unpin' : 'Pin'}
              >
                <Pin className="h-3 w-3" />
              </button>
              <button
                onClick={() => invoke('reveal_file', { path: app.path })}
                className="rounded-md p-1 text-[var(--fg-dim)] hover:bg-[var(--surface-hover)] hover:text-[var(--fg)]"
                title="Show in Explorer"
              >
                <FolderOpen className="h-3 w-3" />
              </button>
            </div>
          );
        })}
        {!busy && filtered.length === 0 && (
          <div className="col-span-3 py-12 text-center text-xs text-[var(--fg-dim)]">No apps found.</div>
        )}
      </div>
    </div>
  );
}
