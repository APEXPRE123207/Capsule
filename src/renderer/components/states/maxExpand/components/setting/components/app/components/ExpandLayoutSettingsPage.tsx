

/**
 * @file ExpandLayoutSettingsPage.tsx
       
 */

import { useCallback, useRef, useState, type ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import type { ExpandNavLayoutConfig } from '../../../utils/settingsConfig';
import { DEFAULT_EXPAND_NAV_LAYOUT, EXPAND_ALWAYS_VISIBLE_TABS, EXPAND_TAB_LABELS } from '../../../utils/settingsConfig';
import { SvgIcon } from '../../../../../../../../utils/SvgIcon';

interface ExpandLayoutSettingsPageProps {
  expandNavLayout: ExpandNavLayoutConfig;
  updateExpandNavLayout: (layout: ExpandNavLayoutConfig) => void;
}

export function ExpandLayoutSettingsPage({
  expandNavLayout,
  updateExpandNavLayout,
}: ExpandLayoutSettingsPageProps): ReactElement {
  const { t } = useTranslation();
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);
  const dragIdxRef = useRef<number | null>(null);

  const getTabLabel = useCallback((id: string): string => {
    return t(`settings.app.expandLayout.tabLabels.${id}`, { defaultValue: EXPAND_TAB_LABELS[id] || id });
  }, [t]);

  const handleDragStart = (idx: number): void => {
    dragIdxRef.current = idx;
  };

  const handleDragOver = (e: React.DragEvent, idx: number): void => {
    e.preventDefault();
    setDragOverIdx(idx);
  };

  const handleDragLeave = (): void => {
    setDragOverIdx(null);
  };

  const handleDrop = (targetIdx: number): void => {
    const sourceIdx = dragIdxRef.current;
    if (sourceIdx === null || sourceIdx === targetIdx) {
      setDragOverIdx(null);
      dragIdxRef.current = null;
      return;
    }
    const updated = [...expandNavLayout];
    const [moved] = updated.splice(sourceIdx, 1);
    updated.splice(targetIdx, 0, moved);
    updateExpandNavLayout(updated);
    setDragOverIdx(null);
    dragIdxRef.current = null;
  };

  const handleDragEnd = (): void => {
    setDragOverIdx(null);
    dragIdxRef.current = null;
  };

  const toggleVisible = (idx: number): void => {
    const item = expandNavLayout[idx];
    if (!item || EXPAND_ALWAYS_VISIBLE_TABS.has(item.id)) return;
    const updated = [...expandNavLayout];
    updated[idx] = { ...item, visible: !item.visible };
    updateExpandNavLayout(updated);
  };

  const moveItem = (idx: number, direction: 'up' | 'down'): void => {
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= expandNavLayout.length) return;
    const updated = [...expandNavLayout];
    [updated[idx], updated[targetIdx]] = [updated[targetIdx], updated[idx]];
    updateExpandNavLayout(updated);
  };

  const visibleCount = expandNavLayout.filter((item) => item.visible).length;

  return (
    <div className="max-expand-settings-section">
      <div className="settings-cards">
        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title">{t('settings.app.expandLayout.previewTitle', { defaultValue: 'Expand Navigation Preview' })}</div>
            <div className="settings-card-subtitle">{t('settings.app.expandLayout.previewHint', { defaultValue: 'Preview bottom navigation order in Expand state. Dimmed items are hidden.' })}</div>
          </div>
          <div className="maxexpand-layout-preview-wrap">
            <div className="maxexpand-layout-preview-dots">
              {expandNavLayout.map((item) => (
                <div
                  key={item.id}
                  className={`maxexpand-layout-preview-dot${item.visible ? '' : ' maxexpand-layout-preview-dot--hidden'}`}
                  title={getTabLabel(item.id)}
                >
                  <span className="maxexpand-layout-dot-label">{getTabLabel(item.id)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-card-title-row">
              <div className="settings-card-title">{t('settings.app.expandLayout.orderTitle', { defaultValue: 'Page Order & Visibility (Expand)' })}</div>
              <button
                className="maxexpand-layout-reset-btn"
                type="button"
                onClick={() => updateExpandNavLayout([...DEFAULT_EXPAND_NAV_LAYOUT])}
                title={t('settings.app.expandLayout.resetDefault', { defaultValue: 'Restore Defaults' })}
              >
                <img src={SvgIcon.REVERT} alt="" className="maxexpand-layout-reset-btn-icon" />
                {t('settings.app.expandLayout.resetDefault', { defaultValue: 'Restore Defaults' })}
              </button>
            </div>
            <div className="settings-card-subtitle">
              {t('settings.app.expandLayout.orderHint', { defaultValue: 'Drag to reorder Expand pages and use the toggle to show/hide them. Currently visible: {{count}} / {{total}}.', count: visibleCount, total: expandNavLayout.length })}
            </div>
          </div>
          <div className="maxexpand-layout-list">
            {expandNavLayout.map((item, idx) => {
              const isAlwaysVisible = EXPAND_ALWAYS_VISIBLE_TABS.has(item.id);
              return (
                <div
                  key={item.id}
                  className={`maxexpand-layout-item${dragOverIdx === idx ? ' maxexpand-layout-item--drag-over' : ''}${!item.visible ? ' maxexpand-layout-item--disabled' : ''}`}
                  draggable
                  onDragStart={() => handleDragStart(idx)}
                  onDragOver={(e) => handleDragOver(e, idx)}
                  onDragLeave={handleDragLeave}
                  onDrop={() => handleDrop(idx)}
                  onDragEnd={handleDragEnd}
                >
                  <img src={SvgIcon.DRAG} alt="" className="maxexpand-layout-item-handle-icon" />
                  <span className="maxexpand-layout-item-index">{idx + 1}</span>
                  <span className="maxexpand-layout-item-label">{getTabLabel(item.id)}</span>
                  <div className="maxexpand-layout-item-actions">
                    <button
                      className="maxexpand-layout-item-move-btn"
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveItem(idx, 'up')}
                      title={t('settings.app.expandLayout.moveUp', { defaultValue: 'Move Up' })}
                    >
                      <img src={SvgIcon.MOVE_UP} alt="" className="maxexpand-layout-item-btn-icon" />
                    </button>
                    <button
                      className="maxexpand-layout-item-move-btn"
                      type="button"
                      disabled={idx === expandNavLayout.length - 1}
                      onClick={() => moveItem(idx, 'down')}
                      title={t('settings.app.expandLayout.moveDown', { defaultValue: 'Move Down' })}
                    >
                      <img src={SvgIcon.MOVE_DOWN} alt="" className="maxexpand-layout-item-btn-icon" />
                    </button>
                    <button
                      className={`maxexpand-layout-item-toggle${item.visible ? ' maxexpand-layout-item-toggle--on' : ''}`}
                      type="button"
                      disabled={isAlwaysVisible}
                      onClick={() => toggleVisible(idx)}
                      title={isAlwaysVisible
                        ? getTabLabel(item.id)
                        : item.visible
                          ? t('settings.app.expandLayout.hideTab', { defaultValue: 'Hide this page' })
                          : t('settings.app.expandLayout.showTab', { defaultValue: 'Show this page' })
                      }
                    >
                      <img src={item.visible ? SvgIcon.VISIBLE : SvgIcon.INVISIBLE} alt="" className="maxexpand-layout-item-btn-icon" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
