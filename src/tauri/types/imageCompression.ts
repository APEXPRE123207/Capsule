




export interface ImageCompressionTask {
  id: string;
  fileName: string;
  inputPath: string;
  outputPath: string;
  quality: number;
  status: 'completed' | 'failed';
  success: boolean;
  originalBytes: number;
  compressedBytes: number;
  ratio: number;
  error?: string;
  createdAt: number;
  updatedAt: number;
}


export interface ImageCompressionStartPayload {
  inputPaths: string[];
  outputDir?: string;
  quality?: number;
}


export interface ImageCompressionStartResult {
  ok: boolean;
  results?: ImageCompressionTask[];
  message?: string;
}
