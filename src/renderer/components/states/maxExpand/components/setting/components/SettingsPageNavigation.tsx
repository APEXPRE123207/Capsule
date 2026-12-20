

import { type ReactElement } from 'react';
import { SvgIcon } from '../../../../../../utils/SvgIcon';

interface SettingsPageNavigationProps<PageKey extends string> {
  activePage: PageKey;
  expanded: boolean;
  pages: readonly PageKey[];
  pageLabels: Record<PageKey, string>;
  navigationLabel: string;
  onSelectPage: (page: PageKey) => void;
}

interface SettingsPageNavigationToggleProps {
  expanded: boolean;
  label: string;
  onToggle: () => void;
}

export function SettingsPageNavigationToggle({
  expanded,
  label,
  onToggle,
}: SettingsPageNavigationToggleProps): ReactElement {
  return (
    <button
      className="settings-page-navigation-toggle"
      type="button"
      title={label}
      aria-label={label}
      aria-expanded={expanded}
      onClick={onToggle}
    >
      <img
        className="settings-page-navigation-toggle-icon"
        src={expanded ? SvgIcon.EXPAND : SvgIcon.COLLAPSE}
        alt=""
        aria-hidden="true"
      />
    </button>
  );
}

export function SettingsPageNavigation<PageKey extends string>({
  activePage,
  expanded,
  pages,
  pageLabels,
  navigationLabel,
  onSelectPage,
}: SettingsPageNavigationProps<PageKey>): ReactElement {
  return (
    <nav
      className={`settings-page-navigation${expanded ? ' expanded' : ''}`}
      aria-label={navigationLabel}
      aria-hidden={!expanded}
    >
      {expanded && (
        <div className="settings-page-navigation-menu">
          {pages.map((page) => (
            <button
              key={page}
              className={`settings-page-navigation-item${activePage === page ? ' active' : ''}`}
              type="button"
              onClick={() => onSelectPage(page)}
              aria-current={activePage === page ? 'page' : undefined}
            >
              {pageLabels[page]}
            </button>
          ))}
        </div>
      )}
    </nav>
  );
}