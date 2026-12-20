



import type { CliProvider } from '../../../../store/types';


export interface UrlFavoriteItem {
  id: number;
  url: string;
  title: string;
  note: string;
  createdAt: number;
}


export type UpdateSourceKey = 'cloudflare-r2' | 'esa-cdn' | 'tencent-cos' | 'aliyun-oss' | 'github';


export interface DownloadProgressData {
  percent: number;
  transferred: number;
  total: number;
  bytesPerSecond: number;
}


export interface NotificationContentProps {

  title: string;

  body: string;

  icon?: string;

  type?: 'default' | 'source-switch' | 'update-available' | 'update-downloading' | 'update-ready' | 'weather-alert-startup' | 'clipboard-url' | 'restart-required' | 'external-agent-active' | 'external-agent-stopped' | 'cli-session-detected';

  cliProvider?: CliProvider;

  agentName?: string;

  sourceAppId?: string;

  updateVersion?: string;

  updateSourceLabel?: string;

  weatherAlertTime?: string;

  startupUpdateSource?: UpdateSourceKey;

  startupUpdateResolvedUrl?: string;

  urls?: string[];

  breakReminderItemId?: string;
}
