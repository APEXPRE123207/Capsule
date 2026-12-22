




export interface ClaudeCodeHookEventDetailItem {
  label: string;
  value: string;
}


export interface ClaudeCodeHookEvent {
  id: string;
  eventName: string;
  kind: 'session' | 'message' | 'tool' | 'permission' | 'notification' | 'completed' | 'unknown';
  sessionId: string;
  cwd: string | null;
  transcriptPath: string | null;
  summary: string;
  detail: string | null;
  detailItems: ClaudeCodeHookEventDetailItem[];

  detailProvider?: 'claude' | 'codex';

  detailRevision?: number;

  detailSource?: { offset: number; bytes: number };
  toolName: string | null;
  toolInputPreview: string | null;
  createdAt: number;
  raw: Record<string, unknown>;
}


export interface ClaudeCodeSessionSnapshot {
  id: string;
  title: string;
  phase: 'idle' | 'running' | 'waiting_permission' | 'completed';
  cwd: string | null;
  transcriptPath: string | null;
  lastSummary: string;
  lastEventAt: number;
  pendingPermission: ClaudeCodeHookEvent | null;
  events: ClaudeCodeHookEvent[];
}


export interface ClaudeCodeStatusSnapshot {

  revision?: number;
  enabled: boolean;
  receiverRunning: boolean;
  receiverUrl: string | null;
  settingsPath: string;
  hookScriptPath: string;
  sessions: ClaudeCodeSessionSnapshot[];
  events: ClaudeCodeHookEvent[];
  heatmap: Record<string, { session: number; tool: number; prompt: number }>;
  updatedAt: number;
}


export interface ClaudeCodeHookMutationResult {
  ok: boolean;
  message: string;
  snapshot: ClaudeCodeStatusSnapshot;
}


export interface CliDetailPage {
  text: string;
  offset: number;
  nextOffset: number | null;
  totalBytes: number;
}
