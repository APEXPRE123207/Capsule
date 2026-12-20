

import { vi } from 'vitest';
import { ipc, resetStandalone, surface, values } from './standaloneIpcHarness';

export interface CliSnapshot {
  sessions: Array<{ id: string; phase: 'idle' | 'running' | 'waiting_permission' | 'completed'; pendingPermission?: { id: string } | null }>;
  events?: Array<{ id: string; eventName?: string }>;
}
type SnapshotListener = (snapshot: CliSnapshot | null | undefined) => void;
export let claude: SnapshotListener | null = null;
export let codex: SnapshotListener | null = null;
export const play = vi.fn(() => Promise.resolve());
export const audios: Array<{ src: string; volume: number; loop: boolean; preload: string; currentTime: number; play: typeof play }> = [];
export const cliIpc = {
  claudeCodeStatusGet: vi.fn(() => Promise.resolve<CliSnapshot | null>({ sessions: [] })),
  codexStatusGet: vi.fn(() => Promise.resolve<CliSnapshot | null>({ sessions: [] })),
  onClaudeCodeStatusUpdated: vi.fn((listener: SnapshotListener) => { claude = listener; return () => { claude = null; }; }),
  onCodexStatusUpdated: vi.fn((listener: SnapshotListener) => { codex = listener; return () => { codex = null; }; }),
  cliGlowShow: vi.fn(),
  expandWindowNotification: vi.fn(),
  disableMousePassthrough: vi.fn(),
};

function createAudio(src: string): HTMLAudioElement {
  const audio = { src, play, volume: 1, loop: false, preload: '', currentTime: 0 };
  audios.push(audio); return audio as unknown as HTMLAudioElement;
}

export function resetCliBoundary(): void {
  resetStandalone(); claude = null; codex = null;
  cliIpc.claudeCodeStatusGet.mockReset().mockResolvedValue({ sessions: [] });
  cliIpc.codexStatusGet.mockReset().mockResolvedValue({ sessions: [] });
  play.mockReset().mockResolvedValue(undefined);
  values.set('sound-volume-global', 0.5); values.set('sound-volume-effect', 0.4);
  vi.stubGlobal('window', Object.assign(surface, { api: { ...ipc, ...cliIpc }, localStorage: { setItem: vi.fn(), getItem: () => null } }));
  // eslint-disable-next-line prefer-arrow-callback
  vi.stubGlobal('Audio', function AudioBoundary(src: string) { return createAudio(src); });
}

export function snapshot(phase: CliSnapshot['sessions'][number]['phase'] = 'running', id = 'session'): CliSnapshot {
  return { sessions: [{ id, phase }] };
}
