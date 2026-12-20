




export interface SearchLocalFilesOptions {
  limit?: number;
  maxDepth?: number;
  includeDirectories?: boolean;
  includeFiles?: boolean;
  includeHidden?: boolean;
  caseSensitive?: boolean;
  matchMode?: 'contains' | 'startsWith' | 'endsWith' | 'exact';
  matchScope?: 'name' | 'path';
  extensions?: string[];
  excludeDirs?: string[];
}


export interface SearchLocalFileResult {
  name: string;
  path: string;
  isDirectory: boolean;
}


export interface ComputeFileHashResult {
  hash: string;
  algorithm: string;
  fileName: string;
  fileSize: number;
}


export interface SaveTextFilePayload {
  defaultPath: string;
  content: string;
  filters?: Array<{ name: string; extensions: string[] }>;
}


export interface SaveTextFileResult {
  ok: boolean;
  canceled: boolean;
  filePath: string | null;
}


export interface SaveImageAsResult {
  ok: boolean;
  canceled: boolean;
  filePath: string | null;
}


export interface ResolveShortcutResult {
  target: string;
  name: string;
}
