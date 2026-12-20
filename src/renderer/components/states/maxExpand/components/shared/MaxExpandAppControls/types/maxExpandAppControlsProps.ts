



import type { MaxExpandTab } from '../../../../../../../store/types';


export interface MaxExpandAppControlsProps {
  activeTab: MaxExpandTab;
  onBackToExpanded: () => void;
  onBackToLauncher: () => void;
}
