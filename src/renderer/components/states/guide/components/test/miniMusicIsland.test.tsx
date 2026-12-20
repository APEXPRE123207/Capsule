



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { byClass, elements, text } from '../../../test/tree';
import { MiniMusicIsland } from '../MiniMusicIsland';
import type { TreeElement } from '../../../test/tree';
const slots = vi.hoisted(() => ({ cursor: 0, values: [] as unknown[], effects: [] as Array<() => unknown> }));
vi.mock('react', async (importOriginal) => { const actual = await importOriginal<typeof import('react')>(); const { mockHooks } = await import('../../../test/hooks'); return mockHooks(actual, slots); });
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'zh-CN' } }), initReactI18next: { type: '3rdParty', init: vi.fn() } }));
vi.mock('../../../../../i18n', () => ({ default: { t: (key: string) => key } }));
beforeEach(() => { slots.cursor = 0; slots.values = []; slots.effects = []; });
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

describe('MiniMusicIsland', () => {
  it('starts SMTC demo collapsed and omits cover and lyric content', () => { const root = ((MiniMusicIsland({ demo: 'smtc' }) as TreeElement)); expect(byClass(root, 'mini-island').props.className).toContain('mini-music-idle'); expect(elements(root).some((node) => node.props.className === 'mini-music-cover')).toBe(false); });
  it('renders sample lyrics and karaoke sweep', () => { const root = ((MiniMusicIsland({ demo: 'lyrics' }) as TreeElement)); expect(byClass(root, 'mini-music-cover')).toBeDefined(); expect(byClass(root, 'mini-music-lyrics')).toBeDefined(); slots.cursor = 0; slots.values = ['hover', 0, [10, 20, 30], 42]; const karaoke = ((MiniMusicIsland({ demo: 'karaoke' }) as TreeElement)); expect(byClass(karaoke, 'mini-music-sweep').props.style).toEqual({ '--lrc-prog': '42.0%' }); expect(byClass(karaoke, 'mini-marquee-frame').props.style).toEqual({ '--marquee-rgb': '10, 20, 30' }); });
  it('shows playback label when SMTC demo expands', () => { slots.values = ['hover']; expect(text(((MiniMusicIsland({ demo: 'smtc' }) as TreeElement)))).toContain('guide.mini.music.playing'); });
});
