

import { SvgIcon } from '../../../../../../utils/SvgIcon';
import { resolveCountryIcon } from '../../../../../../utils/SvgIcon/country-icon';
import { LANG_MENU_ITEM_HEIGHT, LANG_MENU_MIN_HEIGHT, LANG_MENU_OFFSET, LANG_MENU_PADDING } from '../config/translationConfig';
import type { CSSProperties } from 'react';
import type { TranslationLanguageIcon } from '../types/translationTypes';

export function resolveLanguageIcon(code: string): TranslationLanguageIcon {
  const flag = resolveCountryIcon(code);
  return { flag, icon: flag ?? (code === 'auto' ? SvgIcon.TRANSLATION : undefined) };
}

export function computeLangMenuStyle(rect: DOMRect, containerBottom: number, optionCount: number): CSSProperties {
  const availableHeight = Math.max(LANG_MENU_MIN_HEIGHT, containerBottom - rect.bottom - LANG_MENU_PADDING);
  const preferredHeight = optionCount * LANG_MENU_ITEM_HEIGHT + LANG_MENU_PADDING;
  return {
    position: 'fixed',
    top: rect.bottom + LANG_MENU_OFFSET,
    left: rect.left,
    width: rect.width,
    maxHeight: Math.min(preferredHeight, availableHeight),
  };
}
