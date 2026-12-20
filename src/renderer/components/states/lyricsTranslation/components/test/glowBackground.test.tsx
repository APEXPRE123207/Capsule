



import { describe, expect, it, vi } from 'vitest';

import { byClass } from '../../../test/tree';

import { GlowBackground } from '../GlowBackground';
import type { TreeElement } from '../../../test/tree';
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'zh-CN' } }) }));

function fixture() { return { isMusicPlaying: true, isPlaying: true, coverImage: 'cover.jpg' as string | null, glowEnabled: true, dominantColor: [10, 20, 30] as [number, number, number] }; }
describe('GlowBackground', () => {
  it('applies album-derived glow during music playback', () => { const props = fixture(); const root = ((GlowBackground(props) as TreeElement)); const target = byClass(root, 'idle-glow'); expect(target.props.className).toContain('active'); expect(JSON.stringify(target.props.style)).toContain('10, 20, 30'); });
  it('marks paused playback', () => { const props = fixture(); props.isPlaying = false; expect(byClass(((GlowBackground(props) as TreeElement)), 'idle-glow').props.className).toContain('paused'); });
  it.each(['isMusicPlaying', 'glowEnabled', 'coverImage'] as const)('omits glow without %s', (field) => { const props = fixture(); if (field === 'coverImage') props.coverImage = null; else props[field] = false; const target = byClass(((GlowBackground(props) as TreeElement)), 'idle-glow'); expect(target.props.className).not.toContain('active'); expect(target.props.style).toBeUndefined(); });
});
