// Copyright (c) 2026 Soumyadip Chakrabarti (APEXPRE123207) — MIT License
import { useRef, useState } from 'react';
import { invoke } from '../lib/ipc';

interface ScreenshotOverlayProps {
  shot: { dataUrl: string; width: number; height: number };
  onClose: () => void;
  onNotify: (title: string, body: string) => void;
  onOcrResult: (text: string) => void;
}

export function ScreenshotOverlay({ shot, onClose, onNotify, onOcrResult }: ScreenshotOverlayProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [start, setStart] = useState<{ x: number; y: number } | null>(null);
  const [sel, setSel] = useState<{ x: number; y: number; w: number; h: number } | null>(null);

  const crop = () => {
    const img = imgRef.current;
    if (!img || !sel || sel.w < 8 || sel.h < 8) return shot.dataUrl;
    const sx = shot.width / img.clientWidth;
    const sy = shot.height / img.clientHeight;
    const c = document.createElement('canvas');
    c.width = Math.round(sel.w * sx);
    c.height = Math.round(sel.h * sy);
    c.getContext('2d')?.drawImage(img, sel.x * sx, sel.y * sy, sel.w * sx, sel.h * sy, 0, 0, c.width, c.height);
    return c.toDataURL('image/png');
  };

  return (
    <div
      className="fixed inset-0 z-50 cursor-crosshair bg-black"
      onMouseDown={(e) => {
        if ((e.target as HTMLElement).closest('#shot-bar')) return;
        setStart({ x: e.clientX, y: e.clientY });
        setSel(null);
      }}
      onMouseMove={(e) => {
        if (!start) return;
        setSel({
          x: Math.min(start.x, e.clientX),
          y: Math.min(start.y, e.clientY),
          w: Math.abs(e.clientX - start.x),
          h: Math.abs(e.clientY - start.y),
        });
      }}
      onMouseUp={() => setStart(null)}
    >
      <img ref={imgRef} src={shot.dataUrl} alt="" draggable={false} className="h-full w-full object-fill" />
      {sel && (
        <div
          className="pointer-events-none fixed border-2 border-[var(--accent)] bg-sky-400/15"
          style={{ left: sel.x, top: sel.y, width: sel.w, height: sel.h }}
        />
      )}
      <div
        id="shot-bar"
        className="fixed bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-2xl border border-white/20 bg-slate-950/90 px-3.5 py-2 backdrop-blur-md"
      >
        <span className="text-[11px] text-white/60">Drag to select area (or keep full screen)</span>
        <button
          onClick={async () => {
            await invoke('copy_screenshot', { dataUrl: crop() });
            onNotify('Screenshot Copied', 'Saved to clipboard.');
          }}
          className="rounded-lg bg-[var(--accent)] px-3 py-1 text-xs font-semibold text-slate-950"
        >
          Copy
        </button>
        <button
          onClick={async () => {
            const ok = await invoke<boolean>('save_screenshot', { dataUrl: crop() });
            if (ok) onNotify('Screenshot Saved', 'Saved PNG image.');
            else onClose();
          }}
          className="rounded-lg border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-white"
        >
          Save PNG
        </button>
        <button
          onClick={async () => {
            const dataUrl = crop();
            onClose();
            try {
              const res = await invoke<{ text: string }>('ocr_data_url', { dataUrl, lang: null });
              onOcrResult(res?.text || '');
            } catch (err) {
              onNotify('OCR Error', String(err));
            }
          }}
          className="rounded-lg border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-white"
        >
          OCR Text
        </button>
        <button
          onClick={onClose}
          className="rounded-lg border border-red-400/40 bg-red-500/20 px-3 py-1 text-xs font-medium text-red-300"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
