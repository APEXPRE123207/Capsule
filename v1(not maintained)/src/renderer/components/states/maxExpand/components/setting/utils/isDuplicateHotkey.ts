

import type { HotkeyAction, HotkeyBinding } from '../config/hotkeyConfig';

export function isDuplicateHotkey(acc: string, exclude: HotkeyAction, pairs: readonly HotkeyBinding[]): boolean {
  return pairs.some((item) => item.key !== exclude && item.value && item.value === acc);
}
