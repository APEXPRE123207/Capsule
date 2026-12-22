

import { useCallback, useEffect, useRef, useState } from 'react';
import { SONG_VOLUME_POLL_MS, SONG_VOLUME_REQUEST_TIMEOUT_MS, SONG_VOLUME_UPDATE_DELAY_MS } from '../config/songConstants';
import type { ChangeEvent } from 'react';
import type { SongVolumeResult } from '../types/songTypes';

async function boundVolumeRequest<T>(request: Promise<T> | undefined): Promise<T | undefined> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<undefined>((resolve) => {
    timer = setTimeout(() => { resolve(undefined); }, SONG_VOLUME_REQUEST_TIMEOUT_MS);
  });
  try {
    
    const result = await Promise.race([request, timeout]);
    return result;
  } finally {
    clearTimeout(timer);
  }
}

export default function useSongVolume(): SongVolumeResult {
  const [volume, setVolume] = useState(0);
  const [isAvailable, setIsAvailable] = useState(false);
  const requestRef = useRef<((value: number) => void) | null>(null);

  /* eslint-disable @typescript-eslint/no-floating-promises */
  useEffect(() => {
    let active = true;
    let revision = 0;
    let reading = false;
    let writing = false;
    let queued: number | null = null;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const refresh = async (): Promise<void> => {
      if (!active || reading || writing || queued !== null) return;
      reading = true;
      const readRevision = revision;
      try {
        const value = await boundVolumeRequest(window.api?.getVolume?.());
        if (!active || readRevision !== revision) return;
        const available = typeof value === 'number' && Number.isFinite(value);
        setIsAvailable(available);
        if (available) setVolume(Math.max(0, Math.min(100, Math.round(value))));
      } catch {
        if (active && readRevision === revision) setIsAvailable(false);
      } finally {
        reading = false;
      }
    };

    const flush = async (): Promise<void> => {
      if (!active || writing || queued === null) return;
      const target = queued;
      queued = null;
      writing = true;
      try {
        await boundVolumeRequest(window.api?.setVolume?.(target));
      } catch {
        
      } finally {
        writing = false;
        if (active) {
          if (queued !== null) void flush();
          else void refresh();
        }
      }
    };

    requestRef.current = (value): void => {
      revision += 1;
      queued = value;
      setVolume(value);
      if (timer !== null) clearTimeout(timer);
      timer = setTimeout(() => { timer = null; void flush(); }, SONG_VOLUME_UPDATE_DELAY_MS);
    };
    void refresh();
    const poll = setInterval(() => { void refresh(); }, SONG_VOLUME_POLL_MS);
    return () => {
      active = false;
      requestRef.current = null;
      if (timer !== null) clearTimeout(timer);
      clearInterval(poll);
    };
  }, []);
  /* eslint-enable @typescript-eslint/no-floating-promises */

  const handleVolumeChange = useCallback((event: ChangeEvent<HTMLInputElement>): void => {
    const value = Number(event.currentTarget.value);
    if (Number.isFinite(value)) requestRef.current?.(Math.max(0, Math.min(100, Math.round(value))));
  }, []);
  return { volume, isAvailable, handleVolumeChange };
}
