




export interface NetFetchOptions {
  method?: string;
  headers?: Record<string, string>;
  body?: string;
  timeoutMs?: number;
}


export interface NetFetchResult {
  ok: boolean;
  status: number;
  body: string;
}
