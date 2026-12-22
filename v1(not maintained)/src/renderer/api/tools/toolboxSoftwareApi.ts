



import type { ToolboxSoftwareItem } from './types/ToolboxSoftwareItem';

export type { ToolboxSoftwareItem };

const IS_DEV_RENDERER = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

const TOOLBOX_API_BASE = IS_DEV_RENDERER
  ? 'https://test.server.pyisland.com/api'
  : 'https://server.pyisland.com/api';

export async function fetchToolboxSoftwareList(): Promise<ToolboxSoftwareItem[]> {
  try {
    const response = await window.api.netFetch(`${TOOLBOX_API_BASE}/v1/toolbox/software/list`, {
      method: 'GET',
      timeoutMs: 8000,
    });
    if (!response?.ok) return [];

    const payload = JSON.parse(response.body) as { code?: number; data?: ToolboxSoftwareItem[] };
    if (payload?.code === 200 && Array.isArray(payload.data)) {
      return payload.data;
    }
    return [];
  } catch {
    return [];
  }
}
