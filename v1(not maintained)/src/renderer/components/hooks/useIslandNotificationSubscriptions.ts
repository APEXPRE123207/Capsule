

/**
 * @file useIslandNotificationSubscriptions.ts
       
 */

import { useEffect, useRef, useState } from 'react';
import useIslandStore from '../../store/isLandStore';
import type { NotificationData } from '../../store/types';
import { SvgIcon } from '../../utils/SvgIcon';
import { fetchVersion, reportUpdateDownloadCount } from '../../api/update/versionApi';
import { getWebsiteFaviconUrl, getWebsiteHostname } from '../../api/site/siteMetaApi';
import { CLIPBOARD_URL_SUPPRESS_IN_FAVORITES_KEY, UPDATE_SOURCE_STORE_KEY, getUpdateSourceLabel } from '../config/dynamicIslandConfig';

const AGENT_NOTIFICATION_ENABLED_STORE_KEY = 'agent-notification-enabled';

interface UseIslandNotificationSubscriptionsOptions {
  language: string | undefined;
  t: (key: string, options?: Record<string, unknown>) => string;
  setNotificationRef: React.MutableRefObject<(data: NotificationData) => void>;
}

export function useIslandNotificationSubscriptions(options: UseIslandNotificationSubscriptionsOptions): void {
  const { language, t, setNotificationRef } = options;
  const updateNotifiedRef = useRef(false);
  const [agentNotificationEnabled, setAgentNotificationEnabled] = useState<boolean>(false);

  useEffect(() => {
    let cancelled = false;
    window.api.storeRead(AGENT_NOTIFICATION_ENABLED_STORE_KEY).then((value) => {
      if (cancelled) return;
      if (typeof value === 'boolean') setAgentNotificationEnabled(value);
    }).catch(() => { });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const unsubSwitch = window.api?.onSourceSwitchRequest((data) => {
      setNotificationRef.current({
        title: t('notification.sourceSwitch.title', { defaultValue: 'Other playback source detected' }),
        body: `${data.title} - ${data.artist} (${data.sourceAppId})`,
        icon: SvgIcon.MUSIC,
        type: 'source-switch',
        sourceAppId: data.sourceAppId,
      });
    });
    return () => {
      unsubSwitch?.();
    };
  }, [language, t, setNotificationRef]);

  useEffect(() => {
    const unsubAvailable = window.api?.onUpdaterAvailable?.((data) => {
      if (updateNotifiedRef.current) return;
      updateNotifiedRef.current = true;
      Promise.all([
        fetchVersion().catch(() => null),
        window.api?.storeRead?.(UPDATE_SOURCE_STORE_KEY).catch(() => null),
      ]).then(([info, source]) => {
        const desc = (info?.description ?? '').trim();
        const updateSourceLabel = getUpdateSourceLabel(source);
        setNotificationRef.current({
          title: t('notification.update.availableTitle', { defaultValue: 'New version available' }),
          body: desc || t('notification.update.availableBody', { defaultValue: 'Download now?' }),
          icon: SvgIcon.UPDATE,
          type: 'update-available',
          updateVersion: data.version,
          updateSourceLabel,
        });
      });
    });
    return () => {
      unsubAvailable?.();
    };
  }, [language, t, setNotificationRef]);

  useEffect(() => {
    const unsubUpdate = window.api?.onUpdaterDownloaded?.((data) => {
      reportUpdateDownloadCount(data.version).catch(() => { });
      setNotificationRef.current({
        title: t('notification.update.readyTitle', { defaultValue: 'Update ready' }),
        body: t('notification.update.readyBody', {
          defaultValue: 'Version v{{version}} has been downloaded. Install now?',
          version: data.version,
        }),
        icon: SvgIcon.UPDATE,
        type: 'update-ready',
        updateVersion: data.version,
      });
    });
    return () => {
      unsubUpdate?.();
    };
  }, [language, t, setNotificationRef]);

  useEffect(() => {
    if (!agentNotificationEnabled) return;
    const unsubAgent = window.api?.onExternalAgentStarted?.((data) => {
      const joined = data.agentNames.join(', ');
      setNotificationRef.current({
        title: t('notification.externalAgent.title', { defaultValue: 'Desktop Agent Detected', agentName: joined }),
        body: t('notification.externalAgent.body', { defaultValue: '{{agentName}} started working', agentName: joined }),
        icon: SvgIcon.CODING,
        type: 'external-agent-active',
        agentName: joined,
      });
    });
    return () => {
      unsubAgent?.();
    };
  }, [agentNotificationEnabled, language, t, setNotificationRef]);

  useEffect(() => {
    if (!agentNotificationEnabled) return;
    const unsubAgentStopped = window.api?.onExternalAgentStopped?.((data) => {
      const joined = data.agentNames.join(', ');
      setNotificationRef.current({
        title: t('notification.externalAgent.stoppedTitle', { defaultValue: 'Desktop Agent Closed', agentName: joined }),
        body: t('notification.externalAgent.stoppedBody', { defaultValue: '{{agentName}} stopped working', agentName: joined }),
        icon: SvgIcon.CODING,
        type: 'external-agent-stopped',
        agentName: joined,
      });
    });
    return () => {
      unsubAgentStopped?.();
    };
  }, [agentNotificationEnabled, language, t, setNotificationRef]);

  useEffect(() => {
    const unsubClipboard = window.api?.onClipboardUrlsDetected?.(({ urls, title }) => {
      let suppressInFavorites = true;
      try {
        const raw = localStorage.getItem(CLIPBOARD_URL_SUPPRESS_IN_FAVORITES_KEY);
        if (raw === '0') suppressInFavorites = false;
        if (raw === '1') suppressInFavorites = true;
      } catch {
        // noop
      }

      const store = useIslandStore.getState();
      const appVisible = store.state === 'maxExpand' && !(store.maxExpandAppModeEnabled && store.maxExpandLauncherVisible);
      const isToolboxTab = appVisible && store.maxExpandTab === 'toolbox';
      const isSettingTab = appVisible && store.maxExpandTab === 'settings';
      if (isToolboxTab || isSettingTab) return;
      if (
        suppressInFavorites
        && appVisible
        && (store.maxExpandTab === 'urlFavorites' || store.maxExpandTab === 'clipboardHistory' || store.maxExpandTab === 'aiChat')
      ) return;

      const faviconUrl = getWebsiteFaviconUrl(urls[0]);
      const hostname = getWebsiteHostname(urls[0]);
      setNotificationRef.current({
        title: t('notification.clipboard.detectedTitle', { defaultValue: 'Link detected' }),
        body: title || hostname || urls[0],
        icon: faviconUrl || SvgIcon.LINK,
        type: 'clipboard-url',
        urls,
      });
    });
    return () => {
      unsubClipboard?.();
    };
  }, [language, t, setNotificationRef]);
}
