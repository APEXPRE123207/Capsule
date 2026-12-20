



import { describe, expect, it } from 'vitest';
import { TRAY_MENU_ACTIONS, TRAY_MENU_CHANNELS, isTrayMenuAction } from '../trayMenu';

describe('trayMenu shared protocol', () => {
  it.each([...TRAY_MENU_ACTIONS])('accepts the declared action %s', (action) => {
    expect(isTrayMenuAction(action)).toBe(true);
  });

  it.each([undefined, null, 1, '', 'QUIT', 'quit ', 'format-disk', {}, ['quit']])('rejects %j', (value) => {
    expect(isTrayMenuAction(value)).toBe(false);
  });

  it('uses distinct namespaced IPC channels', () => {
    const channels = Object.values(TRAY_MENU_CHANNELS);
    expect(new Set(channels).size).toBe(channels.length);
    channels.forEach((channel) => expect(channel).toMatch(/^tray-menu:/));
  });
});
