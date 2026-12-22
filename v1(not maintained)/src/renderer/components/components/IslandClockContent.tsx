



import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import useIslandStore from '../../store/isLandStore';
import { useIslandTimeStrings } from '../hooks/useIslandTimeStrings';
import { IdleContent } from '../states/idle';
import type { IdleContentProps } from '../states/idle/config/idleConfig';
import { HoverContent } from '../states/hover';


export function IdleClockContent(props: Omit<IdleContentProps, 'timeStr' | 'dayStr'>): ReactElement {
  const { t, i18n } = useTranslation();
  const { timeStr, dayStr } = useIslandTimeStrings({ t, language: i18n.resolvedLanguage, precision: 'minute' });
  return <IdleContent timeStr={timeStr} dayStr={dayStr} weather={props.weather}
    timerState={props.timerState} remainingSeconds={props.remainingSeconds}
    pomodoroRunning={props.pomodoroRunning} pomodoroRemaining={props.pomodoroRemaining} />;
}


export function HoverClockContent(): ReactElement {
  const { t, i18n } = useTranslation();
  const hoverTab = useIslandStore((store) => store.hoverTab);
  const { fullTimeStr, lunarStr } = useIslandTimeStrings({ t, language: i18n.resolvedLanguage, enabled: hoverTab === 'time' });
  return <HoverContent fullTimeStr={fullTimeStr} lunarStr={lunarStr} />;
}
