

/**
 * @file islandContentTransition.tsx
       
 */

import { useLayoutEffect, useMemo, useRef, useState, type ReactElement, type ReactNode, type CSSProperties } from 'react';
import { getIslandMorphDuration, ISLAND_STATE_AREA } from '../../store/constants/islandTransition';
import { IslandContentActivityContext } from '../hooks/islandContentActivity';
import type { IslandState } from '../../store/types';

const ACTIVE_LAYER_STYLE: CSSProperties = { display: 'contents' };
const HIDDEN_LAYER_STYLE: CSSProperties = { display: 'none' };

interface IslandContentTransitionProps {
  state: IslandState;
  animationSpeed: string;
  springAnimation: boolean;
  performanceModeEnabled: boolean;
  children: ReactElement;
  fallback?: ReactNode;
}

interface ContentLayer {
  state: IslandState;
  element: ReactElement;
}

interface ContentTransition {
  target: IslandState;
  pending: boolean;
  retained: ContentLayer | null;
}

function isHeavyState(state: IslandState): boolean {

  return state !== 'fileTransfer' && ISLAND_STATE_AREA[state] >= ISLAND_STATE_AREA.expanded;
}

export default function IslandContentTransition({
  state, animationSpeed, springAnimation, performanceModeEnabled, children, fallback = null,
}: IslandContentTransitionProps): ReactElement {
  const visibleContentRef = useRef(children);
  const [transition, setTransition] = useState<ContentTransition>({
    target: state, pending: false, retained: null,
  });

  const changed = transition.target !== state;
  const current = useMemo<ContentTransition>(() => {

    if (!performanceModeEnabled) {
      if (!changed && !transition.pending) return transition;
      return { target: state, pending: false, retained: null };
    }
    if (!changed) return transition;

    if (transition.retained?.state === state) {
      return { target: state, pending: false, retained: null };
    }
    const pending = transition.pending || (
      ISLAND_STATE_AREA[transition.target] !== ISLAND_STATE_AREA[state]
      && (isHeavyState(transition.target) || isHeavyState(state))
    );
    let { retained } = transition;
    if (!transition.pending && isHeavyState(transition.target)) {
      retained = { state: transition.target, element: visibleContentRef.current };
    }
    if (!pending) retained = null;
    return { pending, retained, target: state };
  }, [changed, state, transition, performanceModeEnabled]);
  const { pending } = current;

  useLayoutEffect(() => {
    if (current !== transition) setTransition(current);
    if (!pending) visibleContentRef.current = children;
  }, [transition, current, pending, children]);

  useLayoutEffect(() => {
    if (!current.pending) return;
    let frame = 0;
    const timer = window.setTimeout(() => {

      frame = window.requestAnimationFrame(() => {
        setTransition({ target: state, pending: false, retained: null });
      });
    }, getIslandMorphDuration(animationSpeed, springAnimation));
    return () => {
      window.clearTimeout(timer);
      window.cancelAnimationFrame(frame);
    };
  }, [current.pending, state, animationSpeed, springAnimation]);

  const layers: ContentLayer[] = [];
  if (current.retained) layers.push(current.retained);
  const showTarget = !pending || !isHeavyState(state);
  if (showTarget) layers.push({ state, element: children });

  return (
    <>
      {layers.map((layer) => {
        const active = showTarget && layer.state === state;
        return (
          <div key={layer.state}
            style={active ? ACTIVE_LAYER_STYLE : HIDDEN_LAYER_STYLE}
            data-island-state={layer.state}
            hidden={!active}
            inert={!active}
            aria-hidden={!active || undefined}
          >
            <IslandContentActivityContext.Provider value={active}>
              {layer.element}
            </IslandContentActivityContext.Provider>
          </div>
        );
      })}
      {!showTarget && fallback}
    </>
  );
}
