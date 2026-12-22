



import { describe, expect, it, vi } from 'vitest';

import { find } from '../../../test/tree';

import { LyricsTranslationContentView } from '../LyricsTranslationContentView';

import { GlowBackground } from '../GlowBackground';
import { AlbumCover } from '../AlbumCover';
import { BeijingClock } from '../BeijingClock';
import { LyricsWithTranslation } from '../LyricsWithTranslation';
import type { TreeElement } from '../../../test/tree';
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'zh-CN' } }) }));
describe('LyricsTranslationContentView', () => {
  it('forwards visual, clock and lyric state to its four component boundaries', () => { const props = { currentPositionMs: 10, lyricsLoading: true, isMusicPlaying: true, isPlaying: false, coverImage: 'cover', dominantColor: [1, 2, 3] as [number, number, number], glowEnabled: true, clockText: '10:00', clockEnabled: true, isIntro: false, mediaTitle: 'Song', currentIdx: 1, currentText: 'Original', currentLine: null, hasSyllables: false, karaokeEnabled: false, translationText: 'Translated' }; const root = ((LyricsTranslationContentView(props) as TreeElement)); expect(root.props.className).toBe('lyrics-content'); const visual = { isMusicPlaying: true, isPlaying: false, coverImage: 'cover', glowEnabled: true, dominantColor: props.dominantColor }; expect(find(root, (node) => node.type === GlowBackground).props).toEqual(visual); expect(find(root, (node) => node.type === AlbumCover).props).toEqual(visual); expect(find(root, (node) => node.type === BeijingClock).props).toEqual({ clockText: '10:00', clockEnabled: true }); expect(find(root, (node) => node.type === LyricsWithTranslation).props).toMatchObject({ currentPositionMs: 10, lyricsLoading: true, translationText: 'Translated', currentLine: null }); });
});
