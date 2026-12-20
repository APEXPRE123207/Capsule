




export interface DownloadTask {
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
  status: 'downloading' | 'paused' | 'completed' | 'failed' | 'canceled';
  errorMessage?: string;
  createdAt: number;
  updatedAt: number;
}


export interface DownloadStartPayload {
  url: string;
  savePath?: string;
  threads?: number;
}


export interface DownloadStartResult {
  ok: boolean;
  task?: DownloadTask;
  message?: string;
}
