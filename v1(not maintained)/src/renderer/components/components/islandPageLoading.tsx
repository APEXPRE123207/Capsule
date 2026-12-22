

/* eslint-disable better-tailwindcss/no-unknown-classes */

import type { ReactElement } from 'react';
import '../../styles/settings/modules/settings-layout.css';

interface IslandPageLoadingProps {
  title: string;
  description: string;
  performanceModeEnabled: boolean;
}

export default function IslandPageLoading({ title, description, performanceModeEnabled }: IslandPageLoadingProps): ReactElement | null {
  if (!performanceModeEnabled) return null;
  return (
    <div className="max-expand-tab-loading" role="status" aria-live="polite">
      <span className="max-expand-tab-loading-spinner" aria-hidden="true" />
      <span className="max-expand-tab-loading-text">
        <span>{title}</span>
        <span className="max-expand-tab-loading-description">{description}</span>
      </span>
    </div>
  );
}

/* eslint-enable better-tailwindcss/no-unknown-classes */
