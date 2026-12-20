




export interface UpdaterCheckResult {
  available: boolean;
  version?: string;
  releaseNotes?: string;
  currentVersion?: string;
  error?: string;
}


export interface UpdaterProgress {
  percent: number;
  transferred: number;
  total: number;
  bytesPerSecond: number;
}


export interface UpdaterDownloadedData {
  version: string;
}


export interface UpdaterAvailableData {
  version: string;
  releaseNotes: string;
}


export interface UpdaterNotAvailableData {
  version: string;
}


export interface UpdaterStartupAutoCheckRequestData {
  requestedAt: number;
}
