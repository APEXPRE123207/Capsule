

/**
 * @file MaxExpandAppLauncher.tsx
       
 */

import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { APP_LAUNCHER_DRAG_SCALE, APP_LAUNCHER_HOLD_RING_OUTSET, APP_LAUNCHER_LONG_PRESS_MS, MAX_EXPAND_APPS } from '../config/appLauncherConfig';
import useAppLauncherDrag from '../hooks/useAppLauncherDrag';
import useAppLauncherLayout from '../hooks/useAppLauncherLayout';
import { getAppLauncherHoverOffsets } from '../utils/appLauncherHover';
import type { CSSProperties, FocusEvent, MouseEvent, PointerEvent, ReactElement } from 'react';
import type { MaxExpandTab } from '../../../../../../store/types';
import type { AppLauncherHoverOffset, MaxExpandAppLauncherProps } from '../types/appLauncherTypes';

export default function MaxExpandAppLauncher({ onSelectApp, transitionTab, interactive = true }: MaxExpandAppLauncherProps): ReactElement {
  const { t } = useTranslation();
  const gridRef = useRef<HTMLDivElement>(null);
  const hideZoneRef = useRef<HTMLDivElement>(null);
  const hoveredAppRef = useRef<MaxExpandTab | null>(null);
  const focusedAppRef = useRef<MaxExpandTab | null>(null);
  const [activeApp, setActiveApp] = useState<MaxExpandTab | null>(null);
  const [offsets, setOffsets] = useState<AppLauncherHoverOffset[]>([]);
  const { tabs, ready, saving, saveFailed, moveApp, hideApp } = useAppLauncherLayout();
  const { pressedTab, drag, onPointerDown, onPointerMove, onPointerUp, cancelDrag, consumeClick } = useAppLauncherDrag(
    gridRef, interactive && !transitionTab && ready, moveApp, hideZoneRef, hideApp,
  );
  const dragging = drag !== null;

  useLayoutEffect(() => {
    const grid = gridRef.current;

    if (!grid || transitionTab) return;
    if (!activeApp || dragging) {
      setOffsets([]);
      return;
    }
    const updateOffsets = (): void => {
      const buttons = Array.from(grid.querySelectorAll<HTMLButtonElement>(':scope > button'));

      const positions = buttons.map((button) => ({
        x: button.offsetLeft + button.offsetWidth / 2,
        y: button.offsetTop + button.offsetHeight / 2,
        width: button.offsetWidth,
      }));
      setOffsets(getAppLauncherHoverOffsets(positions, tabs.indexOf(activeApp)));
    };
    updateOffsets();
    const observer = new ResizeObserver(updateOffsets);
    observer.observe(grid);
    return () => observer.disconnect();
  }, [activeApp, transitionTab, dragging, tabs]);

  const handlePointerEnter = useCallback((event: PointerEvent<HTMLButtonElement>): void => {
    if (event.pointerType === 'touch') return;
    hoveredAppRef.current = event.currentTarget.dataset.app as MaxExpandTab;
    setActiveApp(hoveredAppRef.current);
  }, []);

  const handlePointerLeave = useCallback((): void => {
    hoveredAppRef.current = null;
    setActiveApp(focusedAppRef.current);
  }, []);

  const handleFocus = useCallback((event: FocusEvent<HTMLButtonElement>): void => {
    if (!event.currentTarget.matches(':focus-visible')) return;
    focusedAppRef.current = event.currentTarget.dataset.app as MaxExpandTab;
    setActiveApp(hoveredAppRef.current ?? focusedAppRef.current);
  }, []);

  const handleBlur = useCallback((): void => {
    focusedAppRef.current = null;
    setActiveApp(hoveredAppRef.current);
  }, []);

  const handleSelectApp = useCallback((event: MouseEvent<HTMLButtonElement>): void => {
    if (consumeClick(event.detail === 0)) {
      event.preventDefault();
      return;
    }
    onSelectApp(event.currentTarget.dataset.app as MaxExpandTab);
  }, [consumeClick, onSelectApp]);

  return (
    <section className="max-expand-app-launcher" data-dragging={dragging || undefined}
      data-saving={saving || undefined}
      aria-label={t('maxExpand.appMode.title')}
    >
      <div className="max-expand-app-launcher-scroll">
        <div className="max-expand-app-launcher-grid" ref={gridRef}>
          {tabs.map((tab, index) => {
            const { icon } = MAX_EXPAND_APPS[tab];
            const label = t(`maxExpand.nav.${tab}`);
            const hoverOffset = dragging ? drag.offsets[index] : offsets[index];
            const itemOffset = drag?.tab === tab ? drag : hoverOffset;

            return (
              <button className={`max-expand-app-launcher-item${activeApp === tab ? ' is-active' : ''}`}
                key={tab}
                data-app={tab}
                data-transition-active={transitionTab === tab || undefined}
                data-drag-source={drag?.tab === tab || undefined}
                data-hide-target={drag?.tab === tab && drag.hideTarget || undefined}
                data-hold-complete={pressedTab === tab && drag?.tab === tab || undefined}
                type="button"
                title={label}
                aria-label={label}
                style={{
                  '--max-expand-app-hold-duration': `${APP_LAUNCHER_LONG_PRESS_MS}ms`,
                  '--max-expand-app-drag-scale': APP_LAUNCHER_DRAG_SCALE,
                  '--max-expand-app-hold-outset': `${APP_LAUNCHER_HOLD_RING_OUTSET}px`,
                  '--max-expand-app-offset-x': `${itemOffset?.x ?? 0}px`,
                  '--max-expand-app-offset-y': `${itemOffset?.y ?? 0}px`,
                } as CSSProperties}
                onClick={handleSelectApp}
                onPointerEnter={handlePointerEnter}
                onPointerLeave={handlePointerLeave}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={cancelDrag}
                onLostPointerCapture={cancelDrag}
                onFocus={handleFocus}
                onBlur={handleBlur}
              >
                <span className="max-expand-app-launcher-visual">
                  <span className="max-expand-app-launcher-circle">
                    <img className="max-expand-app-icon-img" src={icon} alt="" draggable={false} />
                    {pressedTab === tab && (
                      <svg className="max-expand-app-hold-progress" viewBox="0 0 72 72" aria-hidden="true">
                        <circle className="max-expand-app-hold-track" cx="36" cy="36" r="34" />
                        <circle className="max-expand-app-hold-fill" cx="36" cy="36" r="34" pathLength="100" />
                      </svg>
                    )}
                  </span>
                  <span className="max-expand-app-launcher-label">{label}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="max-expand-app-hide-zone" ref={hideZoneRef}
        data-visible={dragging || undefined}
        data-active={drag?.hideTarget || undefined}
        role={dragging ? 'status' : undefined}
        aria-hidden={!dragging}
      >
        {t(drag?.hideTarget ? 'maxExpand.appMode.releaseToHide' : 'maxExpand.appMode.dragToHide')}
      </div>
      {saveFailed && (
        <p className="max-expand-app-launcher-error" role="status">
          {t('maxExpand.appMode.saveLayoutFailed')}
        </p>
      )}
    </section>
  );
}
