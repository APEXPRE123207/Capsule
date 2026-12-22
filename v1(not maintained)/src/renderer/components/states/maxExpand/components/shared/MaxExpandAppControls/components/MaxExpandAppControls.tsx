

import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { SvgIcon } from '../../../../../../../utils/SvgIcon';
import { MAX_EXPAND_APPS } from '../../../app/config/appLauncherConfig';
import type { MouseEvent, ReactElement } from 'react';
import type { MaxExpandAppControlsProps } from '../types';

export default function MaxExpandAppControls({ activeTab, onBackToExpanded, onBackToLauncher }: MaxExpandAppControlsProps): ReactElement {
  const { t } = useTranslation();
  const appLabel = t(`maxExpand.nav.${activeTab}`);
  const backLabel = t('maxExpand.appMode.backToLauncher');
  const expandedLabel = t('maxExpand.appMode.backToExpanded');
  const handleBackToExpanded = useCallback((event: MouseEvent<HTMLButtonElement>): void => {
    event.stopPropagation();
    onBackToExpanded();
  }, [onBackToExpanded]);
  const handleBackToLauncher = useCallback((event: MouseEvent<HTMLButtonElement>): void => {
    event.stopPropagation();
    onBackToLauncher();
  }, [onBackToLauncher]);

  /* eslint-disable better-tailwindcss/no-unknown-classes */
  return (
    <nav className="max-expand-app-controls" aria-label={t('maxExpand.appMode.controls')}>
      <span className="max-expand-app-control" title={appLabel}>
        <img className="max-expand-app-control-icon-img" src={MAX_EXPAND_APPS[activeTab].icon} alt={appLabel} draggable={false} />
      </span>
      <div className="max-expand-app-control-actions">
        <button className="max-expand-app-control max-expand-app-back-button"
          type="button"
          title={expandedLabel}
          aria-label={expandedLabel}
          onClick={handleBackToExpanded}
        >
          <img className="max-expand-app-control-icon-img" src={SvgIcon.RETURN} alt="" draggable={false} />
        </button>
        <button className="max-expand-app-control max-expand-app-home-button"
          type="button"
          title={backLabel}
          aria-label={backLabel}
          onClick={handleBackToLauncher}
        >
          <img className="max-expand-app-control-icon-img" src={SvgIcon.APP} alt="" draggable={false} />
        </button>
        <button className="max-expand-app-control max-expand-app-quit-button"
          type="button"
          title="Quit Capsule"
          aria-label="Quit Capsule"
          onClick={(e) => { e.stopPropagation(); window.api.quitApp(); }}
        >
          <img className="max-expand-app-control-icon-img" src={SvgIcon.POWER_OFF} alt="" draggable={false} />
        </button>
      </div>
    </nav>
  );
  /* eslint-enable better-tailwindcss/no-unknown-classes */
}
