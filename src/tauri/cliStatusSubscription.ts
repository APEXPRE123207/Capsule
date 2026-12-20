

import { desktop } from './runtime';
import type { ClaudeCodeStatusSnapshot } from './types/claudeCode';
type Delta = ClaudeCodeStatusSnapshot & { kind: 'cli-delta'; baseRevision: number; revision: number; sessionIds: string[]; eventIds: string[] };

export default function subscribeCliStatus(channel: string, getChannel: string, callback: (snapshot: ClaudeCodeStatusSnapshot) => void): () => void {
  let current: ClaudeCodeStatusSnapshot | null = null;
  let loading = false;
  let closed = false;
  let latest: Delta | null = null;
  const accept = (data: Delta): void => {
    if (closed || (current?.revision !== undefined && data.revision <= current.revision)) return;
    if (!current || current.revision !== data.baseRevision) {
      latest = data;
      if (loading) return;
      loading = true;
      const reload = async (): Promise<void> => {
        try {
          const snapshot = await desktop.invoke<ClaudeCodeStatusSnapshot>(getChannel);
          if (closed) return;
          current = snapshot; callback(snapshot);
        } finally {
          loading = false;
          const waiting = latest; latest = null;
          if (waiting && current && waiting.revision > (current.revision ?? 0)) accept(waiting);
        }
      };
      // eslint-disable-next-line promise/prefer-await-to-then
      reload().catch(console.error);
      return;
    }
    const sessions = new Map(current.sessions.map((session) => [session.id, session]));
    data.sessions.forEach((session) => sessions.set(session.id, session));
    const events = new Map(current.events.map((event) => [event.id, event]));
    data.sessions.forEach((session) => session.events.forEach((event) => events.set(event.id, event)));
    data.events.forEach((event) => events.set(event.id, event));
    current = {
      ...data, sessions: data.sessionIds.flatMap((id) => sessions.has(id) ? [sessions.get(id)!] : []),
      events: data.eventIds.flatMap((id) => events.has(id) ? [events.get(id)!] : [])
    };
    callback(current);
  };
  const handler = (data: Delta): void => {
    if (data?.kind === 'cli-delta') accept(data);
    else { current = data; callback(data); }
  };
  desktop.on(channel, handler);
  return () => { closed = true; current = null; latest = null; desktop.off(channel, handler); };
}
