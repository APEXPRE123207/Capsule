




export type RgbTuple = [number, number, number];


export interface WaveEffectProps {

  playing?: boolean;

  color?: string;

  accentColor?: RgbTuple;
}


export interface WaveGlContext {
  gl: WebGLRenderingContext;
  program: WebGLProgram;
  buffer: WebGLBuffer;
  posLoc: number;
  resLoc: WebGLUniformLocation | null;
  timeLoc: WebGLUniformLocation | null;
  bgColorLoc: WebGLUniformLocation | null;
  accentColorLoc: WebGLUniformLocation | null;
  startTime: number;
}
