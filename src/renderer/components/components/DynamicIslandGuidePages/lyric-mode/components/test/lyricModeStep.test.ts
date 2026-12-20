



import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LyricModeStep } from '../LyricModeStep';
import { elementProps, elements, findElement, invoke, resetState } from '../../../../../test/elementHarness';
const hooks = vi.hoisted(() => ({ karaoke: false, setKaraoke: vi.fn() }));
vi.mock('react', async (importOriginal) => ({
  ...await importOriginal<typeof import('react')>(),
  ...(await import('../../../../../test/elementHarness')).hookMocks,
}));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { resolvedLanguage: 'en-US', language: 'en-US', changeLanguage: vi.fn(() => Promise.resolve()) } }) }));
vi.mock('../../hooks/useLyricModeSetting', () => ({ useLyricModeSetting: () => hooks }));
beforeEach(() => {
  vi.clearAllMocks();
  resetState();
});
afterEach(() => { vi.unstubAllGlobals(); });
describe('LyricModeStep', () => {
  it.each([false, true])('selects karaoke=%s and provides four lyric preview lines', (karaoke) => {
    hooks.karaoke = karaoke;
    const onNext = vi.fn();
    const onPrev = vi.fn();
    const tree = LyricModeStep({ onNext, onPrev });
    const choices = elements(tree).filter((node) => node.type === 'button' && String(elementProps(node).className).startsWith('guide-lyric-mode-card'));
    expect(choices).toHaveLength(2);
    expect(choices.filter((node) => String(elementProps(node).className).includes('selected'))).toHaveLength(1);
    invoke(choices[1], 'onClick');
    expect(hooks.setKaraoke).toHaveBeenCalledWith(true);
    const preview = findElement(tree, (node) => Array.isArray(elementProps(node).lyrics));
    expect(elementProps(preview).lyrics).toEqual(['guide.lyricMode.sampleLyrics.0', 'guide.lyricMode.sampleLyrics.1', 'guide.lyricMode.sampleLyrics.2', 'guide.lyricMode.sampleLyrics.3']);
  });
});

it('executes both actual preview components in the rendered markup', () => {
  const markup = renderToStaticMarkup(LyricModeStep({ onNext: vi.fn(), onPrev: vi.fn() }));
  expect(markup).toContain('guide-lyric-mode-line sweep');
  expect(markup).toContain('guide-lyric-mode-line current');
});
