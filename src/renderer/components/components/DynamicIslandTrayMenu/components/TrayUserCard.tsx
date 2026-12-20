

import { useState } from 'react';
import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';
import { SvgIcon } from '../../../../utils/SvgIcon';
import type { TrayUserSummary } from '../types';

interface TrayUserCardProps {

  user: TrayUserSummary;
}

export function TrayUserCard({ user }: TrayUserCardProps): ReactElement {
  const { t } = useTranslation();
  const [failedAvatar, setFailedAvatar] = useState<string | null>(null);
  const showAvatar = Boolean(user.avatar) && user.avatar !== failedAvatar;
  const name = user.loggedIn ? user.name : t('tray.notLoggedIn');
  const detail = !user.loggedIn
    ? t('tray.loginHint')
    : user.isPro && user.proExpireDate
      ? t('tray.proExpireAt', { date: user.proExpireDate })
      : user.email;

  return (
    <div className={`tray-user-card${user.isPro ? ' tray-user-card-pro' : ''}`}>
      <div className="tray-user-card-avatar">
        {showAvatar
          ? <img src={user.avatar ?? ''} alt={name} onError={() => setFailedAvatar(user.avatar)} />
          : <span className="tray-user-card-avatar-placeholder">{user.loggedIn ? name.slice(0, 1) : '?'}</span>}
      </div>
      <div className="tray-user-card-identity">
        <div className="tray-user-card-name">
          <span className="tray-user-card-name-text">{name}</span>
        </div>
        {detail && <div className="tray-user-card-detail">{detail}</div>}
      </div>
    </div>
  );
}
