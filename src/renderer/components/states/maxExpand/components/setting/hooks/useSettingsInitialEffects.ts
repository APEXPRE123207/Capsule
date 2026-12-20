

/**
 * @file useSettingsInitialEffects.ts
       
 */

import { useEffect } from 'react';
import { loadNetworkConfig, normalizeStaticAssetNode, saveNetworkConfig } from '../../../../../../store/utils/storage';
import {
  MAIL_ACCOUNTS_STORE_KEY,
  MAIL_CONFIG_STORE_KEY,
  MAIL_FETCH_LIMIT_STORE_KEY,
  generateMailAccountId,
  type MailAccountConfig,
} from '../config/settingsTabConfig';
import type { useSettingsMail } from './useSettingsMail';
import type { useSettingsNavigation } from './useSettingsNavigation';
import type { useSettingsNetwork } from './useSettingsNetwork';

interface SettingsInitialEffectsOptions {
  setNetworkTimeoutMs: ReturnType<typeof useSettingsNetwork>['setNetworkTimeoutMs'];
  setCustomTimeoutInput: ReturnType<typeof useSettingsNetwork>['setCustomTimeoutInput'];
  setStaticAssetNode: ReturnType<typeof useSettingsNetwork>['setStaticAssetNode'];
  isProUser: ReturnType<typeof useSettingsNavigation>['isProUser'];
  setMailAccounts: ReturnType<typeof useSettingsMail>['setMailAccounts'];
  setActiveMailAccountId: ReturnType<typeof useSettingsMail>['setActiveMailAccountId'];
  setMailConfigLoaded: ReturnType<typeof useSettingsMail>['setMailConfigLoaded'];
  mailConfigLoaded: ReturnType<typeof useSettingsMail>['mailConfigLoaded'];
  mailAccounts: ReturnType<typeof useSettingsMail>['mailAccounts'];
  setMailFetchLimit: ReturnType<typeof useSettingsMail>['setMailFetchLimit'];
  mailFetchLimit: ReturnType<typeof useSettingsMail>['mailFetchLimit'];
  staticAssetNode: ReturnType<typeof useSettingsNetwork>['staticAssetNode'];
  networkTimeoutMs: ReturnType<typeof useSettingsNetwork>['networkTimeoutMs'];
}

export function useSettingsInitialEffects(options: SettingsInitialEffectsOptions): void {
  const {
    setNetworkTimeoutMs,
    setCustomTimeoutInput,
    setStaticAssetNode,
    isProUser,
    setMailAccounts,
    setActiveMailAccountId,
    setMailConfigLoaded,
    mailConfigLoaded,
    mailAccounts,
    setMailFetchLimit,
    mailFetchLimit,
    staticAssetNode,
    networkTimeoutMs,
  } = options;

  useEffect(() => {
    const cfg = loadNetworkConfig();
    setNetworkTimeoutMs(cfg.timeoutMs);
    setCustomTimeoutInput(String(cfg.timeoutMs / 1000));
    setStaticAssetNode(normalizeStaticAssetNode(cfg.staticAssetNode, isProUser));
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const accountsRaw = await window.api.storeRead(MAIL_ACCOUNTS_STORE_KEY);
        if (cancelled) return;
        if (Array.isArray(accountsRaw) && accountsRaw.length > 0) {
          const loaded = (accountsRaw as Partial<MailAccountConfig>[]).map((raw) => ({
            id: typeof raw.id === 'string' && raw.id ? raw.id : generateMailAccountId(),
            label: typeof raw.label === 'string' ? raw.label : '',
            emailAddress: typeof raw.emailAddress === 'string' ? raw.emailAddress : '',
            imapHost: typeof raw.imapHost === 'string' ? raw.imapHost : '',
            imapPort: typeof raw.imapPort === 'string' ? raw.imapPort : '993',
            imapSecure: typeof raw.imapSecure === 'boolean' ? raw.imapSecure : true,
            authUser: typeof raw.authUser === 'string' ? raw.authUser : '',
            authSecret: typeof raw.authSecret === 'string' ? raw.authSecret : '',
          }));
          setMailAccounts(loaded);
          setActiveMailAccountId(loaded[0].id);
          setMailConfigLoaded(true);
          return;
        }
        const legacyRaw = await window.api.storeRead(MAIL_CONFIG_STORE_KEY);
        if (cancelled) return;
        if (legacyRaw && typeof legacyRaw === 'object' && !Array.isArray(legacyRaw)) {
          const legacy = legacyRaw as Record<string, unknown>;
          if (typeof legacy.imapHost === 'string' && legacy.imapHost.trim()) {
            const migrated: MailAccountConfig = {
              id: generateMailAccountId(),
              label: typeof legacy.emailAddress === 'string' ? legacy.emailAddress : '',
              emailAddress: typeof legacy.emailAddress === 'string' ? legacy.emailAddress : '',
              imapHost: typeof legacy.imapHost === 'string' ? legacy.imapHost : '',
              imapPort: typeof legacy.imapPort === 'string' ? legacy.imapPort : '993',
              imapSecure: typeof legacy.imapSecure === 'boolean' ? legacy.imapSecure : true,
              authUser: typeof legacy.authUser === 'string' ? legacy.authUser : '',
              authSecret: typeof legacy.authSecret === 'string' ? legacy.authSecret : '',
            };
            setMailAccounts([migrated]);
            setActiveMailAccountId(migrated.id);
            setMailConfigLoaded(true);
            return;
          }
        }
      } catch { /* ignore */ }
      if (!cancelled) setMailConfigLoaded(true);
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!mailConfigLoaded) return;
    window.api.storeWrite(MAIL_ACCOUNTS_STORE_KEY, mailAccounts).catch(() => { });
  }, [mailConfigLoaded, mailAccounts]);

  useEffect(() => {
    window.api.storeRead(MAIL_FETCH_LIMIT_STORE_KEY).then((value) => {
      if (typeof value === 'number' && value >= 1 && value <= 30) setMailFetchLimit(value);
    }).catch(() => { });
  }, []);

  useEffect(() => {
    if (!mailConfigLoaded) return;
    window.api.storeWrite(MAIL_FETCH_LIMIT_STORE_KEY, mailFetchLimit).catch(() => { });
  }, [mailConfigLoaded, mailFetchLimit]);

  useEffect(() => {
    const normalized = normalizeStaticAssetNode(staticAssetNode, isProUser);
    if (normalized === staticAssetNode) {
      return;
    }
    setStaticAssetNode(normalized);
    saveNetworkConfig({ timeoutMs: networkTimeoutMs, staticAssetNode: normalized });
  }, [isProUser, staticAssetNode, networkTimeoutMs]);
}
