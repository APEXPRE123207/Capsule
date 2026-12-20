

import { TOOLBOX_SIDEBAR_ITEMS } from '../config/toolboxSidebarConfig';
import type { ReactElement } from 'react';
import type { ToolboxNavigationProps } from '../types';

export function ToolboxSidebar({ t, navigation }: ToolboxNavigationProps): ReactElement {
  const { activeSidebar, setActiveSidebar } = navigation;
  return (
    <div className="max-expand-settings-sidebar">
      {TOOLBOX_SIDEBAR_ITEMS.map((item) => (
        <button
          key={item.key}
          className={`max-expand-settings-sidebar-item ${activeSidebar === item.key ? 'active' : ''}`}
          onClick={() => setActiveSidebar(item.key)}
          type="button"
        >
          <span className="sidebar-dot" />
          {item.sidebarLabelKey
            ? t(item.sidebarLabelKey, { defaultValue: t(item.labelKey) })
            : t(item.labelKey)}
        </button>
      ))}
    </div>
  );
}
