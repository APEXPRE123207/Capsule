



import { afterEach, describe, expect, it, vi } from 'vitest';
import { logger } from '../index';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('logger missing error stack', () => {
  it('preserves the message when an Error has no optional stack', () => {
    const error = new Error('message');
    error.stack = undefined;
    const write = vi.fn();
    vi.stubGlobal('window', { api: { logWrite: write } });
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => { });
    logger.error(error);
    expect(consoleError).toHaveBeenCalledExactlyOnceWith(error);
    expect(write).toHaveBeenCalledExactlyOnceWith('error', `message${String.fromCharCode(10)}`);
  });
  it('falls back to string formatting for a circular value rejected by JSON.stringify', () => {
    const circular: Record<string, unknown> = {};
    circular.self = circular;
    const write = vi.fn();
    vi.stubGlobal('window', { api: { logWrite: write } });
    vi.spyOn(console, 'warn').mockImplementation(() => { });
    logger.warn(circular);
    expect(write).toHaveBeenCalledExactlyOnceWith('warn', '[object Object]');
  });
});
