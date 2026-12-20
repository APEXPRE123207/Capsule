

import type { KeyboardEvent } from 'react';
import { HOTKEY_KEY_MAP, IGNORED_HOTKEY_KEYS } from '../config/hotkeyConfig';

export function keyEventToAccelerator(e: KeyboardEvent): string {
  const parts: string[] = [];
  if (e.ctrlKey) parts.push('Ctrl');
  if (e.altKey) parts.push('Alt');
  if (e.shiftKey) parts.push('Shift');
  if (e.metaKey) parts.push('Super');

  if (IGNORED_HOTKEY_KEYS.includes(e.key)) return '';

  const mapped = HOTKEY_KEY_MAP[e.key] || (e.key.length === 1 ? e.key.toUpperCase() : e.key);
  parts.push(mapped);

  return parts.length >= 2 ? parts.join('+') : '';
}
