



import type { ReactNode } from 'react';


export interface SmtcStepProps {

  onNext: () => void;

  onPrev: () => void;
}


export interface MarqueeTextProps {
  children: ReactNode;
  className?: string;
}
