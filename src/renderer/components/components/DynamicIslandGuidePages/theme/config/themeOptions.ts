



import type { ThemeMode } from '../../../../../utils/theme';
import { SvgIcon } from '../../../../../utils/SvgIcon';


export interface ThemeModeOption {

  value: ThemeMode;

  labelKey: string;

  icon: string;
}


export const THEME_MODE_OPTIONS: ThemeModeOption[] = [
  { value: 'dark', labelKey: 'guide.theme.dark', icon: SvgIcon.THEME_DARK },
  { value: 'light', labelKey: 'guide.theme.light', icon: SvgIcon.THEME_LIGHT },
  { value: 'system', labelKey: 'guide.theme.system', icon: SvgIcon.THEME_FOLLOW_SYSTEM },
];


export const OPACITY_MIN = 10;


export const OPACITY_MAX = 100;


export const OPACITY_DEFAULT = 100;
