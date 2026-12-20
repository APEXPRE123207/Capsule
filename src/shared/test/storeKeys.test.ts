



import { describe, expect, expectTypeOf, it } from 'vitest';
import { ISLAND_POSITION_LOCKED_STORE_KEY, SCREENSHOT_ENGINE_STORE_KEY, SCREENSHOT_OCR_ENGINE_STORE_KEY } from '../storeKeys';
import type { ScreenshotEngine, ScreenshotOcrEngine } from '../storeKeys';
describe('shared store keys', () => {
  it('keeps persistence keys stable and unique', () => {
    expect([ISLAND_POSITION_LOCKED_STORE_KEY, SCREENSHOT_ENGINE_STORE_KEY, SCREENSHOT_OCR_ENGINE_STORE_KEY]).toEqual(['island-position-locked', 'screenshot-engine', 'screenshot-ocr-engine']);
    expect(new Set([ISLAND_POSITION_LOCKED_STORE_KEY, SCREENSHOT_ENGINE_STORE_KEY, SCREENSHOT_OCR_ENGINE_STORE_KEY]).size).toBe(3);
  });
  it('accepts only the declared screenshot and OCR engines', () => {
    expectTypeOf<ScreenshotEngine>().toEqualTypeOf<'plugin' | 'js'>();
    expectTypeOf<ScreenshotOcrEngine>().toEqualTypeOf<'local' | 'server'>();
    const screenshot: ScreenshotEngine[] = ['plugin', 'js'];
    const ocr: ScreenshotOcrEngine[] = ['local', 'server'];
    expect(screenshot).toHaveLength(2);
    expect(ocr).toHaveLength(2);
    // @ts-expect-error 截图引擎不接受未经声明的名称。
    const invalidScreenshot: ScreenshotEngine = 'native';
    // @ts-expect-error OCR 引擎不接受未经声明的名称。
    const invalidOcr: ScreenshotOcrEngine = 'browser';
    expect(invalidScreenshot).toBe('native');
    expect(invalidOcr).toBe('browser');
  });
});
