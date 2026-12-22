

import { type RefObject } from 'react';
import type { MaxExpandTab } from '../../../../store/types';
import type { NavDotId } from '../config/shellConstants';

const WHEEL_EXCLUDED_SELECTORS = [
  '.expand-todo-list',
  '.url-favorites-list',
  '.url-favorites-input',
  '.album-grid',
  '.album-viewer-canvas',
  '.album-meta-panel',
  '.album-sort-select',
  '.local-file-search-results',
  '.local-file-search-root-input',
  '.local-file-search-query-input',
  '.clipboard-history-list',
  '.max-expand-settings',
  '.calendar-panel',
  '.song-panel',
  '.countdown-panel-v2',
  '.countdown-calendar-wrap',
  '.cd-cards-wrap',
  '.cd-editor-form',
  '.cd-color-picker-popup',
  '.max-expand-chat-messages',
  '.max-expand-chat-session-sidebar',
  '.max-expand-chat-session-list',
  '.max-expand-chat-web-access-panel',
  '.max-expand-chat-web-access-card',
  '.max-expand-chat-local-tool-access-card',
  '.max-expand-chat-input',
  '.settings-mail-tab-inbox-list',
  '.settings-mail-tab-reader',
  '.settings-field-input',
  '.settings-field-textarea',
  '.memo-tab-container',
  '.alarm-tab-container',
  '.world-clock-container',
  '.calculator-panel',
  '.world-clock-picker-sidebar',
  '.cli-tab',
  '.cli-tab-event-list',
  '.cli-tab-session-list',
];

interface FilteredNavDot {
  id: NavDotId;
  label: string;
}

export function useWheelNavigation(
  contentRef: RefObject<HTMLDivElement | null>,
  activeTabRef: RefObject<MaxExpandTab>,
  filteredNavDotsRef: RefObject<FilteredNavDot[]>,
  navigateTab: (id: NavDotId) => void,
  deps: unknown[],
): void {

}

export function shouldIgnoreWheelEvent(target: HTMLElement): boolean {
  return WHEEL_EXCLUDED_SELECTORS.some((selector) => target.closest(selector) !== null);
}
