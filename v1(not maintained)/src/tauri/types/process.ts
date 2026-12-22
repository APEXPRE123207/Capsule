




export interface RunningProcessInfo {
  name: string;
  iconDataUrl: string | null;
}


export interface RunningWindowInfo {
  id: string;
  title: string;
  processName: string;
  processPath: string | null;
  processId: number | null;
  iconDataUrl: string | null;
}
