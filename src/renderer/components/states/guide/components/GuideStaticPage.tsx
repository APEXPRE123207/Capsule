

import type { ReactElement } from 'react';
import type { TFunction } from 'i18next';
import { SvgIcon } from '../../../../utils/SvgIcon';

interface GuideTip {
  text: string;
}

interface GuideStaticPageData {
  icon?: string;
  imageSrc?: string;
  actionPrompt?: 'auth';
  title: string;
  desc: string;
  tips?: GuideTip[];
}

interface GuideStaticPageProps {
  page: number;
  current: GuideStaticPageData;
  t: TFunction;
  onAuthLogin: () => void;
  onAuthRegister: () => void;
}

export function GuideStaticPage({
  page,
  current,
  t,
  onAuthLogin,
  onAuthRegister,
}: GuideStaticPageProps): ReactElement {
  return (
    <div className={`guide-page${page === 0 ? ' guide-page-welcome' : ''}${current.actionPrompt === 'auth' ? ' guide-page-auth' : ''}`} key={page}>
      <div className="guide-hero">
        {current.imageSrc
          ? <img className="guide-page-logo" src={current.imageSrc} alt="" aria-hidden="true" />
          : current.actionPrompt === 'auth'
            ? <img className="guide-page-auth-icon" src={SvgIcon.USER} alt="" aria-hidden="true" />
            : <div className="guide-page-icon" aria-hidden="true">{current.icon}</div>
        }
        <div className="guide-title">{current.title}</div>
      </div>
      <div className="guide-desc">{current.desc}</div>

      {current.tips && (
        <div className="guide-tips" aria-label={t('guide.tipsAria', { defaultValue: 'Key points' })}>
          {current.tips.map((tip, i) => (
            <div className="guide-tip" key={i}>
              <span className="guide-tip-text">{tip.text}</span>
            </div>
          ))}
        </div>
      )}

      {current.actionPrompt === 'auth' && (
        <div className="guide-auth-actions">
          <button
            type="button"
            className="guide-btn guide-btn-primary"
            onClick={onAuthLogin}
          >
            {t('guide.actions.loginNow', { defaultValue: 'Log In Now' })}
          </button>
          <button
            type="button"
            className="guide-btn guide-btn-secondary"
            onClick={onAuthRegister}
          >
            {t('guide.actions.registerNow', { defaultValue: 'Register Now' })}
          </button>
        </div>
      )}
    </div>
  );
}
