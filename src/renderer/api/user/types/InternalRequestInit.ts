




export interface InternalRequestInit {

  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';

  auth?: string | null;

  body?: Record<string, unknown> | null;

  timeoutMs?: number;
}
