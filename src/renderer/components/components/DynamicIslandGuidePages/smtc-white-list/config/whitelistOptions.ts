



import { PlayerIcon } from '../../../../../utils/SvgIcon/player-icon';
import { YOUTUBE_MUSIC_PWA_SOURCE_ID } from '../../../../../utils/musicWhitelist';


export interface WhitelistOption {

  value: string;

  labelKey: string;

  icon: string;

  defaultSelected: boolean;
}


export const WHITELIST_OPTIONS: WhitelistOption[] = [
  { value: 'QQMusic.exe', labelKey: 'guide.whitelist.qqmusic', icon: PlayerIcon.QQMUSIC, defaultSelected: true },
  { value: 'cloudmusic.exe', labelKey: 'guide.whitelist.netease', icon: PlayerIcon.NETEASE, defaultSelected: true },
  { value: '汽水音乐', labelKey: 'guide.whitelist.sodamusic', icon: PlayerIcon.SODAMUSIC, defaultSelected: true },
  { value: 'kugou', labelKey: 'guide.whitelist.kugou', icon: PlayerIcon.KUGOU, defaultSelected: true },
  { value: 'AppleMusic.exe', labelKey: 'guide.whitelist.applemusic', icon: PlayerIcon.APPLE_MUSIC, defaultSelected: false },
  { value: 'Spotify.exe', labelKey: 'guide.whitelist.spotify', icon: PlayerIcon.SPOTIFY, defaultSelected: false },
  { value: 'com.github.th-ch.youtube-music', labelKey: 'guide.whitelist.ytmusic', icon: PlayerIcon.YOUTUBE_MUSIC, defaultSelected: false },
  { value: YOUTUBE_MUSIC_PWA_SOURCE_ID, labelKey: 'guide.whitelist.ytmusicPwa', icon: PlayerIcon.YOUTUBE_MUSIC, defaultSelected: false },
];
