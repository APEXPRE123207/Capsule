

import { useTranslation } from 'react-i18next';
import { getNavLabel } from '../utils/getNavLabel';
import type { ReactElement } from 'react';
import type { ExpandedNavDotsProps } from '../types/expandTypes';

export function ExpandedNavDots({ navDots, expandTab, onNavDotClick }: ExpandedNavDotsProps): ReactElement {
  const { t } = useTranslation();
  return (
    <div className="expand-nav-dots" onClick={(e) => e.stopPropagation()}>
      {navDots.map((tab) => (
        <button
          key={tab}
          className={`expand-nav-dot ${expandTab === tab ? 'active' : ''}`}
          onClick={() => onNavDotClick(tab)}
          title={getNavLabel(tab, t)}
          aria-label={t('expanded.nav.switchToPage', { defaultValue: 'Switch to {{label}} page', label: getNavLabel(tab, t) })}
        />
      ))}
    </div>
  );
}
