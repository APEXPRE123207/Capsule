



import type { RefObject } from 'react';
import type { ExpandTab } from '../../../../store/types';


export type NavDotId = ExpandTab | 'maxExpand';


export type ExpandSlideDirection = 'left' | 'right' | null;


export type ExpandStartupMode = 'integrated' | 'standalone';


export type ExpandLoadingTab = Exclude<ExpandTab, 'hover'>;


export interface UseExpandedContentReturn {
  expandTab: ExpandTab;
  contentRef: RefObject<HTMLDivElement | null>;
  slideDir: ExpandSlideDirection;
  tabAnimation: boolean;
  navDots: NavDotId[];
  handleNavDotClick: (tab: NavDotId) => void;
}


export interface UseExpandedTransitionLoadingReturn {
  activeTab: ExpandLoadingTab;
  performanceModeEnabled: boolean;
}


export interface ExpandedTabContentProps {
  expandTab: ExpandTab;
  slideDir: ExpandSlideDirection;
  tabAnimation: boolean;
}


export interface ExpandedNavDotsProps {
  navDots: NavDotId[];
  expandTab: ExpandTab;
  onNavDotClick: (tab: NavDotId) => void;
}
