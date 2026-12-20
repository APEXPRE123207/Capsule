



export type DownloadTaskStatus = 'downloading' | 'paused' | 'completed' | 'failed' | 'canceled';

export const DOWNLOAD_PAGES = ['create', 'history'] as const;
export type DownloadPageKey = (typeof DOWNLOAD_PAGES)[number];

export interface DownloadTaskSnapshot {
  id: string;
  url: string;
  savePath: string;
  fileName: string;
  totalBytes: number;
  downloadedBytes: number;
  progress: number;
  speedBytesPerSecond: number;
  estimatedFinishAt: number | null;
  threads: number;
  status: DownloadTaskStatus;
  errorMessage?: string;
  createdAt: number;
  updatedAt: number;
}
