

import type { VersionInfo } from './types/VersionInfo';

export type { VersionInfo };

const IS_DEV_RENDERER = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
const VERSION_API_BASE = IS_DEV_RENDERER
  ? 'https://test.server.pyisland.com/api'
  : 'https://server.pyisland.com/api';

const UPDATE_COUNT_ENDPOINT = `${VERSION_API_BASE}/v1/version/update-count`;
const UPDATE_COUNT_APP_NAME = 'capsule';

export async function fetchVersion(): Promise<VersionInfo | null> {
  try {
    const res = await window.api.netFetch(`${VERSION_API_BASE}/v1/version?appName=capsule`, {
      method: 'GET',
      timeoutMs: 5000,
    });
    if (!res.ok) return null;
    const payload = JSON.parse(res.body) as { code?: number; data?: VersionInfo };
    if (payload?.code === 200 && payload.data && typeof payload.data.version === 'string') {
      return payload.data;
    }
    return null;
  } catch {
    return null;
  }
}

export async function reportUpdateDownloadCount(version: string): Promise<boolean> {
  const versionText = version.trim();
  if (!versionText) return false;
  try {
    const res = await window.api.netFetch(UPDATE_COUNT_ENDPOINT, {
      method: 'POST',
      timeoutMs: 5000,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        appName: UPDATE_COUNT_APP_NAME,
        version: versionText,
      }),
    });
    if (!res.ok) return false;
    const payload = JSON.parse(res.body) as { code?: number };
    return payload?.code === 200;
  } catch {
    return false;
  }
}
