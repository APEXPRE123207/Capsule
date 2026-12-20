




export type GuideStep = 'whitelist' | 'smtc' | 'theme' | 'shape' | 'lyricMode' | 'welcome';


export const GUIDE_STEP_INDEX: Record<GuideStep, number> = {
  whitelist: 0,
  smtc: 1,
  theme: 2,
  shape: 3,
  lyricMode: 4,
  welcome: 5,
};


export const GUIDE_STEP_TOTAL = Object.keys(GUIDE_STEP_INDEX).length;
