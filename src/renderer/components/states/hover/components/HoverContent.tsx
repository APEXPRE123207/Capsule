



import type { ReactElement } from 'react';
import type { HoverContentProps } from '../types';
import { useHover } from '../hooks/useHover';
import { HoverForm } from './HoverForm';
import '../../../../styles/hover/hover.css';


export function HoverContent(props: HoverContentProps): ReactElement {
  const hover = useHover(props);
  return (
    <HoverForm
      fullTimeStr={hover.fullTimeStr}
      lunarStr={hover.lunarStr}
      t={hover.t}
      hoverTab={hover.hoverTab}
      setHoverTab={hover.setHoverTab}
      setExpanded={hover.setExpanded}
      contentRef={hover.contentRef}
      getDotLabel={hover.getDotLabel}
    />
  );
}
