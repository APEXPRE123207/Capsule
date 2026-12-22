




export interface ExtensionStatus {

  id: string;

  name: string;

  description: string;

  availableVersion: string;

  installedVersion: string | null;

  isInstalled: boolean;

  requiredRestart: boolean;
}


export interface ExtensionProgressData {

  id: string;

  progress: number;

  transferred: number;

  total: number;
}
