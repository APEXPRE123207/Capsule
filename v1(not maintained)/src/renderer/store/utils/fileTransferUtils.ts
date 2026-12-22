

import type { FileTransferItem } from '../types/fileTransfer';

export const FILE_TRANSFER_MAX_ITEMS = 50;

export function getFileNameFromPath(path: string): string {
  return path.replace(/[\\/]+$/, '').split(/[\\/]/).at(-1) || path;
}

export function parseFileTransferItems(data: unknown): FileTransferItem[] {
  if (!Array.isArray(data)) return [];
  return data
    .filter((item): item is FileTransferItem => typeof item === 'object' && item !== null
      && typeof (item as FileTransferItem).path === 'string' && (item as FileTransferItem).path !== ''
      && typeof (item as FileTransferItem).addedAt === 'number')
    .map((item) => ({ path: item.path, name: typeof item.name === 'string' && item.name ? item.name : getFileNameFromPath(item.path), addedAt: item.addedAt }))
    .slice(0, FILE_TRANSFER_MAX_ITEMS);
}

export function mergeFileTransferPaths(items: FileTransferItem[], paths: string[], now: number): FileTransferItem[] {
  const incoming = [...new Set(paths.filter(Boolean))];
  const added = incoming.map((path) => ({ path, name: getFileNameFromPath(path), addedAt: now }));
  const kept = items.filter((item) => !incoming.includes(item.path));
  return [...added, ...kept].slice(0, FILE_TRANSFER_MAX_ITEMS);
}
