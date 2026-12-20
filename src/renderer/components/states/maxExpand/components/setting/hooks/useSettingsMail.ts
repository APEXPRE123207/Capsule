

import { useState } from 'react';
import { type MailAccountConfig } from '../config/settingsTabConfig';

export function useSettingsMail() {
  const [mailAccounts, setMailAccounts] = useState<MailAccountConfig[]>([]);
  const [activeMailAccountId, setActiveMailAccountId] = useState<string>('');
  const [mailConfigLoaded, setMailConfigLoaded] = useState(false);
  const [mailFetchLimit, setMailFetchLimit] = useState<number>(10);

  return {
    mailAccounts,
    setMailAccounts,
    activeMailAccountId,
    setActiveMailAccountId,
    mailConfigLoaded,
    setMailConfigLoaded,
    mailFetchLimit,
    setMailFetchLimit,
  };
}
