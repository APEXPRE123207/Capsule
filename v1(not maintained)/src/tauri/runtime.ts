

/**
 * @file runtime.ts
       
 */
import type { Point } from './types/common';

interface TauriRuntime {
  core: { invoke<T>(command: string, args?: Record<string, unknown>): Promise<T> };
  event: { listen<T>(event: string, handler: (event: { payload: T }) => void): Promise<() => void> };
}
type Listener = (...args: unknown[]) => void;
interface NativeDragPosition { position: Point }
interface NativeDrop extends NativeDragPosition { paths: string[] }
const tauri = (window as unknown as { __TAURI__: TauriRuntime }).__TAURI__;
const listeners = new Map<string, Set<Listener>>();
const nativeFiles = new WeakMap<File, string>();
const dragEnterListeners = new Set<(paths: string[]) => void>();
const dragPositionListeners = new Set<(position: Point | null) => void>();
let dragPosition: Point | null = null;
let queue: Promise<void> = Promise.resolve();

function filesForPaths(paths: string[]): File[] {
  return paths.map((path) => {
    const file = new File([], path.replaceAll('\\', '/').split('/').at(-1) || path);
    nativeFiles.set(file, path);
    try {
      Object.defineProperty(file, 'path', { value: path, enumerable: false, configurable: true });
    } catch { /* noop */ }
    return file;
  });
}
const ready = tauri.event.listen<{ channel: string; args: unknown[] }>('capsule-ipc', ({ payload }) => {
  [...(listeners.get(payload.channel) ?? [])].forEach((listener) => {
    try { listener(...payload.args); } catch (error) { console.error('[Desktop] event listener:', error); }
  });
});

function toClientPosition(position: Point): Point {
  const ratio = window.devicePixelRatio || 1;
  return { x: position.x / ratio, y: position.y / ratio };
}

function updateDragPosition(position: Point | null): void {
  dragPosition = position && toClientPosition(position);
  dragPositionListeners.forEach((listener) => listener(dragPosition));
}

const dragEnterReady = tauri.event.listen<NativeDrop>('tauri://drag-enter', ({ payload }) => {
  updateDragPosition(payload.paths.length ? payload.position : null);
  dragEnterListeners.forEach((listener) => listener(payload.paths));
});
const dragOverReady = tauri.event.listen<NativeDragPosition>('tauri://drag-over', ({ payload }) => {
  if (dragPosition) updateDragPosition(payload.position);
});
const dragLeaveReady = tauri.event.listen('tauri://drag-leave', () => updateDragPosition(null));

// Windows delivers file paths through the native WebView event instead of exposing File.path.
const dropReady = tauri.event.listen<NativeDrop>('tauri://drag-drop', ({ payload }) => {
  updateDragPosition(null);
  const transfer = new DataTransfer();
  filesForPaths(payload.paths).forEach((file) => transfer.items.add(file));
  const { x, y } = toClientPosition(payload.position);
  const target = document.elementFromPoint(x, y);
  target?.dispatchEvent(new DragEvent('drop', { dataTransfer: transfer, bubbles: true, cancelable: true }));
});

export function onNativeDragEnter(callback: (paths: string[]) => void): () => void {
  dragEnterListeners.add(callback);
  return () => { dragEnterListeners.delete(callback); };
}

export function onNativeDragPosition(callback: (position: Point | null) => void): () => void {
  dragPositionListeners.add(callback);
  callback(dragPosition);
  return () => { dragPositionListeners.delete(callback); };
}

export function getNativeFilePath(file: File): string { return nativeFiles.get(file) || ''; }

export async function selectNativeFiles(): Promise<File[]> {
  await ready;
  return filesForPaths(await tauri.core.invoke<string[]>('desktop_ipc', { channel: 'app:pick-files', args: [] }));
}

async function invoke<T>(channel: string, ...args: unknown[]): Promise<T> {
  if (!channel.startsWith('window:')) {
    await ready;
    return tauri.core.invoke<T>('desktop_ipc', { channel, args });
  }
  const previous = queue;
  let release = (): void => { };
  queue = new Promise<void>((resolve) => { release = resolve; });
  await previous;
  try {
    await ready;
    const result = await tauri.core.invoke<T>('desktop_ipc', { channel, args });
    return result;
  } finally { release(); }
}

async function send(channel: string, ...args: unknown[]): Promise<void> {
  try { await invoke(channel, ...args); } catch (error) { console.error(`[Desktop] ${channel}:`, error); }
}
export const desktop = {
  invoke,

  send(channel: string, ...args: unknown[]): void {
    // eslint-disable-next-line promise/prefer-await-to-then
    send(channel, ...args).catch(console.error);
  },

  on<Args extends unknown[]>(channel: string, callback: (...args: Args) => void): () => void {
    const listener = callback as Listener;
    const group = listeners.get(channel) ?? new Set<Listener>();
    group.add(listener); listeners.set(channel, group);
    return () => desktop.off(channel, callback);
  },

  off<Args extends unknown[]>(channel: string, callback: (...args: Args) => void): void {
    const group = listeners.get(channel);
    group?.delete(callback as Listener);
    if (group?.size === 0) listeners.delete(channel);
  },
};

export async function readyForDesktop(): Promise<void> {
  await Promise.all([ready, dragEnterReady, dragOverReady, dragLeaveReady, dropReady]);
}

export async function invokeBytes(channel: string, ...args: unknown[]): Promise<Uint8Array | null> {
  const value = await desktop.invoke<unknown>(channel, ...args);
  if (value === null) return null;
  if (Array.isArray(value) && value.every((byte: unknown) => typeof byte === 'number' && Number.isInteger(byte) && byte >= 0 && byte <= 255)) {
    return Uint8Array.from(value as number[]);
  }
  if (typeof value === 'string' && /^data:image\/[^;,]+;base64,/.test(value)) {
    return Uint8Array.from(atob(value.slice(value.indexOf(',') + 1)), (character) => character.charCodeAt(0));
  }
  if (typeof value === 'string') {
    const url = new URL(value);
    if (url.protocol !== 'http:' || url.hostname !== '127.0.0.1') throw new TypeError('Invalid native binary resource');
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Native binary resource failed: ${response.status}`);
    return new Uint8Array(await response.arrayBuffer());
  }
  throw new TypeError('Invalid native binary response');
}
