

/**
 * @file toolboxNavigation.ts
       
 */

import { DEFAULT_TOOLBOX_NAV_ORDER, TOOLBOX_NAV_CARD_MAP, TOOLBOX_NAV_CARDS, TOOLBOX_NAV_CONFIG_STORE_KEY, TOOLBOX_NAV_ORDER_STORE_KEY, TOOLBOX_HIDDEN_NAV_ORDER_STORE_KEY } from '../../tools/config/commonToolboxConfig';
import type { TFunction } from 'i18next';
import type { ToolboxIndexCardId, ToolboxNavCardDef, ToolboxSearchResult } from '../types';

export interface ToolboxNavConfig {
  visibleOrder: ToolboxIndexCardId[];
  hiddenOrder: ToolboxIndexCardId[];
}

export type ToolboxNavEdit =
  | { type: 'reset' }
  | { type: 'add' | 'remove'; id: ToolboxIndexCardId }
  | { type: 'move'; id: ToolboxIndexCardId; before: ToolboxIndexCardId | null };

function validOrder(raw: unknown): ToolboxIndexCardId[] {
  return Array.isArray(raw) ? [...new Set(raw.filter((id): id is ToolboxIndexCardId =>
    typeof id === 'string' && TOOLBOX_NAV_CARD_MAP.has(id as ToolboxIndexCardId)))] : [];
}

export function parseToolboxNavConfig(visible: unknown, hidden: unknown): ToolboxNavConfig {
  const visibleOrder = validOrder(visible);
  const hiddenOrder = validOrder(hidden).filter((id) => !visibleOrder.includes(id));
  const remaining = DEFAULT_TOOLBOX_NAV_ORDER.filter((id) => !visibleOrder.includes(id) && !hiddenOrder.includes(id));

  if (Array.isArray(visible) && visible.length === 0) hiddenOrder.push(...remaining);
  else visibleOrder.push(...remaining);
  return { visibleOrder, hiddenOrder };
}

export async function readToolboxNavConfig(): Promise<{ raw: unknown; config: ToolboxNavConfig }> {
  const raw = await window.api.storeRead(TOOLBOX_NAV_CONFIG_STORE_KEY, true);
  if (raw !== null && typeof raw === 'object' && !Array.isArray(raw)) {
    const value = raw as Record<string, unknown>;
    return { raw, config: parseToolboxNavConfig(value.visibleOrder, value.hiddenOrder) };
  }
  const visible = await window.api.storeRead(TOOLBOX_NAV_ORDER_STORE_KEY, true);
  const hidden = await window.api.storeRead(TOOLBOX_HIDDEN_NAV_ORDER_STORE_KEY, true);
  return { raw, config: parseToolboxNavConfig(visible, hidden) };
}

export function applyToolboxNavEdits(config: ToolboxNavConfig, edits: readonly ToolboxNavEdit[]): ToolboxNavConfig {
  let visibleOrder = [...config.visibleOrder];
  let hiddenOrder = [...config.hiddenOrder];
  edits.forEach((edit) => {
    if (edit.type === 'reset') {
      visibleOrder = [...DEFAULT_TOOLBOX_NAV_ORDER];
      hiddenOrder = [];
    } else if (edit.type === 'remove') {
      visibleOrder = visibleOrder.filter((id) => id !== edit.id);
      if (!hiddenOrder.includes(edit.id)) hiddenOrder.push(edit.id);
    } else if (edit.type === 'add') {
      hiddenOrder = hiddenOrder.filter((id) => id !== edit.id);
      if (!visibleOrder.includes(edit.id)) visibleOrder.push(edit.id);
    } else if (edit.type === 'move' && visibleOrder.includes(edit.id)) {
      visibleOrder = visibleOrder.filter((id) => id !== edit.id);
      const index = edit.before === null ? -1 : visibleOrder.indexOf(edit.before);
      visibleOrder.splice(index < 0 ? visibleOrder.length : index, 0, edit.id);
    }
  });
  return { visibleOrder, hiddenOrder };
}

export function getVisibleToolboxCards(navOrder: ToolboxIndexCardId[]): ToolboxNavCardDef[] {
  const seen = new Set<ToolboxIndexCardId>();
  return navOrder.reduce<typeof TOOLBOX_NAV_CARDS>((ordered, id) => {
    if (seen.has(id)) return ordered;
    const card = TOOLBOX_NAV_CARD_MAP.get(id);
    if (card) {
      ordered.push(card);
      seen.add(id);
    }
    return ordered;
  }, []);
}

export function getHiddenToolboxCards(hiddenNavOrder: ToolboxIndexCardId[], visibleCards: ToolboxNavCardDef[]): ToolboxNavCardDef[] {
  const visibleSet = new Set(visibleCards.map((card) => card.id));
  const seen = new Set<ToolboxIndexCardId>();

  const fromHidden = hiddenNavOrder.reduce<typeof TOOLBOX_NAV_CARDS>((acc, id) => {
    if (seen.has(id) || visibleSet.has(id)) return acc;
    const card = TOOLBOX_NAV_CARD_MAP.get(id);
    if (card) {
      acc.push(card);
      seen.add(id);
    }
    return acc;
  }, []);

  const remaining = TOOLBOX_NAV_CARDS.filter((card) => !visibleSet.has(card.id) && !seen.has(card.id));
  return [...fromHidden, ...remaining];
}

export function searchToolboxCards(searchQuery: string, t: TFunction): ToolboxSearchResult[] | null {
  const q = searchQuery.trim().toLowerCase();
  if (!q) return null;
  return TOOLBOX_NAV_CARDS
    .map((card) => {
      const localizedLabel = t(card.labelKey);
      const localizedDesc = t(card.descKey);
      return { ...card, localizedLabel, localizedDesc };
    })
    .filter((card) => card.localizedLabel.toLowerCase().includes(q) || card.localizedDesc.toLowerCase().includes(q));
}
