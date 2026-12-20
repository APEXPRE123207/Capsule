



import type { TFunction } from 'i18next';
import type { ToolboxNavigationState } from './toolboxTypes';


export interface ToolboxNavigationProps {
  t: TFunction;
  navigation: ToolboxNavigationState;
}


export interface ToolboxPanelProps extends ToolboxNavigationProps {
  onSoftwareFeedbackNavigate: () => void;
}
