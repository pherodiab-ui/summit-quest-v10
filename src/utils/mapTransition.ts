import type { CSSProperties } from 'react';

export const MAP_TRANSITION_DURATION_MS = 480;
export const MAP_TRANSITION_SCALE = 2.2;

export interface MapPoint {
  x: number;
  y: number;
}

export interface MapViewBox {
  width: number;
  height: number;
}

export interface SvgNodeZoomSpec {
  originXPercent: number;
  originYPercent: number;
  translateXPercent: number;
  translateYPercent: number;
  scale: number;
  transformOrigin: string;
  transform: string;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function shouldUseReducedMotion(
  inAppReducedMotion: boolean,
  systemPrefersReduced?: boolean
): boolean {
  if (inAppReducedMotion) return true;
  if (typeof systemPrefersReduced === 'boolean') return systemPrefersReduced;
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    try {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      return false;
    }
  }
  return false;
}

/**
 * Computes a focal CSS compositor transform targeting a specific SVG node coordinate
 * so zooming magnifies around that node and glides it toward the center of the viewport.
 */
export function computeSvgNodeZoomTransform(
  point: MapPoint,
  viewBox: MapViewBox,
  targetScale = MAP_TRANSITION_SCALE
): SvgNodeZoomSpec {
  const safeWidth = Math.max(1, viewBox.width);
  const safeHeight = Math.max(1, viewBox.height);
  const originXPercent = Number(clamp((point.x / safeWidth) * 100, 5, 95).toFixed(2));
  const originYPercent = Number(clamp((point.y / safeHeight) * 100, 5, 95).toFixed(2));
  const scale = clamp(targetScale, 1.25, 3.2);

  // Pull the focal point toward viewport center (50%, 50%) while zooming in
  const translateXPercent = Number(((50 - originXPercent) * 0.55).toFixed(2));
  const translateYPercent = Number(((50 - originYPercent) * 0.55).toFixed(2));

  return {
    originXPercent,
    originYPercent,
    translateXPercent,
    translateYPercent,
    scale,
    transformOrigin: `${originXPercent}% ${originYPercent}%`,
    transform: `translate(${translateXPercent}%, ${translateYPercent}%) scale(${scale})`,
  };
}

export function buildMapZoomStyle(params: {
  isZooming: boolean;
  zoomTarget: { point: MapPoint; viewBox: MapViewBox } | null;
  reducedMotion: boolean;
  durationMs?: number;
}): CSSProperties {
  const durationMs = params.durationMs ?? MAP_TRANSITION_DURATION_MS;

  if (params.reducedMotion || !params.isZooming || !params.zoomTarget) {
    return {
      transform: 'translate(0%, 0%) scale(1)',
      transformOrigin: '50% 50%',
      opacity: 1,
      transition: params.reducedMotion
        ? 'none'
        : 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1), opacity 180ms ease-out',
    };
  }

  const spec = computeSvgNodeZoomTransform(params.zoomTarget.point, params.zoomTarget.viewBox);

  return {
    transform: spec.transform,
    transformOrigin: spec.transformOrigin,
    opacity: 0.12,
    transition: `transform ${durationMs}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${Math.round(
      durationMs * 0.88
    )}ms ease-in`,
    willChange: 'transform, opacity',
  };
}
