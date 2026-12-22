



import type { RefObject } from 'react';
import type { MaxExpandTab } from '../../../../../../store/types';
import type { AppLauncherPosition } from './appLauncherTypes';


export interface AppTransitionIcon {
  left: number;
  top: number;
  width: number;
  height: number;
}


export interface AppNavigationTransition {
  direction: 'open' | 'close';
  tab: MaxExpandTab;
  icon: AppTransitionIcon;
}


export interface TransitionItem {

  circle: HTMLElement;

  visual: HTMLElement;

  position: AppLauncherPosition;

  circleTransform: string;

  visualTransform: string;
}


export interface TransitionRun {

  transition: AppNavigationTransition;

  stageWidth: number;

  stageHeight: number;

  items: TransitionItem[];

  activeIndex: number;

  animations: Animation[];

  timer: number | null;

  settled: boolean;
}


export interface UseAppNavigationTransitionOptions {
  activeTab: MaxExpandTab;
  launcherVisible: boolean;
  animationEnabled: boolean;
  contentActive: boolean;
  onSelectApp: (tab: MaxExpandTab) => void;
  onBackToLauncher: () => void;
}


export interface UseAppNavigationTransitionResult {
  stageRef: RefObject<HTMLDivElement | null>;
  launcherRef: RefObject<HTMLDivElement | null>;
  applicationRef: RefObject<HTMLDivElement | null>;
  transition: AppNavigationTransition | null;
  selectApp: (tab: MaxExpandTab) => void;
  backToLauncher: () => void;
}
