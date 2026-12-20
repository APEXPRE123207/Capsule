




export interface LyricModeOption {

  value: boolean;

  labelKey: string;

  descKey: string;
}


export const LYRIC_MODE_OPTIONS: LyricModeOption[] = [
  { value: false, labelKey: 'guide.lyricMode.normal', descKey: 'guide.lyricMode.normalDesc' },
  { value: true, labelKey: 'guide.lyricMode.karaoke', descKey: 'guide.lyricMode.karaokeDesc' },
];
