



import type { IslandShapeMode } from '../../../../../store/types';


export interface ShapeModeOption {

  value: IslandShapeMode;

  labelKey: string;

  descKey: string;
}


export const SHAPE_MODE_OPTIONS: ShapeModeOption[] = [
  { value: 'notch', labelKey: 'guide.shape.notch', descKey: 'guide.shape.notchDesc' },
  { value: 'pill', labelKey: 'guide.shape.pill', descKey: 'guide.shape.pillDesc' },
];
