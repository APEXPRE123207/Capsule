

/**
 * @file aiChatStorage.ts
       
 */

import type { AiChatSession } from '../types';

const DATABASE_NAME = 'eIsland-ai-chat';
const INDEX_STORE = 'index';
const BODY_STORE = 'messages';
const META_STORE = 'metadata';
export type AiChatIndex = Omit<AiChatSession, 'messages' | 'messagesLoaded'>;

export function toAiChatIndex(session: AiChatSession): AiChatIndex {
  const last = session.messages.findLast((message) => message.role === 'assistant');
  const text = last?.content.trim() ?? '';
  return {
    id: session.id, title: session.title, updatedAt: session.updatedAt,
    replyStatus: text.startsWith('❌') ? 'failed' : last?.finalized || text ? 'success' : 'idle',
  };
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    let blocked = false;
    const request = indexedDB.open(DATABASE_NAME, 1);
    request.onupgradeneeded = () => {
      const database = request.result;
      database.createObjectStore(INDEX_STORE, { keyPath: 'id' });
      database.createObjectStore(BODY_STORE);
      database.createObjectStore(META_STORE);
    };
    request.onerror = () => reject(request.error);
    request.onblocked = () => { blocked = true; reject(new Error('Chat database upgrade is blocked')); };
    request.onsuccess = () => {
      if (blocked) { request.result.close(); return; }
      request.result.onversionchange = () => request.result.close();
      resolve(request.result);
    };
  });
}

async function transaction<T>(mode: IDBTransactionMode, execute: (tx: IDBTransaction) => () => T): Promise<T> {
  const database = await openDatabase();
  return new Promise<T>((resolve, reject) => {
    const tx = database.transaction([INDEX_STORE, BODY_STORE, META_STORE], mode);
    let result: () => T;
    tx.oncomplete = () => { database.close(); resolve(result()); };
    tx.onabort = () => { database.close(); reject(tx.error ?? new Error('Chat transaction aborted')); };
    tx.onerror = () => { };
    try { result = execute(tx); } catch (error) { tx.abort(); database.close(); reject(error); }
  });
}

export const aiChatStorage = {

  async initialize(legacy: () => AiChatSession[], backup: () => unknown): Promise<boolean> {
    return transaction('readwrite', (tx) => {
      let migrated = false;
      const marker = tx.objectStore(META_STORE).get('migrated');
      marker.onsuccess = () => {
        if (marker.result) return;
        try {
          tx.objectStore(META_STORE).put(backup(), 'legacyBackup');
          legacy().forEach((session) => {
            tx.objectStore(INDEX_STORE).put(toAiChatIndex(session));
            tx.objectStore(BODY_STORE).put(session.messages, session.id);
          });
          tx.objectStore(META_STORE).put(true, 'migrated');
          migrated = true;
        } catch { tx.abort(); }
      };
      return () => migrated;
    });
  },

  async list(): Promise<AiChatIndex[]> {
    return transaction('readonly', (tx) => {
      const request = tx.objectStore(INDEX_STORE).getAll();
      return () => request.result as AiChatIndex[];
    });
  },

  async read(id: string): Promise<AiChatSession['messages'] | undefined> {
    return transaction('readonly', (tx) => {
      const request = tx.objectStore(BODY_STORE).get(id);
      return () => request.result as AiChatSession['messages'] | undefined;
    });
  },

  async save(session: AiChatSession): Promise<void> {
    await transaction('readwrite', (tx) => {
      tx.objectStore(INDEX_STORE).put(toAiChatIndex(session));
      tx.objectStore(BODY_STORE).put(session.messages, session.id);
      return () => undefined;
    });
  },

  async remove(id: string): Promise<void> {
    await transaction('readwrite', (tx) => {
      tx.objectStore(INDEX_STORE).delete(id);
      tx.objectStore(BODY_STORE).delete(id);
      return () => undefined;
    });
  },
};
