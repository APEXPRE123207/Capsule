



import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DynamicIslandBackground } from '../DynamicIslandBackground';
import { elementProps, elements, findElement, invoke, resetState } from '../../test/elementHarness';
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
describe('DynamicIslandBackground', () => {
  it.each([null, { type: 'image', previewUrl: 'image.jpg' }] as const)('omits video playback for non-video media', (bgMedia) => {
    const tree = DynamicIslandBackground({ bgMedia, bgVideoElementRef: { current: null }, bgVideoHwDecode: true, bgVideoMuted: false, bgVideoVolume: 1, bgVideoFit: 'cover', onVideoLoadedMetadata: vi.fn(), onVideoCanPlay: vi.fn() });
    expect(elements(tree).filter((node) => node.type === 'video')).toHaveLength(0);
    expect(elementProps(tree).id).toBe('island-bg-layer');
  });
  it('mutes zero volume and forwards video readiness callbacks', () => {
    const props: ComponentProps<typeof DynamicIslandBackground> = { bgMedia: { type: 'video', previewUrl: 'video.mp4' }, bgVideoElementRef: { current: null }, bgVideoHwDecode: false, bgVideoMuted: false, bgVideoVolume: 0, bgVideoFit: 'contain', onVideoLoadedMetadata: vi.fn(), onVideoCanPlay: vi.fn() };
    const video = findElement(DynamicIslandBackground(props), (node) => node.type === 'video');
    expect(elementProps(video)).toMatchObject({ muted: true, style: { objectFit: 'contain', imageRendering: 'auto' } });
    invoke(video, 'onLoadedMetadata', {});
    expect(props.onVideoLoadedMetadata).toHaveBeenCalledOnce();
  });
});

it.each([true, false])('renders hardware decode=%s and preserves ready handlers and video identity', (bgVideoHwDecode) => {
  const onVideoCanPlay = vi.fn();
  const onVideoLoadedMetadata = vi.fn();
  const bgVideoElementRef = { current: null };
  const tree = DynamicIslandBackground({ bgVideoHwDecode, bgVideoElementRef, onVideoCanPlay, onVideoLoadedMetadata, bgMedia: { type: 'video', previewUrl: 'video.mp4' }, bgVideoMuted: false, bgVideoVolume: 1, bgVideoFit: 'cover' });
  const video = findElement(tree, (node) => node.type === 'video');
  expect(video.key).toBe(bgVideoHwDecode ? 'video.mp4-hw' : 'video.mp4-sw');
  expect(elementProps(video)).toMatchObject({ src: 'video.mp4', muted: false, ref: bgVideoElementRef, style: { objectFit: 'cover', imageRendering: bgVideoHwDecode ? undefined : 'auto' } });
  invoke(video, 'onCanPlay', {});
  invoke(video, 'onLoadedMetadata', {});
  expect(onVideoCanPlay).toHaveBeenCalledOnce();
  expect(onVideoLoadedMetadata).toHaveBeenCalledOnce();
});
