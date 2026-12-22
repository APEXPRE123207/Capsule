



import type { SmtcTestStatus, SmtcMediaMeta } from '../types';


export const dominantColorCache = new Map<string, Promise<[number, number, number]>>();


export const runtime = {
  status: 'loading' as SmtcTestStatus,
  meta: null as SmtcMediaMeta | null,
  coverImage: null as string | null,
  dominantColor: [0, 0, 0] as [number, number, number],
  sourceAppId: '',
  initialized: false,
  unsubscribe: null as (() => void) | null,
  listeners: new Set<() => void>(),
};


export function notify(): void {
  runtime.listeners.forEach((fn) => fn());
}
