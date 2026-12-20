

import { OverviewTab } from '../pages/OverviewTab';
import { PerformanceMonitorTab } from '../pages/PerformanceMonitorTab';
import { SongTab } from '../pages/SongTab';
import { ToolsTab } from '../pages/ToolsTab';
import { TranslationTab } from '../pages/TranslationTab';
import type { ReactElement } from 'react';
import type { ExpandedTabContentProps } from '../types/expandTypes';

export function ExpandedTabContent({ expandTab, slideDir, tabAnimation }: ExpandedTabContentProps): ReactElement {
  return (
    <div className="expand-tab-content" onClick={(e) => e.stopPropagation()}>
      <div className={`expand-tab-transition${tabAnimation && slideDir ? ` expand-tab-slide-${slideDir}` : ''}`} key={expandTab}>
        {expandTab === 'overview' && <OverviewTab />}
        {expandTab === 'song' && <SongTab />}
        {expandTab === 'tools' && <ToolsTab />}
        {expandTab === 'translation' && <TranslationTab />}
        {expandTab === 'performanceMonitor' && <PerformanceMonitorTab />}
      </div>
    </div>
  );
}
