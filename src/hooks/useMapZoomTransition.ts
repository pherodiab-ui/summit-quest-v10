import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  buildMapZoomStyle,
  MAP_TRANSITION_DURATION_MS,
  MapPoint,
  MapViewBox,
  shouldUseReducedMotion,
} from '../utils/mapTransition';

export interface ActiveMapZoomTarget {
  id: string;
  point: MapPoint;
  viewBox: MapViewBox;
}

export function useMapZoomTransition(inAppReducedMotion: boolean, durationMs = MAP_TRANSITION_DURATION_MS) {
  const [activeTarget, setActiveTarget] = useState<ActiveMapZoomTarget | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [systemPrefersReduced, setSystemPrefersReduced] = useState<boolean>(() =>
    shouldUseReducedMotion(false)
  );

  const lockRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setSystemPrefersReduced(mq.matches);

    const onChange = (event: MediaQueryListEvent) => {
      setSystemPrefersReduced(event.matches);
    };
    mq.addEventListener('change', onChange);
    return () => {
      mq.removeEventListener('change', onChange);
    };
  }, []);

  const clearPendingTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const cancelTransition = useCallback(() => {
    clearPendingTimer();
    lockRef.current = false;
    setIsTransitioning(false);
    setActiveTarget(null);
  }, [clearPendingTimer]);

  useEffect(() => {
    return () => {
      clearPendingTimer();
      lockRef.current = false;
    };
  }, [clearPendingTimer]);

  const effectiveReducedMotion = shouldUseReducedMotion(inAppReducedMotion, systemPrefersReduced);

  const triggerZoomNavigation = useCallback(
    (id: string, point: MapPoint, viewBox: MapViewBox, onComplete: () => void) => {
      if (lockRef.current) {
        return;
      }

      lockRef.current = true;
      setActiveTarget({ id, point, viewBox });

      if (effectiveReducedMotion) {
        setIsTransitioning(false);
        onComplete();
        return;
      }

      setIsTransitioning(true);
      clearPendingTimer();
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        onComplete();
      }, durationMs);
    },
    [clearPendingTimer, durationMs, effectiveReducedMotion]
  );

  const transitionStyle = useMemo(
    () =>
      buildMapZoomStyle({
        isZooming: isTransitioning,
        zoomTarget: activeTarget ? { point: activeTarget.point, viewBox: activeTarget.viewBox } : null,
        reducedMotion: effectiveReducedMotion,
        durationMs,
      }),
    [activeTarget, durationMs, effectiveReducedMotion, isTransitioning]
  );

  return {
    activeTargetId: activeTarget?.id ?? null,
    isTransitioning,
    effectiveReducedMotion,
    transitionStyle,
    triggerZoomNavigation,
    cancelTransition,
  };
}
