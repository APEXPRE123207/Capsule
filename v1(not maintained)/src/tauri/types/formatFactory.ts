




export interface ExtractVideoTrackOptions {
  filePath: string;
  trackType: string;
  outputFormat: string;
}


export interface ExtractVideoTrackResult {
  success: boolean;
  outputPath?: string;
  error?: string;
  fileSize?: number;
}


export interface PickVideoForExtractResult {
  filePath: string;
  fileSize: number | null;
}
