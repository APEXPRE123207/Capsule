




export interface SearchCandidate {

  id: string;

  mid?: string;

  title: string;

  artists: string[];

  album: string;

  durationMs?: number;
}


export interface ScoreInput {
  title: string;
  artist: string;
  album?: string;
  durationMs?: number;
}
