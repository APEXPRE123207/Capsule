




export interface TimeTabProps {

  fullTimeStr: string;

  lunarStr: string;
}


export interface ActionButtonsProps {

  hideIcon?: string;

  powerOffIcon?: string;
}


export type HoverScreenshotMode = 'region' | 'display';


export type TimePanelMode = 'countdown' | 'brightness' | 'volume';


export type TimerState = 'idle' | 'running' | 'paused';
