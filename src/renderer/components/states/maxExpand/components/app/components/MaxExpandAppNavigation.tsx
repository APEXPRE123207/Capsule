

import MaxExpandAppControls from '../../shared/MaxExpandAppControls';
import { useAppNavigationTransition } from '../hooks/useAppNavigationTransition';
import MaxExpandAppLauncher from './MaxExpandAppLauncher';
import type { ReactElement, ReactNode } from 'react';
import type { MaxExpandTab } from '../../../../../../store/types';

interface MaxExpandAppNavigationProps {
  activeTab: MaxExpandTab;
  launcherVisible: boolean;
  animationEnabled: boolean;
  contentActive: boolean;
  onSelectApp: (tab: MaxExpandTab) => void;
  onBackToExpanded: () => void;
  onBackToLauncher: () => void;
  children: ReactNode;
}

export default function MaxExpandAppNavigation({
  activeTab, launcherVisible, animationEnabled, contentActive, onSelectApp, onBackToExpanded, onBackToLauncher, children,
}: MaxExpandAppNavigationProps): ReactElement {
  const { stageRef, launcherRef, applicationRef, transition, selectApp, backToLauncher } = useAppNavigationTransition({
    activeTab, launcherVisible, animationEnabled, contentActive, onSelectApp, onBackToLauncher,
  });
  const transitioning = transition !== null;

  return (
    <div className="max-expand-app-stage" ref={stageRef}
      data-launcher-visible={launcherVisible}
      data-transition={transition?.direction}
    >
      <div className="max-expand-app-launcher-layer" ref={launcherRef}
        inert={!launcherVisible || transitioning}
        aria-hidden={!launcherVisible || transitioning}
      >
        <MaxExpandAppLauncher onSelectApp={selectApp} transitionTab={transition?.tab}
          interactive={launcherVisible && !transitioning && contentActive}
        />
      </div>
      {!launcherVisible && (
        <div className="max-expand-app-application-layer" ref={applicationRef} inert={transitioning}>
          <div className="max-expand-tab-transition" key={activeTab}>{children}</div>
          <MaxExpandAppControls activeTab={activeTab} onBackToExpanded={onBackToExpanded} onBackToLauncher={backToLauncher} />
        </div>
      )}
    </div>
  );
}
