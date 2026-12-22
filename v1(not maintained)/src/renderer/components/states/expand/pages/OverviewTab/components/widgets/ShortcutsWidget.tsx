



import { useShallow } from 'zustand/react/shallow';
import type { DragEvent, ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import useIslandStore from '../../../../../../../store/slices';
import type { AppShortcut } from '../../utils/overviewUtils';

interface ShortcutsWidgetProps {
  apps: AppShortcut[];
  dragIndex: number | null;
  dragOverIndex: number | null;
  onOpenApp: (path: string) => void;
  onDragStart: (event: DragEvent, index: number) => void;
  onDragOver: (event: DragEvent, index: number) => void;
  onDrop: (event: DragEvent, index: number) => void;
  onDragEnd: () => void;
}


export function ShortcutsWidget({
  apps,
  dragIndex,
  dragOverIndex,
  onOpenApp,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}: ShortcutsWidgetProps): ReactElement {
  const { t } = useTranslation();
  const { setExpandTab } = useIslandStore(useShallow((store) => ({
    setExpandTab: store.setExpandTab,
  })));

  return (
    <div className="ov-dash-apps-wrap">
      <div className="ov-dash-apps-header">
        <span className="ov-dash-apps-title clickable" onClick={() => setExpandTab('tools')} title={t('overview.shortcuts.editTitle', { defaultValue: 'Edit quick launch' })}>{t('overview.shortcuts.title', { defaultValue: 'Quick Launch' })}</span>
        <span className="ov-dash-apps-count">{t('overview.shortcuts.count', { defaultValue: '{{count}} items', count: apps.length })}</span>
      </div>
      <div className="ov-dash-apps">
        {apps.length === 0 && (
          <div className="ov-dash-apps-empty">{t('overview.shortcuts.emptyHint', { defaultValue: 'Add apps in Tools' })}</div>
        )}
        {apps.map((app, index) => (
          <div
            key={app.id}
            className={`ov-dash-app-item ${dragOverIndex === index ? 'drag-over' : ''} ${dragIndex === index ? 'dragging' : ''}`}
            onClick={() => onOpenApp(app.path)}
            title={app.name}
            draggable
            onDragStart={(event) => onDragStart(event, index)}
            onDragOver={(event) => onDragOver(event, index)}
            onDrop={(event) => onDrop(event, index)}
            onDragEnd={onDragEnd}
          >
            {app.iconBase64 ? (
              <img className="ov-dash-app-icon" src={`data:image/png;base64,${app.iconBase64}`} alt={app.name} />
            ) : (
              <div className="ov-dash-app-icon-placeholder">📂</div>
            )}
            <span className="ov-dash-app-name">{app.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
