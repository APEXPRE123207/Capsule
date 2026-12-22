

import type { ReactElement } from 'react';
import '../styles/tray-menu-skeleton.css';

const ROW_GROUPS = [['show', 'hide', 'top'], ['log', 'restart'], ['quit']];

export function TrayMenuSkeleton(): ReactElement {
  return (
    <div className="tray-skeleton" aria-hidden="true">
      <div className="tray-skeleton-card tray-skeleton-user">
        <span className="tray-skeleton-block tray-skeleton-avatar" />
        <span className="tray-skeleton-lines">
          <span className="tray-skeleton-block tray-skeleton-line" />
          <span className="tray-skeleton-block tray-skeleton-line tray-skeleton-line-short" />
        </span>
      </div>
      <div className="tray-skeleton-card tray-skeleton-music">
        <div className="tray-skeleton-music-main">
          <span className="tray-skeleton-block tray-skeleton-cover" />
          <span className="tray-skeleton-lines">
            <span className="tray-skeleton-block tray-skeleton-line" />
            <span className="tray-skeleton-block tray-skeleton-line tray-skeleton-line-short" />
          </span>
          <span className="tray-skeleton-controls">
            <span className="tray-skeleton-block tray-skeleton-button" />
            <span className="tray-skeleton-block tray-skeleton-button" />
            <span className="tray-skeleton-block tray-skeleton-button" />
          </span>
        </div>
        <span className="tray-skeleton-block tray-skeleton-seek" />
      </div>
      <div className="tray-skeleton-list">
        {ROW_GROUPS.flatMap((group, index) => [
          ...(index > 0 ? [<div key={`separator-${group[0]}`} className="tray-skeleton-separator" />] : []),
          ...group.map((id) => (
            <div key={id} className="tray-skeleton-row">
              <span className="tray-skeleton-block tray-skeleton-row-bar" />
            </div>
          )),
        ])}
      </div>
    </div>
  );
}
