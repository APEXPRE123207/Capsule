




export type SmtcTestStatus = 'loading' | 'success' | 'no-media';


export interface SmtcMediaMeta {
  title: string;
  artist: string;
  album: string;
  coverImage: string | null;
  dominantColor: [number, number, number];
  isPlaying: boolean;
  sourceAppId: string;
}


export interface UseSmtcTestReturn {
  status: SmtcTestStatus;
  meta: SmtcMediaMeta | null;
}
