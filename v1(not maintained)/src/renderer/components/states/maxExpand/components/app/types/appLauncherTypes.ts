



import type { MaxExpandTab } from '../../../../../../store/types';


export interface MaxExpandAppLauncherProps {

  onSelectApp: (tab: MaxExpandTab) => void;

  transitionTab?: MaxExpandTab;

  interactive?: boolean;
}


export interface AppLauncherHoverOffset {

  x: number;

  y: number;
}


export interface AppLauncherPosition {

  x: number;

  y: number;

  width: number;
}


export interface AppLauncherExpansionPosition {

  x: number;

  y: number;

  width: number;
}
