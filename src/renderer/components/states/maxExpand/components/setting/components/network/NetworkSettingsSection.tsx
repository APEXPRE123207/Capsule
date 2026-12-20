/*
 * eIsland - A sleek, Apple Dynamic Island inspired floating widget for Windows, built with Electron.
 * https://github.com/JNTMTMTM/eIsland
 *
 * Copyright (C) 2026 JNTMTMTM
 * Copyright (C) 2026 pyisland.com
 *
 * Original author: JNTMTMTM[](https://github.com/JNTMTMTM)
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 */

/**
 * @file NetworkSettingsSection.tsx
 * @description 设置页面 - 网络配置区块
 * @author 鸡哥
 */

import { useState } from 'react';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import type { NetworkSettingsPageKey } from '../../utils/settingsConfig';
import type { StaticAssetNode } from '../../../../../../../store/utils/storage';
import { SvgIcon } from '../../../../../../../utils/SvgIcon';
import { SettingsPageNavigation, SettingsPageNavigationToggle } from '../SettingsPageNavigation';

interface UpdateSourceOption {
  key: string;
  label: string;
  proOnly?: boolean;
}

interface NetworkSettingsSectionProps {
  isProUser: boolean;
  networkTimeoutMs: number;
  customTimeoutInput: string;
  staticAssetNode: StaticAssetNode;
  networkTimeoutOptions: Array<{ label: string; value: number }>;
  staticAssetNodeOptions: Array<{ label: string; value: StaticAssetNode; proOnly?: boolean }>;
  setNetworkTimeoutMs: (v: number) => void;
  setCustomTimeoutInput: (v: string) => void;
  setStaticAssetNode: (v: StaticAssetNode) => void;
  saveNetworkConfig: (config: { timeoutMs: number; staticAssetNode?: StaticAssetNode }) => void;
  currentNetworkSettingsPageLabel: string;
  networkSettingsPage: NetworkSettingsPageKey;
  networkSettingsPages: NetworkSettingsPageKey[];
  networkSettingsPageLabels: Record<NetworkSettingsPageKey, string>;
  setNetworkSettingsPage: (page: NetworkSettingsPageKey) => void;
  updateSource: string;
  updateSources: UpdateSourceOption[];
  onUpdateSourceChange: (value: string) => void;
}

/**
 * 渲染网络设置区块
 * @param props - 网络配置参数
 * @returns 网络设置区域
 */
export function NetworkSettingsSection(props: NetworkSettingsSectionProps): ReactElement {
  const { t } = useTranslation();
  const [pageNavigationExpanded, setPageNavigationExpanded] = useState(false);
  const {
    isProUser,
    networkTimeoutMs,
    customTimeoutInput,
    staticAssetNode,
    networkTimeoutOptions,
    staticAssetNodeOptions,
    setNetworkTimeoutMs,
    setCustomTimeoutInput,
    setStaticAssetNode,
    saveNetworkConfig,
    currentNetworkSettingsPageLabel,
    networkSettingsPage,
    networkSettingsPages,
    networkSettingsPageLabels,
    setNetworkSettingsPage,
    updateSource,
    updateSources,
    onUpdateSourceChange,
  } = props;

  const timeoutOptionKeyMap: Record<number, string> = {
    5000: 'settings.network.timeout.options.ms5000',
    10000: 'settings.network.timeout.options.ms10000',
    15000: 'settings.network.timeout.options.ms15000',
    20000: 'settings.network.timeout.options.ms20000',
    30000: 'settings.network.timeout.options.ms30000',
  };

  const isCustomTimeout = networkTimeoutOptions.every((o) => o.value !== networkTimeoutMs);

  /** 静态资源节点对应的图标映射 */
  const staticAssetNodeIconMap: Record<string, string> = {
    'r2': SvgIcon.NETWORK,
    'cos': SvgIcon.NETWORK,
    'oss': SvgIcon.NETWORK,
  };

  /** 更新源对应的图标映射 */
  const updateSourceIconMap: Record<string, string> = {
    'cloudflare-r2': SvgIcon.NETWORK,
    'esa-cdn': SvgIcon.NETWORK,
    'tencent-cos': SvgIcon.NETWORK,
    'aliyun-oss': SvgIcon.NETWORK,
    'github': SvgIcon.GITHUB,
  };

  return (
    <div className="max-expand-settings-section">
      <div className="max-expand-settings-title settings-app-title-line">
        <span>{t('settings.labels.network', { defaultValue: '网络配置' })}</span>
        <span className="settings-app-title-sub">- {currentNetworkSettingsPageLabel}</span>
        <SettingsPageNavigationToggle
          expanded={pageNavigationExpanded}
          label={t(pageNavigationExpanded ? 'settings.navigation.collapse' : 'settings.navigation.expand')}
          onToggle={() => setPageNavigationExpanded((current) => !current)}
        />
      </div>

      <div className="settings-app-pages-layout settings-network-pages-layout">
        <div className="settings-app-page-main">
          <div className="settings-cards">
            <div className="settings-card">
              <div className="settings-card-header">
                <div className="settings-card-title">{t('settings.network.timeout.title', { defaultValue: 'Request Timeout' })}</div>
                <div className="settings-card-subtitle">{t('settings.network.timeout.hint', { defaultValue: 'Maximum wait time for network requests.' })}</div>
              </div>

              <div className="settings-card-subgroup">
                <div className="settings-card-subgroup-title">{t('settings.network.timeout.presetTitle', { defaultValue: 'Presets' })}</div>
                <div className="settings-lyrics-source-options">
                  {networkTimeoutOptions.map((opt) => (
                    <button
                      key={opt.value}
                      className={`settings-lyrics-source-btn ${networkTimeoutMs === opt.value ? 'active' : ''}`}
                      type="button"
                      onClick={() => {
                        setNetworkTimeoutMs(opt.value);
                        setCustomTimeoutInput(String(opt.value / 1000));
                        saveNetworkConfig({ timeoutMs: opt.value, staticAssetNode });
                      }}
                    >
                      {t(timeoutOptionKeyMap[opt.value] || '', { defaultValue: opt.label })}
                    </button>
                  ))}
                </div>
              </div>

              <div className="settings-card-subgroup">
                <div className="settings-card-subgroup-title">{t('settings.network.timeout.customTitle', { defaultValue: 'Custom Seconds' })}</div>
                <div className="settings-music-hint">{t('settings.network.timeout.customHint', { defaultValue: 'Enter seconds between 1 and 120.' })}</div>
                <div className={`settings-network-custom${isCustomTimeout ? ' active' : ''}`}>
                  <input
                    className="settings-network-custom-input"
                    type="number"
                    min="1"
                    max="120"
                    value={customTimeoutInput}
                    onChange={(e) => setCustomTimeoutInput(e.target.value)}
                    onBlur={() => {
                      const sec = parseFloat(customTimeoutInput);
                      if (Number.isFinite(sec) && sec >= 1 && sec <= 120) {
                        const ms = Math.round(sec * 1000);
                        setNetworkTimeoutMs(ms);
                        saveNetworkConfig({ timeoutMs: ms, staticAssetNode });
                      } else {
                        setCustomTimeoutInput(String(networkTimeoutMs / 1000));
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
                    }}
                  />
                  <span className="settings-network-custom-unit">{t('settings.network.timeout.unitSecond', { defaultValue: 's' })}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <SettingsPageNavigation
          activePage={networkSettingsPage}
          expanded={pageNavigationExpanded}
          pages={networkSettingsPages}
          pageLabels={networkSettingsPageLabels}
          navigationLabel={t('settings.network.pagination')}
          onSelectPage={setNetworkSettingsPage}
        />
      </div>
    </div>
  );
}
