

import { vi } from 'vitest';

export default function createAppleFixture() {
  const state: { search: unknown; lyrics: unknown; rejectSearch: boolean; rejectLyrics: boolean } = {
    search: { results: [{ trackId: 1, trackName: 'Song', artistName: 'Artist' }] },
    lyrics: { data: [{ attributes: { ttmlLocalizations: '<tt><p in="00:01.00" nd="00:02.00"><span in="00:01.00" nd="00:02.00">Hello</span></p></tt>' } }] },
    rejectSearch: false,
    rejectLyrics: false,
  };
  const netFetch = vi.fn((url: string) => {
    const search = url.includes('itunes.apple.com/search');
    if (search ? state.rejectSearch : state.rejectLyrics) return Promise.reject(new Error('network unavailable'));
    const body = search ? state.search : state.lyrics;
    if (body === null) return Promise.resolve({ ok: false, status: 503, body: '' });
    return Promise.resolve({ ok: true, status: 200, body: JSON.stringify(body) });
  });
  vi.stubGlobal('window', { api: { netFetch } });
  vi.stubGlobal('localStorage', { getItem: vi.fn().mockReturnValue(null) });
  vi.spyOn(console, 'info').mockImplementation(() => { });
  vi.spyOn(console, 'warn').mockImplementation(() => { });
  vi.spyOn(console, 'error').mockImplementation(() => { });
  return { state, netFetch };
}
