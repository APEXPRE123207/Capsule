

import type { ReactElement, WheelEvent } from 'react';
import { SvgIcon } from '../../../../utils/SvgIcon';

interface DisplayCard {
  iconSrc: string;
  title: string;
  desc: string;
}

interface GuideInteractivePageProps {
  page: number;
  cards: DisplayCard[];
  cardIndex: number;
  hint: string;
  animDir: 'up' | 'down';
  onWheel: (event: WheelEvent) => void;
  renderMini: (safeIndex: number) => ReactElement;
}

export function GuideInteractivePage({
  page,
  cards,
  cardIndex,
  hint,
  animDir,
  onWheel,
  renderMini,
}: GuideInteractivePageProps): ReactElement | null {
  if (cards.length === 0) return null;
  const normalizedIdx = Number.isNaN(cardIndex) ? 0 : Math.floor(cardIndex);
  const safeIdx = Math.max(0, Math.min(normalizedIdx, cards.length - 1));
  const card = cards[safeIdx];

  return (
    <div className="guide-page guide-page-interactive" key={`page-${page}`}>
      <div className="guide-interact-zone" onWheel={onWheel}>
        <span className="guide-interact-hint">{hint}</span>
        <div className="guide-interact-dots">
          {cards.map((_, i) => (
            <span
              key={i}
              className={`guide-interact-dot${safeIdx === i ? ' active' : ''}`}
            />
          ))}
        </div>
      </div>

      <div
        className={`guide-interact-card ${animDir === 'down' ? 'guide-slide-up' : 'guide-slide-down'}`}
        key={`card-${safeIdx}`}
      >
        <div className="guide-interact-card-text">
          <img className={`guide-interact-icon${card.iconSrc === SvgIcon.POMODORO ? ' no-invert' : ''}`} src={card.iconSrc} alt="" aria-hidden="true" />
          <div className="guide-title">{card.title}</div>
          <div className="guide-desc">{card.desc}</div>
        </div>
        {renderMini(safeIdx)}
      </div>
    </div>
  );
}
