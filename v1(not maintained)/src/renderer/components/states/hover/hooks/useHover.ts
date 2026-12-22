



import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import useIslandStore from '../../../../store/slices';
import type { HoverTab } from '../../../../store/types';
import { NAV_DOTS } from '../config/hoverConfig';
import type { HoverContentProps } from '../types';
import { navigationWheelStepper } from '../../../../utils/wheelStep';


export function useHover(props: HoverContentProps) {
  const { t } = useTranslation();
  const hoverTab = useIslandStore((store) => store.hoverTab);
  const setHoverTab = useIslandStore((store) => store.setHoverTab);
  const setExpanded = useIslandStore((store) => store.setExpanded);
  const contentRef = useRef<HTMLDivElement>(null);

  const getDotLabel = (tab: HoverTab): string => t(`hover.nav.${tab}`, {
    defaultValue: tab === 'time' ? 'Tools' : tab === 'lyrics' ? 'Music' : tab === 'weather' ? 'Weather' : 'Expand',
  });

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent): void => {
      const target = e.target as HTMLElement;
      if (hoverTab === 'time' && target.closest('.timer-inputs')) return;
      e.preventDefault();
      const step = navigationWheelStepper.consume(e);
      if (step === 0) return;
      const currentIndex = NAV_DOTS.findIndex(d => d === hoverTab);
      const nextTab = NAV_DOTS[(currentIndex + step + NAV_DOTS.length) % NAV_DOTS.length];
      if (nextTab === 'expand') {
        setExpanded();
        return;
      }
      setHoverTab(nextTab);
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [hoverTab, setHoverTab, setExpanded]);

  return {
    ...props,
    t,
    hoverTab,
    setHoverTab,
    setExpanded,
    contentRef,
    getDotLabel,
  };
}
