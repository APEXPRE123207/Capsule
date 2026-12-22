

import { useTranslation } from 'react-i18next';
import { useSettingsAppearance } from './useSettingsAppearance';
import { useSettingsAppearanceEffects } from './useSettingsAppearanceEffects';
import { useSettingsBehavior } from './useSettingsBehavior';
import { useSettingsBehaviorEffects } from './useSettingsBehaviorEffects';
import { useSettingsConfigurationEffects } from './useSettingsConfigurationEffects';
import { useSettingsInitialEffects } from './useSettingsInitialEffects';
import { useSettingsMail } from './useSettingsMail';
import { useSettingsMusic } from './useSettingsMusic';
import { useSettingsNavigation } from './useSettingsNavigation';
import { useSettingsNetwork } from './useSettingsNetwork';
import { useSettingsPageEffects } from './useSettingsPageEffects';
import { useSettingsShortcuts } from './useSettingsShortcuts';
import { useSettingsStore } from './useSettingsStore';
import { useSettingsSyncEffects } from './useSettingsSyncEffects';
import { useSettingsWeather } from './useSettingsWeather';
import useUpdateSettingsState from './useUpdateSettingsState';

export function useSettingsTabController() {
  const { t } = useTranslation();
  const store = useSettingsStore();
  const navigation = useSettingsNavigation({ t });
  const appearance = useSettingsAppearance({ t, setNotification: store.setNotification });
  const music = useSettingsMusic({ t });
  const behavior = useSettingsBehavior();
  const network = useSettingsNetwork();
  const mail = useSettingsMail();
  const weather = useSettingsWeather({ t, fetchWeatherData: store.fetchWeatherData, networkTimeoutMs: network.networkTimeoutMs });
  const shortcuts = useSettingsShortcuts({ t });
  const state = {
    t,
    ...store,
    ...navigation,
    ...appearance,
    ...music,
    ...behavior,
    ...network,
    ...mail,
    ...weather,
    ...shortcuts,
  };

  useSettingsPageEffects(state);
  const update = useUpdateSettingsState({ t, isProUser: navigation.isProUser, sessionToken: navigation.sessionToken });
  const settings = { ...state, ...update };
  useSettingsInitialEffects(settings);
  useSettingsAppearanceEffects(settings);
  useSettingsSyncEffects(settings);
  useSettingsConfigurationEffects(settings);
  useSettingsBehaviorEffects(settings);

  return settings;
}
