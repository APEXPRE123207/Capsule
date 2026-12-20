



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchLyricsFromMoeKoe } from '../moeKoe';
import createSocketFixture from '../../../test/socketFixture';

const lyricsData = '[1000,500]<0,500,0>Hello';
let sockets: ReturnType<typeof createSocketFixture>;
beforeEach(() => { vi.useFakeTimers(); sockets = createSocketFixture(); });
afterEach(() => { vi.clearAllTimers(); vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe('real MoeKoe normal events', () => {
  it('parses a real server lyric packet and releases the receive timeout', async () => {
    const promise = fetchLyricsFromMoeKoe('Song', 'Artist');
    expect(sockets[0].url).toBe('ws://127.0.0.1:6520');
    sockets[0].emit('open');
    sockets[0].emit('message', JSON.stringify({ type: 'lyrics', data: { lyricsData } }));
    expect((await promise)?.[0]).toMatchObject({ time_ms: 1000, text: 'Hello' });
    expect(vi.getTimerCount()).toBe(0);
    expect(sockets[0].readyState).toBe(3);
  });

  it.each(['', 'not json', JSON.stringify({ type: 'heartbeat' }), JSON.stringify({ type: 'lyrics' }), JSON.stringify({ type: 'lyrics', data: {} }), JSON.stringify({ type: 'lyrics', data: { lyricsData: '' } }), new Blob(['binary'])])('ignores unsupported message %s then accepts the next valid message', async (message) => {
    const promise = fetchLyricsFromMoeKoe('Song', 'Artist');
    sockets[0].emit('message', message);
    expect(sockets[0].readyState).toBe(1);
    sockets[0].emit('message', JSON.stringify({ type: 'lyrics', data: { lyricsData } }));
    expect((await promise)?.[0].text).toBe('Hello');
    expect(vi.getTimerCount()).toBe(0);
  });

  it.each(['error', 'close'] as const)('returns null and cancels the timeout when the connection emits %s', async (type) => {
    const promise = fetchLyricsFromMoeKoe('Song', 'Artist');
    sockets[0].emit(type);
    expect(await promise).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('keeps the resolved lyric result if closing the connection subsequently fails', async () => {
    const promise = fetchLyricsFromMoeKoe('Song', 'Artist');
    sockets[0].closingError = true;
    sockets[0].emit('message', JSON.stringify({ type: 'lyrics', data: { lyricsData } }));
    expect((await promise)?.[0].text).toBe('Hello');
    expect(vi.getTimerCount()).toBe(0);
  });

  it('times out without a lyric message and closes the client connection', async () => {
    const promise = fetchLyricsFromMoeKoe('Song', 'Artist');
    await vi.advanceTimersByTimeAsync(2000);
    expect(await promise).toBeNull();
    expect(sockets[0].readyState).toBe(3);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('returns null when the received lyric cannot produce a timed line', async () => {
    const promise = fetchLyricsFromMoeKoe('Song', 'Artist');
    sockets[0].emit('message', JSON.stringify({ type: 'lyrics', data: { lyricsData: 'untimed text' } }));
    expect(await promise).toBeNull();
  });

  it('catches malformed server lyric data at the public boundary', async () => {
    const promise = fetchLyricsFromMoeKoe('Song', 'Artist');
    sockets[0].emit('message', JSON.stringify({ type: 'lyrics', data: { lyricsData: 42 } }));
    expect(await promise).toBeNull();
  });
});
