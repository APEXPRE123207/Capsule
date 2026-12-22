// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207) — MIT License
import { useEffect, useState } from 'react';
import { Film, FolderOpen, Image, Maximize2, Monitor, Plus, RotateCcw, Trash2, X, ZoomIn, ZoomOut } from 'lucide-react';
import { invoke } from '../lib/ipc';
import type { AlbumItem, Settings } from '../types';

const IMAGE_EXTS = ['png', 'jpg', 'jpeg', 'webp', 'bmp', 'gif', 'jfif', 'tif', 'tiff', 'svg', 'ico'];
const VIDEO_EXTS = ['mp4', 'webm', 'mov', 'mkv', 'avi'];

interface AlbumViewProps {
  settings: Settings;
  onUpdate: <K extends keyof Settings>(key: K, value: Settings[K]) => Promise<void>;
  onNotify: (title: string, body: string) => void;
}

export function AlbumView({ settings, onUpdate, onNotify }: AlbumViewProps) {
  const [filter, setFilter] = useState<'all' | 'image' | 'video'>(settings.albumFilter || 'all');
  const [thumbs, setThumbs] = useState<Record<number, string>>({});
  const [viewerItem, setViewerItem] = useState<AlbumItem | null>(null);
  const [viewerUrl, setViewerUrl] = useState('');
  const [zoom, setZoom] = useState(1);

  const items = settings.albumItems || [];
  const visible = items.filter((i) => (filter === 'all' ? true : i.type === filter));

  useEffect(() => {
    let alive = true;
    for (const item of items) {
      if (thumbs[item.id]) continue;
      if (item.type === 'image') {
        invoke<string>('album_thumbnail', { path: item.path })
          .then((url) => { if (alive) setThumbs((prev) => ({ ...prev, [item.id]: url })); })
          .catch(() => {});
      }
    }
    return () => { alive = false; };
  }, [items]);

  const openViewer = async (item: AlbumItem) => {
    setViewerItem(item);
    setZoom(1);
    setViewerUrl('');
    try {
      const url = await invoke<string>('asset_url', { path: item.path });
      setViewerUrl(url);
    } catch (err) {
      onNotify('Preview Failed', String(err));
    }
  };

  const addMedia = async () => {
    const picked = await invoke<string[]>('pick_files', {
      multi: true,
      filterName: 'Media',
      extensions: [...IMAGE_EXTS, ...VIDEO_EXTS],
    }).catch(() => []);
    if (!picked?.length) return;
    const now = Date.now();
    const added: AlbumItem[] = [];
    for (let i = 0; i < picked.length; i++) {
      const path = picked[i];
      if (items.some((x) => x.path.toLowerCase() === path.toLowerCase())) continue;
      const name = path.split(/[/\\]/).pop() || path;
      const ext = (name.includes('.') ? name.split('.').pop() || '' : '').toLowerCase();
      const type: 'image' | 'video' = VIDEO_EXTS.includes(ext) ? 'video' : 'image';
      added.push({ id: now + i, path, name, ext, type });
    }
    if (!added.length) {
      onNotify('Album', 'Selected media is already in your album.');
      return;
    }
    await onUpdate('albumItems', [...added, ...items]);
    onNotify('Album Updated', `Added ${added.length} item${added.length > 1 ? 's' : ''}.`);
  };

  const removeItem = (id: number) => {
    const next = items.filter((i) => i.id !== id);
    onUpdate('albumItems', next);
    if (viewerItem?.id === id) setViewerItem(null);
  };

  const setIslandBg = async (item: AlbumItem) => {
    await onUpdate('bgMedia', { type: item.type, source: item.path });
    onNotify('Island Background', `Set to ${item.name}`);
  };

  const setDesktopWallpaper = async (item: AlbumItem) => {
    try {
      await invoke('set_wallpaper', { path: item.path });
      onNotify('Desktop Wallpaper', `Applied ${item.name}`);
    } catch (err) {
      onNotify('Wallpaper Error', String(err));
    }
  };

  return (
    <div className="relative flex h-full min-h-0 flex-col gap-2">
      <div className="flex shrink-0 items-center justify-between gap-2">
        <div className="flex gap-1.5">
          {(['all', 'image', 'video'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-lg border px-2.5 py-1 text-xs capitalize ${
                filter === f ? 'border-transparent bg-[var(--accent)] text-slate-950 font-semibold' : 'border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <button
          onClick={addMedia}
          className="flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-slate-950"
        >
          <Plus className="h-3.5 w-3.5" /> Add Media
        </button>
      </div>

      <div className="capsule-scroll grid flex-1 grid-cols-4 content-start gap-2.5 pr-1">
        {visible.map((item) => (
          <div key={item.id} className="group flex flex-col overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
            <button onClick={() => openViewer(item)} className="relative flex h-24 w-full items-center justify-center overflow-hidden bg-black/30">
              {item.type === 'image' && thumbs[item.id] ? (
                <img src={thumbs[item.id]} alt={item.name} className="h-full w-full object-cover transition group-hover:scale-105" />
              ) : item.type === 'video' ? (
                <Film className="h-7 w-7 text-[var(--accent)]" />
              ) : (
                <Image className="h-7 w-7 text-[var(--fg-dim)]" />
              )}
              <span className="absolute right-1.5 bottom-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[9px] text-white uppercase">
                {item.ext || item.type}
              </span>
            </button>
            <div className="flex items-center justify-between gap-1 px-2 py-1.5">
              <span className="truncate text-[11px]">{item.name}</span>
              <div className="flex shrink-0 items-center gap-0.5">
                <button onClick={() => setIslandBg(item)} className="rounded p-1 hover:bg-[var(--surface-hover)]" title="Set as Island Background">
                  <Maximize2 className="h-3 w-3" />
                </button>
                {item.type === 'image' && (
                  <button onClick={() => setDesktopWallpaper(item)} className="rounded p-1 hover:bg-[var(--surface-hover)]" title="Set Desktop Wallpaper">
                    <Monitor className="h-3 w-3" />
                  </button>
                )}
                <button onClick={() => invoke('reveal_file', { path: item.path })} className="rounded p-1 hover:bg-[var(--surface-hover)]" title="Show in Explorer">
                  <FolderOpen className="h-3 w-3" />
                </button>
                <button onClick={() => removeItem(item.id)} className="rounded p-1 hover:bg-red-500/20 hover:text-red-400" title="Remove">
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>
        ))}
        {visible.length === 0 && (
          <div className="col-span-4 flex flex-col items-center justify-center gap-2 py-14 text-xs text-[var(--fg-dim)]">
            <Image className="h-7 w-7 opacity-40" />
            <span>No media yet. Click “Add Media” to add photos or videos.</span>
          </div>
        )}
      </div>

      {viewerItem && (
        <div className="absolute inset-0 z-20 flex flex-col rounded-2xl border border-[var(--border)] bg-black/92 p-3 backdrop-blur-lg">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="truncate text-xs font-semibold text-white">{viewerItem.name}</span>
            <div className="flex items-center gap-1.5">
              {viewerItem.type === 'image' && (
                <>
                  <button onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))} className="rounded-lg bg-white/10 p-1.5 text-white hover:bg-white/20"><ZoomOut className="h-3.5 w-3.5" /></button>
                  <button onClick={() => setZoom(1)} className="rounded-lg bg-white/10 p-1.5 text-white hover:bg-white/20"><RotateCcw className="h-3.5 w-3.5" /></button>
                  <button onClick={() => setZoom((z) => Math.min(3, z + 0.25))} className="rounded-lg bg-white/10 p-1.5 text-white hover:bg-white/20"><ZoomIn className="h-3.5 w-3.5" /></button>
                </>
              )}
              <button onClick={() => setIslandBg(viewerItem)} className="rounded-lg bg-[var(--accent)] px-2.5 py-1 text-[11px] font-semibold text-slate-950">Set Island BG</button>
              {viewerItem.type === 'image' && (
                <button onClick={() => setDesktopWallpaper(viewerItem)} className="rounded-lg bg-white/15 px-2.5 py-1 text-[11px] text-white hover:bg-white/25">Wallpaper</button>
              )}
              <button onClick={() => setViewerItem(null)} className="rounded-lg bg-white/10 p-1.5 text-white hover:bg-red-500/40"><X className="h-3.5 w-3.5" /></button>
            </div>
          </div>
          <div className="flex flex-1 items-center justify-center overflow-auto">
            {viewerUrl && viewerItem.type === 'video' ? (
              <video src={viewerUrl} controls autoPlay className="max-h-full max-w-full rounded-xl" />
            ) : viewerUrl ? (
              <img src={viewerUrl} alt={viewerItem.name} style={{ transform: `scale(${zoom})` }} className="max-h-full max-w-full rounded-xl transition-transform duration-150" />
            ) : (
              <div className="text-xs text-white/60">Loading preview…</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
