

/**
 * @file useClaudeCliSessionStatus.ts
       
 */

import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { playNotificationSoundOnce } from '../../utils/audio/notificationSound';
import { readEffectiveAudioVolume } from '../../utils/audio/volume';
import useIslandStore from '../../store/isLandStore';
import type { CliProvider } from '../../store/types';
import { AgentIcon } from '../../utils/SvgIcon';

interface CliStatusSnapshot {
  sessions: Array<{ id: string; phase: string; pendingPermission?: { id: string } | null }>;
  events?: Array<{ id: string; eventName?: string }>;
}

interface ProviderTracker {
  initialized: boolean;
  sessionIds: Set<string>;
  topEventId: string | null;
  permissionIds: Set<string>;
}

const createProviderTracker = (): ProviderTracker => ({
  initialized: false,
  sessionIds: new Set(),
  topEventId: null,
  permissionIds: new Set(),
});

export function useClaudeCliSessionStatus(): {
  hasActiveSessionRef: React.MutableRefObject<boolean>;
} {
  const { t } = useTranslation();
  const hasActiveSessionRef = useRef(false);
  const activeByProviderRef = useRef<Record<CliProvider, boolean>>({ claude: false, codex: false });
  const trackersRef = useRef<Record<CliProvider, ProviderTracker>>({
    claude: createProviderTracker(),
    codex: createProviderTracker(),
  });

  useEffect(() => {
    let cancelled = false;

    const applySnapshot = (provider: CliProvider, snapshot: CliStatusSnapshot | null | undefined): void => {
      if (cancelled || !snapshot) return;
      const tracker = trackersRef.current[provider];
      const sessionIds = new Set(snapshot.sessions.map((session) => session.id));
      activeByProviderRef.current[provider] = snapshot.sessions.some((session) => session.phase !== 'completed');
      hasActiveSessionRef.current = Object.values(activeByProviderRef.current).some(Boolean);

      const pendingIds = new Set<string>(
        snapshot.sessions
          .filter((session) => session.phase === 'waiting_permission' && session.pendingPermission?.id)
          .map((session) => session.pendingPermission!.id),
      );
      const topEvent = snapshot.events?.[0];
      const topEventId = topEvent?.id ?? null;
      const isSessionStartEvent = /^sessionstart$/i.test(topEvent?.eventName ?? '');
      const hasNewSessionId = [...sessionIds].some((id) => !tracker.sessionIds.has(id));

      if (tracker.initialized) {
        [...pendingIds].some((id) => {
          if (tracker.permissionIds.has(id)) return false;
          playNotificationSoundOnce();
          const store = useIslandStore.getState();
          const launcherVisible = store.maxExpandAppModeEnabled && store.maxExpandLauncherVisible;
          const inCliView = store.state === 'cli' || (store.state === 'maxExpand' && !launcherVisible && store.maxExpandTab === 'cli');
          if (!inCliView) {
            store.setCliProvider(provider);
            store.setCli();
          }
          return true;
        });

        const hasNewSessionStart = Boolean(topEventId && topEventId !== tracker.topEventId && isSessionStartEvent);
        if (hasNewSessionId || hasNewSessionStart) {
          const store = useIslandStore.getState();
          const launcherVisible = store.maxExpandAppModeEnabled && store.maxExpandLauncherVisible;
          const inCliView = store.state === 'cli' || (store.state === 'maxExpand' && !launcherVisible && store.maxExpandTab === 'cli');
          if (!inCliView) {
            void (async () => {
              const targetVolume = await readEffectiveAudioVolume('effect').catch(() => 1);
              const triggerSound = new Audio('../audio/AGENT.wav');
              triggerSound.volume = targetVolume;
              void triggerSound.play().catch(() => {
                triggerSound.src = './public/audio/AGENT.wav';
                triggerSound.volume = targetVolume;
                void triggerSound.play().catch(() => { });
              });
            })();
            void window.api?.cliGlowShow?.();
            store.setNotification({
              title: provider === 'codex' ? 'Codex' : 'Claude Code',
              body: t('notification.cliSessionDetected.body', {
                provider: provider === 'codex' ? 'Codex' : 'Claude Code',
              }),
              icon: provider === 'codex' ? AgentIcon.CODEX : AgentIcon.CLAUDE_KB,
              type: 'cli-session-detected',
              cliProvider: provider,
            });
          }
        }
      }

      tracker.initialized = true;
      tracker.sessionIds = sessionIds;
      tracker.permissionIds = pendingIds;
      tracker.topEventId = topEventId;
    };

    const applyClaudeSnapshot = (snapshot: CliStatusSnapshot | null | undefined): void => applySnapshot('claude', snapshot);
    const applyCodexSnapshot = (snapshot: CliStatusSnapshot | null | undefined): void => applySnapshot('codex', snapshot);

    window.api?.claudeCodeStatusGet?.().then(applyClaudeSnapshot).catch(() => { });
    window.api?.codexStatusGet?.().then(applyCodexSnapshot).catch(() => { });
    const unsubscribeClaude = window.api?.onClaudeCodeStatusUpdated?.(applyClaudeSnapshot);
    const unsubscribeCodex = window.api?.onCodexStatusUpdated?.(applyCodexSnapshot);

    return () => {
      cancelled = true;
      unsubscribeClaude?.();
      unsubscribeCodex?.();
    };
  }, [t]);

  return { hasActiveSessionRef };
}
