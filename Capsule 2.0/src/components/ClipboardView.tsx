// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207) — MIT License
import { useMemo, useState } from 'react';
import { Bookmark, Copy, ExternalLink, Eye, EyeOff, Pin, Search, Trash2 } from 'lucide-react';
import { invoke } from '../lib/ipc';
import type { ClipboardItem, Settings } from '../types';

interface ClipboardViewProps {
  items: ClipboardItem[];
  setItems: React.Dispatch<React.SetStateAction<ClipboardItem[]>>;
  settings: Settings;
  onSaveFavorite: (title: string, url: string) => void;
  onAfterCopy?: () => void;
  onNotify: (title: string, body: string) => void;
}

export function ClipboardView({ items, setItems, settings, onSaveFavorite, onAfterCopy, onNotify }: ClipboardViewProps) {
  const [query, setQuery] = useState('');
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...items].sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.timestamp - a.timestamp);
    if (!q) return sorted;
    return sorted.filter((i) => i.text.toLowerCase().includes(q));
  }, [items, query]);

  const togglePin = async (id: number) => {
    const next = await invoke<ClipboardItem[]>('clipboard_toggle_pin', { id }).catch(() => null);
    if (next) setItems(next);
  };

  const removeItem = async (id: number) => {
    const next = await invoke<ClipboardItem[]>('clipboard_delete', { id }).catch(() => null);
    if (next) setItems(next);
  };

  const clearUnpinned = async () => {
    await invoke('clipboard_clear').catch(() => {});
    const next = await invoke<ClipboardItem[]>('clipboard_list').catch(() => []);
    setItems(Array.isArray(next) ? next : []);
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-2">
      <div className="flex shrink-0 items-center gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--fg-dim)]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search clipboard history…"
            className="capsule-input w-full pl-8"
          />
        </div>
        <button
          onClick={clearUnpinned}
          className="flex shrink-0 items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs hover:bg-red-500/20 hover:text-red-300"
          title="Clear unpinned entries"
        >
          <Trash2 className="h-3.5 w-3.5" /> Clear
        </button>
      </div>

      <div className="capsule-scroll flex flex-1 flex-col gap-1.5 pr-1">
        {filtered.map((item) => {
          const isMasked = settings.sensitiveMask && item.sensitive && !revealed[item.id];
          const isUrl = /^https?:\/\/\S+$/i.test(item.text.trim());
          const display = isMasked ? '•••••••••••••••••••• (sensitive)' : item.text;
          const timeStr = new Date(item.timestamp).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

          return (
            <div
              key={item.id}
              className={`group flex items-start justify-between gap-2 rounded-xl border px-3 py-2 transition ${
                item.pinned
                  ? 'border-[rgba(var(--accent-rgb),0.45)] bg-[rgba(var(--accent-rgb),0.08)]'
                  : 'border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)]'
              }`}
            >
              <button
                onClick={() => {
                  invoke('clipboard_write', { text: item.text })
                    .then(() => {
                      onNotify('Copied', 'Restored to clipboard.');
                      if (settings.clipboardExitOnCopy) onAfterCopy?.();
                    })
                    .catch(() => {});
                }}
                className="min-w-0 flex-1 text-left"
                title="Click to copy"
              >
                <div className="line-clamp-2 break-all text-xs leading-snug">{display}</div>
                <div className="mt-1 flex items-center gap-2 text-[10px] text-[var(--fg-dim)]">
                  <span>{timeStr}</span>
                  {item.pinned && <span className="text-[var(--accent)]">Pinned</span>}
                  {item.sensitive && <span className="text-amber-400">Sensitive</span>}
                </div>
              </button>
              <div className="flex shrink-0 items-center gap-1">
                {settings.sensitiveMask && item.sensitive && (
                  <button
                    onClick={() => setRevealed((r) => ({ ...r, [item.id]: !r[item.id] }))}
                    className="rounded-md p-1 hover:bg-[var(--surface-hover)]"
                    title={isMasked ? 'Reveal' : 'Mask'}
                  >
                    {isMasked ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  </button>
                )}
                {isUrl && (
                  <>
                    <button
                      onClick={() => invoke('open_url', { url: item.text.trim() })}
                      className="rounded-md p-1 hover:bg-[var(--surface-hover)]"
                      title="Open URL"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        const url = item.text.trim();
                        let title = url;
                        try { title = new URL(url).hostname; } catch { /* fallback */ }
                        onSaveFavorite(title, url);
                      }}
                      className="rounded-md p-1 hover:bg-[var(--surface-hover)]"
                      title="Save to Favorites"
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}
                <button
                  onClick={() => invoke('clipboard_write', { text: item.text }).then(() => onNotify('Copied', 'Copied to clipboard.'))}
                  className="rounded-md p-1 hover:bg-[var(--surface-hover)]"
                  title="Copy"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => togglePin(item.id)}
                  className={`rounded-md p-1 hover:bg-[var(--surface-hover)] ${item.pinned ? 'text-[var(--accent)]' : ''}`}
                  title={item.pinned ? 'Unpin' : 'Pin'}
                >
                  <Pin className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => removeItem(item.id)}
                  className="rounded-md p-1 hover:bg-red-500/20 hover:text-red-400"
                  title="Delete"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="flex flex-1 items-center justify-center text-xs text-[var(--fg-dim)]">
            {settings.clipboardEnabled ? 'No clipboard items match.' : 'Clipboard history is paused in Settings.'}
          </div>
        )}
      </div>
    </div>
  );
}
