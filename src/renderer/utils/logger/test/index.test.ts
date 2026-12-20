



import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { logger } from '../index';

describe('logger', () => {
  const logWriteMock = vi.fn();

  beforeEach(() => {
    logWriteMock.mockClear();
    Object.defineProperty(globalThis, 'window', {
      value: { api: { logWrite: logWriteMock } },
      writable: true,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('logger.info calls console.log and window.api.logWrite("info", message)', () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => { });
    logger.info('hello');
    expect(spy).toHaveBeenCalledWith('hello');
    expect(logWriteMock).toHaveBeenCalledWith('info', 'hello');
  });

  it('logger.warn calls console.warn and window.api.logWrite("warn", message)', () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => { });
    logger.warn('watch out');
    expect(spy).toHaveBeenCalledWith('watch out');
    expect(logWriteMock).toHaveBeenCalledWith('warn', 'watch out');
  });

  it('logger.error calls console.error and window.api.logWrite("error", message)', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => { });
    logger.error('something broke');
    expect(spy).toHaveBeenCalledWith('something broke');
    expect(logWriteMock).toHaveBeenCalledWith('error', 'something broke');
  });

  it('formats Error objects with message and stack', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => { });
    const err = new Error('boom');
    logger.error(err);
    expect(spy).toHaveBeenCalledWith(err);
    expect(logWriteMock).toHaveBeenCalledOnce();
    const [, message] = logWriteMock.mock.calls[0];
    expect(message).toContain('boom');
    expect(message).toContain(err.stack!);
  });

  it('serializes non-string args as JSON', () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => { });
    const obj = { key: 'value', num: 42 };
    logger.info(obj);
    expect(spy).toHaveBeenCalledWith(obj);
    expect(logWriteMock).toHaveBeenCalledWith('info', JSON.stringify(obj));
  });

  it('silently catches logWrite errors when window.api is unavailable', () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => { });
    logWriteMock.mockImplementation(() => { throw new Error('not ready'); });
    expect(() => logger.info('test')).not.toThrow();
    expect(spy).toHaveBeenCalledWith('test');
  });
});
