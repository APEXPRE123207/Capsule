

import { desktop } from './runtime';

const subscribers = new Set<(channel: string, value: unknown) => void>();
const handler = (channel: string, value: unknown): void => {
  Array.from(subscribers).forEach((subscriber) => {
    if (!subscribers.has(subscriber)) return;
    try {
      subscriber(channel, value);
    } catch (error) {
      console.error('[Desktop] settings subscriber failed:', error);
    }
  });
};

export default function subscribeSettings(callback: (channel: string, value: unknown) => void): () => void {
  const subscriber = (channel: string, value: unknown): void => { callback(channel, value); };
  if (subscribers.size === 0) desktop.on('settings:changed', handler);
  subscribers.add(subscriber);
  return () => {
    if (!subscribers.delete(subscriber)) return;
    if (subscribers.size === 0) desktop.off('settings:changed', handler);
  };
}
