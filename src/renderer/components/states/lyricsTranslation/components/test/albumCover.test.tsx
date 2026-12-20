



import { describe, expect, it, vi } from 'vitest';

import { byClass } from '../../../test/tree';

import { AlbumCover } from '../AlbumCover';
import type { TreeElement } from '../../../test/tree';
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'zh-CN' } }) }));

function fixture() { return { isMusicPlaying: true, isPlaying: true, coverImage: 'cover.jpg' as string | null, glowEnabled: true, dominantColor: [10, 20, 30] as [number, number, number] }; }
describe('AlbumCover', () => {
  it('applies album-derived glow during music playback', () => { const props = fixture(); const root = ((AlbumCover(props) as TreeElement)); const target = byClass(root, 'idle-album-cover'); expect(target.props.className).toContain('glowing'); expect(JSON.stringify(target.props.style)).toContain('10, 20, 30'); });
  it('marks paused playback', () => { const props = fixture(); props.isPlaying = false; expect(byClass(((AlbumCover(props) as TreeElement)), 'idle-album-cover').props.className).toContain('paused'); });
  it.each(['isMusicPlaying', 'glowEnabled', 'coverImage'] as const)('omits glow without %s', (field) => { const props = fixture(); if (field === 'coverImage') props.coverImage = null; else props[field] = false; const target = byClass(((AlbumCover(props) as TreeElement)), 'idle-album-cover'); expect(target.props.className).not.toContain('glowing'); expect(target.props.style).not.toHaveProperty('boxShadow'); });
});
