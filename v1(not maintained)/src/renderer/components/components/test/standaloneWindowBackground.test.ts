



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StandaloneWindowBackground } from '../StandaloneWindowBackground';
import { elementProps, findElement, invoke, resetState } from '../../test/elementHarness';
import type { ComponentProps } from 'react';
vi.mock('react', async (importOriginal) => ({
  ...await importOriginal<typeof import('react')>(),
  ...(await import('../../test/elementHarness')).hookMocks,
}));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key, i18n: { resolvedLanguage: 'en-US', language: 'en-US', changeLanguage: vi.fn(() => Promise.resolve()) } }) }));
beforeEach(() => {
  vi.clearAllMocks();
  resetState();
});
afterEach(() => { vi.unstubAllGlobals(); });
describe('StandaloneWindowBackground', () => {
  it('renders empty, image, and video media without mixing their layers', () => {
    const props: ComponentProps<typeof StandaloneWindowBackground> = { bgMedia: null, bgImageOpacity: 50, bgImageBlur: 4, bgVideoHwDecode: true, bgVideoElementRef: { current: null }, bgVideoMuted: false, bgVideoVolume: 1, bgVideoFit: 'contain', onVideoLoadedMetadata: vi.fn(), onVideoCanPlay: vi.fn() };
    expect(elementProps(StandaloneWindowBackground(props)).style).toMatchObject({ backgroundImage: 'none', opacity: 0, filter: 'none' });
    props.bgMedia = { type: 'image', previewUrl: 'image.jpg' };
    expect(elementProps(StandaloneWindowBackground(props)).style).toMatchObject({ backgroundImage: 'url(image.jpg)', opacity: 0.5, filter: 'blur(4px)' });
    props.bgMedia = { type: 'video', previewUrl: 'movie.mp4' };
    props.bgVideoVolume = 0;
    const tree = StandaloneWindowBackground(props);
    const video = findElement(tree, (node) => node.type === 'video');
    expect(elementProps(video)).toMatchObject({ src: 'movie.mp4', muted: true, style: { objectFit: 'contain' } });
    invoke(video, 'onCanPlay', {});
    expect(props.onVideoCanPlay).toHaveBeenCalledOnce();
  });
});

it.each([true, false])('renders hardware decode=%s and preserves ready handlers and video identity', (bgVideoHwDecode) => {
  const onVideoCanPlay = vi.fn();
  const onVideoLoadedMetadata = vi.fn();
  const bgVideoElementRef = { current: null };
  const tree = StandaloneWindowBackground({ bgVideoHwDecode, bgVideoElementRef, onVideoCanPlay, onVideoLoadedMetadata, bgMedia: { type: 'video', previewUrl: 'video.mp4' }, bgVideoMuted: false, bgVideoVolume: 1, bgVideoFit: 'cover', bgImageOpacity: 50, bgImageBlur: 3 });
  const video = findElement(tree, (node) => node.type === 'video');
  expect(video.key).toBe(bgVideoHwDecode ? 'video.mp4-hw' : 'video.mp4-sw');
  expect(elementProps(video)).toMatchObject({ src: 'video.mp4', muted: false, ref: bgVideoElementRef, style: { objectFit: 'cover', imageRendering: bgVideoHwDecode ? undefined : 'auto' } });
  invoke(video, 'onCanPlay', {});
  invoke(video, 'onLoadedMetadata', {});
  expect(onVideoCanPlay).toHaveBeenCalledOnce();
  expect(onVideoLoadedMetadata).toHaveBeenCalledOnce();
});
