

import type { ReactElement } from 'react';
import type { TFunction } from 'i18next';

interface GuideFooterProps {
  t: TFunction;
  page: number;
  isLast: boolean;
  pageCount: number;
  onSelectPage: (index: number) => void;
  onFinish: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export function GuideFooter({
  t,
  page,
  isLast,
  pageCount,
  onSelectPage,
  onFinish,
  onPrev,
  onNext,
}: GuideFooterProps): ReactElement {
  return (
    <div className="guide-footer">
      <div className="guide-nav-dots">
        {Array.from({ length: pageCount }).map((_, i) => (
          <button
            type="button"
            key={i}
            className={`guide-nav-dot ${page === i ? 'active' : ''}`}
            onClick={() => onSelectPage(i)}
            aria-label={t('guide.nav.pageAria', { defaultValue: 'Page {{index}}', index: i + 1 })}
          />
        ))}
      </div>

      <div className="guide-actions">
        {!isLast && (
          <button type="button" className="guide-btn guide-btn-secondary" onClick={onFinish}>
            {t('guide.actions.skip', { defaultValue: 'Skip Guide' })}
          </button>
        )}

        {page > 0 && (
          <button type="button" className="guide-btn guide-btn-secondary" onClick={onPrev}>
            {t('guide.actions.prev')}
          </button>
        )}

        <button type="button" className="guide-btn guide-btn-primary" onClick={onNext}>
          {isLast ? t('guide.actions.start') : t('guide.actions.next')}
        </button>
      </div>
    </div>
  );
}
