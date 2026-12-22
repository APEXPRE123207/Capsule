

import { vi } from 'vitest';
import { aiChatStorage, toAiChatIndex } from '../../utils/aiChatStorage';
import type { AiChatSession } from '../../types';

export function installAiChatStorage() {
  const records = new Map<string, AiChatSession>();
  let initialized = false;
  const initialize = vi.spyOn(aiChatStorage, 'initialize').mockImplementation(async (legacy) => {
    if (initialized) return false;
    legacy().forEach((session) => records.set(session.id, structuredClone(session)));
    initialized = true;
    return true;
  });
  const list = vi.spyOn(aiChatStorage, 'list').mockImplementation(async () => [...records.values()].map(toAiChatIndex));
  const read = vi.spyOn(aiChatStorage, 'read').mockImplementation(async (id) => structuredClone(records.get(id)?.messages));
  const save = vi.spyOn(aiChatStorage, 'save').mockImplementation(async (session) => { records.set(session.id, structuredClone(session)); });
  const remove = vi.spyOn(aiChatStorage, 'remove').mockImplementation(async (id) => { records.delete(id); });
  return { records, initialize, list, read, save, remove };
}
