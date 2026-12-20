




export interface KaraokeSyllable {

  start_offset_ms: number;

  duration_ms: number;

  text: string;
}


export interface KaraokeLine {

  time_ms: number;

  duration_ms: number;

  text: string;

  syllables: KaraokeSyllable[];

  instrumental?: boolean;
}
