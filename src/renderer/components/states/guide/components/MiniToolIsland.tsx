

/**
 * @file MiniToolIsland.tsx
       
 */

import React, { useEffect, useState } from 'react';
import { SvgIcon } from '../../../../utils/SvgIcon';
import i18n from '../../../../i18n';
import type { MiniToolDemo } from '../config/guideContentConfig';

export function MiniToolIsland({ demo }: { demo: MiniToolDemo }): React.ReactElement {
  const tr = (key: string, fallback: string, options?: Record<string, unknown>): string => i18n.t(key, { defaultValue: fallback, ...(options ?? {}) });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const renderContent = () => {
    switch (demo) {

      case 'todo': {
        const items: { text: string; priority?: string; pColor?: string; done?: boolean }[] = [
          { text: tr('guide.mini.tool.todo.items.design', 'Finish UI mockups'), priority: 'P0', pColor: '#ff5252' },
          { text: tr('guide.mini.tool.todo.items.weeklyReport', 'Send weekly update'), priority: 'P1', pColor: '#ffab40' },
          { text: tr('guide.mini.tool.todo.items.notes', 'Organize notes'), priority: 'P2', pColor: '#69c0ff' },
        ];
        return (
          <div className="mt-todo">
            <div className="mt-todo-header">
              <span className="mt-todo-title">{tr('guide.mini.tool.todo.title', 'Tasks')}</span>
              <span className="mt-todo-stats">
                <span className="mt-todo-stat done">✓ {tick % 4}</span>
                <span className="mt-todo-stat undone">○ {3 - (tick % 4)}</span>
              </span>
            </div>
            <div className="mt-todo-list">
              {items.map((item, i) => {
                const checked = tick % 4 > i;
                return (
                  <div key={i} className={`mt-todo-item${checked ? ' done' : ''}`}>
                    <span className="mt-todo-check">{checked ? '✓' : '○'}</span>
                    <span className="mt-todo-text">{item.text}</span>
                    {item.priority && (
                      <span className="mt-todo-badge" style={{ background: item.pColor }}>{item.priority}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      }

      case 'ai':
        return (
          <div className="mt-chat">
            <div className="mt-chat-header">{tr('guide.mini.tool.ai.title', 'Chat')}</div>
            <div className="mt-chat-messages">
              <div className="mt-chat-bubble user">{tr('guide.mini.tool.ai.hello', 'Hello')}</div>
              <div className="mt-chat-bubble ai">
                <span className="mt-chat-dot" />
                <span className="mt-chat-dot" />
                <span className="mt-chat-dot" />
              </div>
            </div>
          </div>
        );

      case 'timer': {
        const days = 42 - (tick % 30);
        return (
          <div className="mt-countdown">
            <div className="mt-cd-card">
              <div className="mt-cd-overlay" />
              <div className="mt-cd-content">
                <span className="mt-cd-badge">{tr('guide.mini.tool.timer.badge', 'Countdown')}</span>
                <span className="mt-cd-name">{tr('guide.mini.tool.timer.name', 'Launch Day')}</span>
                <div className="mt-cd-bottom">
                  <span className="mt-cd-date">2026-05-01</span>
                  <span className="mt-cd-days" style={{ color: '#69c0ff' }}>
                    {days > 0
                      ? tr('guide.mini.tool.timer.days', '{{days}}d', { days })
                      : tr('guide.mini.tool.timer.expired', 'Expired')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        );
      }

      case 'pomodoro': {
        const total = 25 * 60;
        const remaining = total - (tick % total);
        const progress = 1 - remaining / total;
        const r = 16;
        const circ = 2 * Math.PI * r;
        const offset = circ * (1 - progress);
        const mm = String(Math.floor(remaining / 60)).padStart(2, '0');
        const ss = String(remaining % 60).padStart(2, '0');
        const phaseColor = '#ff6b6b';
        return (
          <div className="mt-pomo">
            <div className="mt-pomo-ring-wrap">
              <svg className="mt-pomo-ring" viewBox="0 0 36 36">
                <circle className="mt-pomo-ring-bg" cx="18" cy="18" r={r} />
                <circle
                  className="mt-pomo-ring-progress"
                  cx="18" cy="18" r={r}
                  style={{ stroke: phaseColor, strokeDasharray: circ, strokeDashoffset: offset }}
                />
              </svg>
              <div className="mt-pomo-inner">
                <span className="mt-pomo-time">{mm}:{ss}</span>
                <span className="mt-pomo-phase" style={{ color: phaseColor }}>{tr('guide.mini.tool.pomodoro.focusing', 'Focus')}</span>
              </div>
            </div>
            <div className="mt-pomo-info">
              <img src={SvgIcon.POMODORO} alt="" className="mt-pomo-icon" />
              <span className="mt-pomo-count">× 0</span>
            </div>
          </div>
        );
      }
    }
  };

  return (
    <div className="mini-island-wrapper">
      <div className="mini-marquee-frame marquee-active">
        <div className="mini-island mini-tool-expanded">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}
