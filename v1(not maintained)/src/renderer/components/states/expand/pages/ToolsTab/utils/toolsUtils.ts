

const LAUNCHABLE_EXTENSION = /\.(exe|lnk)$/i;

export function isLaunchablePath(filePath: string): boolean {
  return LAUNCHABLE_EXTENSION.test(filePath);
}

export function getAppNameFromPath(filePath: string): string {
  return filePath.split('\\').pop()?.replace(LAUNCHABLE_EXTENSION, '') || '';
}
