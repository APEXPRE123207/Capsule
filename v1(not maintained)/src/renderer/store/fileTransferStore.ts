

import { create } from 'zustand';
import { mergeFileTransferPaths, parseFileTransferItems } from './utils/fileTransferUtils';
import type { FileTransferItem } from './types/fileTransfer';

export const FILE_TRANSFER_STORE_KEY = 'file-transfer-items';

interface FileTransferState {
  items: FileTransferItem[];
}

type FileTransferUpdate = (items: FileTransferItem[]) => FileTransferItem[];

const MAX_SWAP_ATTEMPTS = 5;

export const useFileTransferStore = create<FileTransferState>(() => ({ items: [] }));

let persisted: FileTransferItem[] = [];

let queue: Promise<void> = Promise.resolve();

let pending = 0;

async function sync(update: FileTransferUpdate | undefined, attempt = 1): Promise<void> {
  const raw = await window.api.storeRead(FILE_TRANSFER_STORE_KEY, true);
  const saved = parseFileTransferItems(raw);
  if (!update) {
    persisted = saved;
    return;
  }
  const next = update(saved);
  const result = await window.api.storeCompareAndSwap(FILE_TRANSFER_STORE_KEY, raw, next);
  if (result === 'conflict' && attempt < MAX_SWAP_ATTEMPTS) {
    await sync(update, attempt + 1);
    return;
  }
  if (result !== 'updated') throw new Error(`File transfer save ${result}`);
  persisted = next;
}

async function drain(previous: Promise<void>, update?: FileTransferUpdate): Promise<void> {
  await previous;
  try {
    await sync(update);
  } catch (error) {
    console.error('[fileTransfer] sync failed:', error);
  } finally {
    pending -= 1;
    if (pending === 0) useFileTransferStore.setState({ items: persisted });
  }
}

function enqueue(update?: FileTransferUpdate): void {
  pending += 1;
  queue = drain(queue, update);
}

function commit(update: FileTransferUpdate): void {
  useFileTransferStore.setState(({ items }) => ({ items: update(items) }));
  enqueue(update);
}

export function loadFileTransferItems(): Promise<void> {
  enqueue();
  return queue;
}

export function addFileTransferPaths(paths: string[]): void {
  if (paths.length === 0) return;
  commit((items) => mergeFileTransferPaths(items, paths, Date.now()));
}

export function removeFileTransferItem(path: string): void {
  commit((items) => items.filter((item) => item.path !== path));
}

export function clearFileTransferItems(): void {
  commit(() => []);
}
