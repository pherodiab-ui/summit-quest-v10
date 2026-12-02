import React, { useRef } from 'react';
import {
  computeAdaptiveCentersViewBox,
  computeTriangleCentersSummary,
} from '../../algorithms/triangleCentersMath';
import {
  computeInternalAngleBisector,
  computeMidpoint,
  computePerpendicularDirection,
  computeTriangleAltitude,
  computeTriangleMedian,
  computeTrianglePerpendicularBisector,
  vecAdd,
  vecDistance,
  vecNormalize,
  vecScale,
  vecSub,
} from '../../algorithms/specialLinesMath';
import { computeTriangleMeasurements, getTriangleCentroid, TRIANGLE_CANVAS_BOUNDS } from '../../algorithms/triangleMath';
import {
  CircleDraft,
  ConstructionSegment,
  Point2D,
  SpecialLineKind,
  TriangleCenterKind,
  TriangleCentersDiagramSpec,
  TriangleSideKey,
  TriangleVertexKey,
} from '../../types';

export interface SvgTriangleCentersDiagramProps {
  spec: TriangleCentersDiagramSpec;
  interactiveVertices?: boolean;
  selectedVertex?: 'a' | 'b' | 'c';
  onSelectVertex?: (key: 'a' | 'b' | 'c') => void;
  onMoveVertex?: (key: 'a' | 'b' | 'c', next: Point2D) => void;
  /** Student construction overlays */
  studentSegments?: ConstructionSegment[];
  draftSegment?: { p1: Point2D; p2: Point2D; tool: SpecialLineKind } | null;
  selectedEndpoint?: 'p1' | 'p2';
  onSelectEndpoint?: (ep: 'p1' | 'p2') => void;
  onMoveEndpoint?: (ep: 'p1' | 'p2', next: Point2D) => void;
  studentPoint?: Point2D | null;
  onMoveStudentPoint?: (next: Point2D) => void;
  studentCircle?: CircleDraft | null;
  onMoveCircleCenter?: (next: Point2D) => void;
  onResizeCircle?: (nextRadiusPx: number) => void;
  showAllSideExtensions?: boolean;
  showGrid?: boolean;
  snapToGrid?: boolean;
  maxWidthClass?: string;
}

const TOOL_STYLE: Record<SpecialLineKind, { stroke: string; dash?: string; badge: string }> = {
  altitude: { stroke: '#0284c7', dash: undefined, badge: 'Alt' },
  median: { stroke: '#047857', dash: '7 4', badge: 'Med' },
  'angle-bisector': { stroke: '#b45309', dash: '3 3', badge: 'AngBis' },
  'perpendicular-bisector': { stroke: '#6d28d9', dash: '10 4 2 4', badge: 'PerpBis' },
  'custom-segment': { stroke: 'var(--accent-primary)', dash: '5 3', badge: 'Seg' },
};

const CENTER_META: Record<
  TriangleCenterKind,
  { symbol: string; color: string; shape: 'diamond' | 'square' | 'ring' | 'triangle' }
> = {
  centroid: { symbol: 'G', color: '#047857', shape: 'diamond' },
  orthocenter: { symbol: 'H', color: '#0284c7', shape: 'square' },
  circumcenter: { symbol: 'O', color: '#6d28d9', shape: 'ring' },
  incenter: { symbol: 'I', color: '#b45309', shape: 'triangle' },
};

function outwardDir(point: Point2D, centroid: Point2D): Point2D {
  const dir = vecNormalize(vecSub(point, centroid));
  return dir ?? { x: 0, y: -1 };
}

function buildRightAnglePath(
  foot: Point2D,
  alongLine: Point2D,
  alongPerp: Point2D,
  size = 9
): string | null {
  const u = vecNormalize(alongLine);
  const v = vecNormalize(alongPerp);
  if (!u || !v) return null;
  const p1 = vecAdd(foot, vecScale(u, size));
  const p2 = vecAdd(p1, vecScale(v, size));
  const p3 = vecAdd(foot, vecScale(v, size));
  return `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} L ${p2.x.toFixed(1)} ${p2.y.toFixed(
    1
  )} L ${p3.x.toFixed(1)} ${p3.y.toFixed(1)}`;
}

function renderTickMarks(
  p1: Point2D,
  p2: Point2D,
  count: number,
  color: string,
  keyPrefix: string
): React.ReactNode[] {
  const mid = computeMidpoint(p1, p2);
  const dir = vecNormalize(vecSub(p2, p1));
  const norm = computePerpendicularDirection(p1, p2);
  if (!dir || !norm) return [];

  const nodes: React.ReactNode[] = [];
  const spacing = 4.5;
  const startOffset = -((count - 1) * spacing) / 2;
  for (let i = 0; i < count; i += 1) {
    const center = vecAdd(mid, vecScale(dir, startOffset + i * spacing));
    const t1 = vecAdd(center, vecScale(norm, -5));
    const t2 = vecAdd(center, vecScale(norm, 5));
    nodes.push(
      <line
        key={`${keyPrefix}-${i}`}
        x1={t1.x}
        y1={t1.y}
        x2={t2.x}
        y2={t2.y}
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    );
  }
  return nodes;
}

export const SvgTriangleCentersDiagram: React.FC<SvgTriangleCentersDiagramProps> = ({
  spec,
  interactiveVertices = false,
  selectedVertex = 'a',
  onSelectVertex,
  onMoveVertex,
  studentSegments = [],
  draftSegment = null,
  selectedEndpoint = 'p2',
  onSelectEndpoint,
  onMoveEndpoint,
  studentPoint = null,
  onMoveStudentPoint,
  studentCircle = null,
  onMoveCircleCenter,
  onResizeCircle,
  showAllSideExtensions = false,
  showGrid = false,
  snapToGrid = false,
  maxWidthClass = 'max-w-[500px]',
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragTargetRef = useRef<
    | { type: 'vertex'; key: 'a' | 'b' | 'c' }
    | { type: 'endpoint'; ep: 'p1' | 'p2' }
    | { type: 'student-point' }
    | { type: 'circle-center' }
    | { type: 'circle-radius' }
    | null
  >(null);

  const { vertices } = spec;
  const unitScale = spec.unitScalePx ?? 25;
  const summary = computeTriangleCentersSummary(vertices, unitScale);
  const centroidFallback = getTriangleCentroid(vertices);
  const measurements = computeTriangleMeasurements(vertices, unitScale);
  const showVertexLabels = spec.showVertexLabels ?? true;

  const extraPoints: Point2D[] = [];
  if (studentPoint) extraPoints.push(studentPoint);
  if (draftSegment) {
    extraPoints.push(draftSegment.p1, draftSegment.p2);
  }
  for (const seg of studentSegments) {
    extraPoints.push(seg.p1, seg.p2);
  }
  const extraCircles: CircleDraft[] = studentCircle ? [studentCircle] : [];

  const viewBox = computeAdaptiveCentersViewBox(vertices, {
    includeCenters: Boolean(
      (spec.showCenters && spec.showCenters.length > 0) ||
        spec.showExternalExtensions ||
        spec.showEulerLine
    ),
    includeCircumcircle: Boolean(spec.showCircumcircle),
    extraPoints,
    extraCircles,
  });

  const clientToSvgPoint = (clientX: number, clientY: number, clampToCanvas = false): Point2D | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    let x = viewBox.minX + ((clientX - rect.left) / rect.width) * viewBox.width;
    let y = viewBox.minY + ((clientY - rect.top) / rect.height) * viewBox.height;
    if (snapToGrid) {
      x = Math.round(x / 10) * 10;
      y = Math.round(y / 10) * 10;
    }
    if (clampToCanvas) {
      return {
        x: Math.max(TRIANGLE_CANVAS_BOUNDS.padding, Math.min(TRIANGLE_CANVAS_BOUNDS.width - TRIANGLE_CANVAS_BOUNDS.padding, x)),
        y: Math.max(TRIANGLE_CANVAS_BOUNDS.padding, Math.min(TRIANGLE_CANVAS_BOUNDS.height - TRIANGLE_CANVAS_BOUNDS.padding, y)),
      };
    }
    return {
      x: Math.max(viewBox.minX + 6, Math.min(viewBox.minX + viewBox.width - 6, x)),
      y: Math.max(viewBox.minY + 6, Math.min(viewBox.minY + viewBox.height - 6, y)),
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const target = dragTargetRef.current;
    if (!target) return;
    if (target.type === 'vertex') {
      const pt = clientToSvgPoint(e.clientX, e.clientY, true);
      if (pt) onMoveVertex?.(target.key, pt);
    } else if (target.type === 'endpoint') {
      const pt = clientToSvgPoint(e.clientX, e.clientY, false);
      if (pt) onMoveEndpoint?.(target.ep, pt);
    } else if (target.type === 'student-point') {
      const pt = clientToSvgPoint(e.clientX, e.clientY, false);
      if (pt) onMoveStudentPoint?.(pt);
    } else if (target.type === 'circle-center') {
      const pt = clientToSvgPoint(e.clientX, e.clientY, false);
      if (pt) onMoveCircleCenter?.(pt);
    } else if (target.type === 'circle-radius' && studentCircle) {
      const pt = clientToSvgPoint(e.clientX, e.clientY, false);
      if (pt) {
        const r = Math.max(8, Math.min(340, vecDistance(studentCircle.center, pt)));
        onResizeCircle?.(r);
      }
    }
  };

  const endDrag = (e: React.PointerEvent<SVGSVGElement>) => {
    if (dragTargetRef.current) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore if already released
      }
      dragTargetRef.current = null;
    }
  };

  const focusCenter = spec.focusCenter ?? null;
  const activeCenters = spec.showCenters ?? [];

  // Build coordinate map for requested center markers so colliding centers stack labels cleanly
  const centerMarkers: { kind: TriangleCenterKind; point: Point2D }[] = [];
  for (const kind of activeCenters) {
    if (focusCenter && focusCenter !== kind) continue;
    let pt: Point2D | null = null;
    if (kind === 'centroid') pt = summary.centroid?.point ?? null;
    if (kind === 'orthocenter') pt = summary.orthocenter?.point ?? null;
    if (kind === 'circumcenter') pt = summary.circumcenter?.center ?? null;
    if (kind === 'incenter') pt = summary.incenter?.center ?? null;
    if (pt && Number.isFinite(pt.x) && Number.isFinite(pt.y)) {
      centerMarkers.push({ kind, point: pt });
    }
  }

  const labelOffsets: { dx: number; dy: number }[] = [
    { dx: 10, dy: -8 },
    { dx: 10, dy: 14 },
    { dx: -22, dy: -8 },
    { dx: -22, dy: 14 },
  ];

  // Cluster close center markers to avoid label collisions
  const markerLabelPositions = centerMarkers.map((entry, idx) => {
    let closeBefore = 0;
    for (let j = 0; j < idx; j += 1) {
      if (vecDistance(entry.point, centerMarkers[j].point) < 22) {
        closeBefore += 1;
      }
    }
    const off = labelOffsets[closeBefore % labelOffsets.length];
    return { ...entry, lx: entry.point.x + off.dx, ly: entry.point.y + off.dy };
  });

  const subdivisionPalette = [
    'rgba(16, 185, 129, 0.16)',
    'rgba(14, 165, 233, 0.16)',
    'rgba(245, 158, 11, 0.16)',
    'rgba(139, 92, 246, 0.16)',
    'rgba(20, 184, 166, 0.16)',
    'rgba(249, 115, 22, 0.16)',
  ];

  const renderCenterShape = (kind: TriangleCenterKind, pt: Point2D) => {
    const meta = CENTER_META[kind];
    if (meta.shape === 'diamond') {
      return (
        <polygon
          points={`${pt.x},${pt.y - 6.5} ${pt.x + 6.5},${pt.y} ${pt.x},${pt.y + 6.5} ${pt.x - 6.5},${pt.y}`}
          fill={meta.color}
          stroke="var(--bg-surface)"
          strokeWidth={1.6}
        />
      );
    }
    if (meta.shape === 'square') {
      return (
        <rect
          x={pt.x - 5}
          y={pt.y - 5}
          width={10}
          height={10}
          rx={1.5}
          fill={meta.color}
          stroke="var(--bg-surface)"
          strokeWidth={1.6}
        />
      );
    }
    if (meta.shape === 'ring') {
      return (
        <g>
          <circle cx={pt.x} cy={pt.y} r={6} fill="var(--bg-surface)" stroke={meta.color} strokeWidth={2.5} />
          <circle cx={pt.x} cy={pt.y} r={2.2} fill={meta.color} />
        </g>
      );
    }
    // triangle
    return (
      <polygon
        points={`${pt.x},${pt.y - 6} ${pt.x + 5.5},${pt.y + 4.5} ${pt.x - 5.5},${pt.y + 4.5}`}
        fill={meta.color}
        stroke="var(--bg-surface)"
        strokeWidth={1.5}
      />
    );
  };

  return (
    <div className="space-y-2">
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 flex flex-col items-center">
        <svg
          ref={svgRef}
          viewBox={`${viewBox.minX} ${viewBox.minY} ${viewBox.width} ${viewBox.height}`}
          className={`w-full ${maxWidthClass} h-auto select-none touch-none`}
          role="img"
          aria-label={
            spec.caption ??
            `Triangle centers diagram with angles ${measurements.angles.a}, ${measurements.angles.b}, and ${measurements.angles.c} degrees`
          }
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          {showGrid ? (
            <g opacity={0.28}>
              {Array.from({ length: 22 }, (_, i) => i * 20).map((x) => (
                <line
                  key={`gx-${x}`}
                  x1={x}
                  y1={viewBox.minY}
                  x2={x}
                  y2={viewBox.minY + viewBox.height}
                  stroke="var(--border-subtle)"
                  strokeWidth={1}
                />
              ))}
              {Array.from({ length: 16 }, (_, i) => i * 20).map((y) => (
                <line
                  key={`gy-${y}`}
                  x1={viewBox.minX}
                  y1={y}
                  x2={viewBox.minX + viewBox.width}
                  y2={y}
                  stroke="var(--border-subtle)"
                  strokeWidth={1}
                />
              ))}
            </g>
          ) : null}

          {/* Side extension dashed lines (for external altitudes / orthocenter) */}
          {(showAllSideExtensions || spec.showExternalExtensions) &&
            (
              [
                [vertices.a, vertices.b],
                [vertices.b, vertices.c],
                [vertices.c, vertices.a],
              ] as [Point2D, Point2D][]
            ).map(([p1, p2], idx) => {
              const dir = vecNormalize(vecSub(p2, p1));
              if (!dir) return null;
              const s = vecAdd(p1, vecScale(dir, -135));
              const e = vecAdd(p2, vecScale(dir, 135));
              return (
                <g key={`ext-${idx}`}>
                  <line
                    x1={s.x}
                    y1={s.y}
                    x2={p1.x}
                    y2={p1.y}
                    stroke="var(--text-muted)"
                    strokeWidth={1.2}
                    strokeDasharray="4 4"
                    opacity={0.7}
                  />
                  <line
                    x1={p2.x}
                    y1={p2.y}
                    x2={e.x}
                    y2={e.y}
                    stroke="var(--text-muted)"
                    strokeWidth={1.2}
                    strokeDasharray="4 4"
                    opacity={0.7}
                  />
                </g>
              );
            })}

          {/* 6 Equal-Area Subdivision Regions (Centroid) */}
          {spec.showCentroidSubdivision && summary.centroid ? (
            <g>
              {summary.centroid.subdivisionTriangles.map((sub, i) => (
                <polygon
                  key={sub.id}
                  points={`${sub.vertices.a.x},${sub.vertices.a.y} ${sub.vertices.b.x},${sub.vertices.b.y} ${sub.vertices.c.x},${sub.vertices.c.y}`}
                  fill={subdivisionPalette[i % subdivisionPalette.length]}
                  stroke="rgba(4, 120, 87, 0.35)"
                  strokeWidth={0.8}
                />
              ))}
            </g>
          ) : null}

          {/* Circumcircle & Circumradius Segments */}
          {spec.showCircumcircle && summary.circumcenter && (!focusCenter || focusCenter === 'circumcenter') ? (
            <g>
              <circle
                cx={summary.circumcenter.center.x}
                cy={summary.circumcenter.center.y}
                r={summary.circumcenter.radius * unitScale}
                fill="none"
                stroke="#6d28d9"
                strokeWidth={2}
                strokeDasharray="6 3"
              />
              {spec.showCircumradiusSegments
                ? (['a', 'b', 'c'] as const).map((vk) => (
                    <line
                      key={`crad-${vk}`}
                      x1={summary.circumcenter!.center.x}
                      y1={summary.circumcenter!.center.y}
                      x2={vertices[vk].x}
                      y2={vertices[vk].y}
                      stroke="#6d28d9"
                      strokeWidth={1.5}
                      strokeDasharray="3 3"
                    />
                  ))
                : null}
            </g>
          ) : null}

          {/* Incircle & Perpendicular Inradii */}
          {spec.showIncircle && summary.incenter && (!focusCenter || focusCenter === 'incenter') ? (
            <g>
              <circle
                cx={summary.incenter.center.x}
                cy={summary.incenter.center.y}
                r={summary.incenter.inradius * unitScale}
                fill="rgba(245, 158, 11, 0.08)"
                stroke="#b45309"
                strokeWidth={2.1}
              />
              {spec.showInradiusSegments
                ? (
                    [
                      { key: 'ab', foot: summary.incenter.tangencyFeet.ab, p1: vertices.a, p2: vertices.b },
                      { key: 'bc', foot: summary.incenter.tangencyFeet.bc, p1: vertices.b, p2: vertices.c },
                      { key: 'ca', foot: summary.incenter.tangencyFeet.ca, p1: vertices.c, p2: vertices.a },
                    ] as const
                  ).map((item) => {
                    const sq = buildRightAnglePath(
                      item.foot,
                      vecSub(item.p2, item.p1),
                      vecSub(summary.incenter!.center, item.foot),
                      7
                    );
                    return (
                      <g key={`irad-${item.key}`}>
                        <line
                          x1={summary.incenter!.center.x}
                          y1={summary.incenter!.center.y}
                          x2={item.foot.x}
                          y2={item.foot.y}
                          stroke="#b45309"
                          strokeWidth={1.6}
                          strokeDasharray="3 2"
                        />
                        {sq ? <path d={sq} fill="none" stroke="#b45309" strokeWidth={1.4} /> : null}
                      </g>
                    );
                  })
                : null}
              {spec.showTangencyPoints
                ? (
                    [
                      summary.incenter.tangencyFeet.ab,
                      summary.incenter.tangencyFeet.bc,
                      summary.incenter.tangencyFeet.ca,
                    ] as Point2D[]
                  ).map((ft, idx) => (
                    <circle key={`tpt-${idx}`} cx={ft.x} cy={ft.y} r={3.6} fill="#b45309" />
                  ))
                : null}
            </g>
          ) : null}

          {/* Base Triangle Outline */}
          <polygon
            points={`${vertices.a.x},${vertices.a.y} ${vertices.b.x},${vertices.b.y} ${vertices.c.x},${vertices.c.y}`}
            fill={spec.showCentroidSubdivision ? 'transparent' : 'var(--accent-soft)'}
            fillOpacity={spec.showCentroidSubdivision ? 0 : 0.25}
            stroke="var(--text-primary)"
            strokeWidth={2.2}
            strokeLinejoin="round"
          />

          {/* Equal side tick marks */}
          {spec.showEqualSideTicks?.includes('ab')
            ? renderTickMarks(vertices.a, vertices.b, 1, 'var(--accent-primary)', 'c-eq-ab')
            : null}
          {spec.showEqualSideTicks?.includes('bc')
            ? renderTickMarks(vertices.b, vertices.c, 1, 'var(--accent-primary)', 'c-eq-bc')
            : null}
          {spec.showEqualSideTicks?.includes('ca')
            ? renderTickMarks(vertices.c, vertices.a, 1, 'var(--accent-primary)', 'c-eq-ca')
            : null}

          {/* Equal vertex tangent highlight ticks */}
          {spec.showEqualVertexTangents && summary.incenter ? (
            <g>
              {renderTickMarks(vertices.a, summary.incenter.tangencyFeet.ab, 1, '#b45309', 'tan-a1')}
              {renderTickMarks(vertices.a, summary.incenter.tangencyFeet.ca, 1, '#b45309', 'tan-a2')}
              {renderTickMarks(vertices.b, summary.incenter.tangencyFeet.ab, 2, '#0284c7', 'tan-b1')}
              {renderTickMarks(vertices.b, summary.incenter.tangencyFeet.bc, 2, '#0284c7', 'tan-b2')}
            </g>
          ) : null}

          {/* Construction Lines for Medians */}
          {spec.showConstructionLines?.medians && (!focusCenter || focusCenter === 'centroid')
            ? (['A', 'B', 'C'] as TriangleVertexKey[]).map((vk) => {
                const med = computeTriangleMedian(vertices, vk, unitScale);
                if (!med) return null;
                return (
                  <g key={`cmed-${vk}`}>
                    <line
                      x1={med.vertex.x}
                      y1={med.vertex.y}
                      x2={med.midpoint.x}
                      y2={med.midpoint.y}
                      stroke="#047857"
                      strokeWidth={2}
                      strokeDasharray="7 4"
                    />
                    <circle cx={med.midpoint.x} cy={med.midpoint.y} r={3.2} fill="#047857" />
                    {spec.showCentroidRatios && vk === 'A' && summary.centroid ? (
                      <>
                        <text
                          x={(med.vertex.x + summary.centroid.point.x) / 2 + 6}
                          y={(med.vertex.y + summary.centroid.point.y) / 2}
                          className="fill-[#047857] dark:fill-emerald-300 text-[10px] font-bold"
                        >
                          2 parts
                        </text>
                        <text
                          x={(summary.centroid.point.x + med.midpoint.x) / 2 + 6}
                          y={(summary.centroid.point.y + med.midpoint.y) / 2}
                          className="fill-[#047857] dark:fill-emerald-300 text-[10px] font-bold"
                        >
                          1 part
                        </text>
                      </>
                    ) : null}
                  </g>
                );
              })
            : null}

          {/* Construction Lines for Altitudes + Extension to Orthocenter */}
          {spec.showConstructionLines?.altitudes && (!focusCenter || focusCenter === 'orthocenter')
            ? (['A', 'B', 'C'] as TriangleVertexKey[]).map((vk) => {
                const alt = computeTriangleAltitude(vertices, vk, unitScale);
                if (!alt) return null;
                const hPt = summary.orthocenter?.point;
                const sq = buildRightAnglePath(
                  alt.foot,
                  vecSub(alt.oppB, alt.oppA),
                  vecSub(alt.vertex, alt.foot),
                  8
                );
                return (
                  <g key={`calt-${vk}`}>
                    {alt.extensionSegment ? (
                      <line
                        x1={alt.extensionSegment.from.x}
                        y1={alt.extensionSegment.from.y}
                        x2={alt.extensionSegment.to.x}
                        y2={alt.extensionSegment.to.y}
                        stroke="var(--text-muted)"
                        strokeWidth={1.3}
                        strokeDasharray="4 4"
                      />
                    ) : null}
                    <line
                      x1={alt.vertex.x}
                      y1={alt.vertex.y}
                      x2={alt.foot.x}
                      y2={alt.foot.y}
                      stroke="#0284c7"
                      strokeWidth={2}
                    />
                    {hPt && (summary.orthocenter?.locationClass === 'outside' || spec.showExternalExtensions) ? (
                      <line
                        x1={alt.foot.x}
                        y1={alt.foot.y}
                        x2={hPt.x}
                        y2={hPt.y}
                        stroke="#0284c7"
                        strokeWidth={1.6}
                        strokeDasharray="4 3"
                      />
                    ) : null}
                    {sq ? <path d={sq} fill="none" stroke="#0284c7" strokeWidth={1.5} /> : null}
                  </g>
                );
              })
            : null}

          {/* Construction Lines for Perpendicular Bisectors */}
          {spec.showConstructionLines?.perpendicularBisectors &&
          (!focusCenter || focusCenter === 'circumcenter')
            ? (['AB', 'BC', 'CA'] as TriangleSideKey[]).map((sk) => {
                const pb = computeTrianglePerpendicularBisector(vertices, sk, 95, unitScale);
                if (!pb) return null;
                const sq = buildRightAnglePath(pb.midpoint, vecSub(pb.p2, pb.p1), pb.normal, 8);
                const oPt = summary.circumcenter?.center;
                return (
                  <g key={`cpb-${sk}`}>
                    <line
                      x1={pb.lineStart.x}
                      y1={pb.lineStart.y}
                      x2={oPt ? oPt.x : pb.lineEnd.x}
                      y2={oPt ? oPt.y : pb.lineEnd.y}
                      stroke="#6d28d9"
                      strokeWidth={1.8}
                      strokeDasharray="9 4 2 4"
                    />
                    {oPt ? (
                      <line
                        x1={pb.midpoint.x}
                        y1={pb.midpoint.y}
                        x2={oPt.x}
                        y2={oPt.y}
                        stroke="#6d28d9"
                        strokeWidth={1.8}
                        strokeDasharray="9 4 2 4"
                      />
                    ) : null}
                    {sq ? <path d={sq} fill="none" stroke="#6d28d9" strokeWidth={1.5} /> : null}
                    <circle cx={pb.midpoint.x} cy={pb.midpoint.y} r={3} fill="#6d28d9" />
                  </g>
                );
              })
            : null}

          {/* Construction Lines for Angle Bisectors */}
          {spec.showConstructionLines?.angleBisectors && (!focusCenter || focusCenter === 'incenter')
            ? (['A', 'B', 'C'] as TriangleVertexKey[]).map((vk) => {
                const bis = computeInternalAngleBisector(vertices, vk, unitScale);
                if (!bis) return null;
                return (
                  <line
                    key={`cab-${vk}`}
                    x1={bis.vertex.x}
                    y1={bis.vertex.y}
                    x2={bis.intersectionPoint.x}
                    y2={bis.intersectionPoint.y}
                    stroke="#b45309"
                    strokeWidth={1.9}
                    strokeDasharray="3 3"
                  />
                );
              })
            : null}

          {/* Optional Euler Line */}
          {spec.showEulerLine && summary.eulerLine && summary.eulerLine.defined ? (
            <g>
              <line
                x1={summary.eulerLine.orthocenter.x}
                y1={summary.eulerLine.orthocenter.y}
                x2={summary.eulerLine.circumcenter.x}
                y2={summary.eulerLine.circumcenter.y}
                stroke="#dc2626"
                strokeWidth={2}
                strokeDasharray="6 3"
              />
            </g>
          ) : null}

          {/* Lamina Balance Visual Ring */}
          {spec.showLaminaBalance && summary.centroid ? (
            <g>
              <circle
                cx={summary.centroid.point.x}
                cy={summary.centroid.point.y}
                r={12}
                fill="none"
                stroke="#047857"
                strokeWidth={1.4}
                strokeDasharray="2 2"
              />
            </g>
          ) : null}

          {/* Side lengths & interior angles */}
          {spec.showSideLengths
            ? (
                [
                  { key: 'ab', p1: vertices.a, p2: vertices.b, txt: measurements.formattedSides.ab },
                  { key: 'bc', p1: vertices.b, p2: vertices.c, txt: measurements.formattedSides.bc },
                  { key: 'ca', p1: vertices.c, p2: vertices.a, txt: measurements.formattedSides.ca },
                ] as const
              ).map((side) => {
                const enabled =
                  spec.showSideLengths === true ||
                  (typeof spec.showSideLengths === 'object' && spec.showSideLengths[side.key]);
                if (!enabled) return null;
                const mid = computeMidpoint(side.p1, side.p2);
                const dir = outwardDir(mid, centroidFallback);
                return (
                  <text
                    key={`cslen-${side.key}`}
                    x={mid.x + dir.x * 14}
                    y={mid.y + dir.y * 14 + 4}
                    textAnchor="middle"
                    className="fill-[var(--text-secondary)] font-mono-tabular text-[10px] font-semibold"
                  >
                    {side.txt} {spec.unitLabel ?? 'u'}
                  </text>
                );
              })
            : null}

          {spec.showAngles
            ? (
                [
                  { key: 'a', pt: vertices.a, deg: measurements.angles.a },
                  { key: 'b', pt: vertices.b, deg: measurements.angles.b },
                  { key: 'c', pt: vertices.c, deg: measurements.angles.c },
                ] as const
              ).map((ang) => {
                const enabled =
                  spec.showAngles === true ||
                  (typeof spec.showAngles === 'object' && spec.showAngles[ang.key]);
                if (!enabled) return null;
                const toC = vecNormalize(vecSub(centroidFallback, ang.pt)) ?? { x: 0, y: 1 };
                const pos = vecAdd(ang.pt, vecScale(toC, 21));
                return (
                  <text
                    key={`cang-${ang.key}`}
                    x={pos.x}
                    y={pos.y + 4}
                    textAnchor="middle"
                    className="fill-[var(--text-primary)] font-mono-tabular text-[10px] font-semibold"
                  >
                    {ang.deg}°
                  </text>
                );
              })
            : null}

          {/* Committed Student Segments */}
          {studentSegments.map((seg, idx) => {
            const st = TOOL_STYLE[seg.tool];
            return (
              <g key={seg.id}>
                <line
                  x1={seg.p1.x}
                  y1={seg.p1.y}
                  x2={seg.p2.x}
                  y2={seg.p2.y}
                  stroke={st.stroke}
                  strokeWidth={2.4}
                  strokeDasharray={st.dash}
                  strokeLinecap="round"
                />
                <circle cx={seg.p1.x} cy={seg.p1.y} r={3.2} fill={st.stroke} />
                <circle cx={seg.p2.x} cy={seg.p2.y} r={3.2} fill={st.stroke} />
                <text
                  x={(seg.p1.x + seg.p2.x) / 2 + 6}
                  y={(seg.p1.y + seg.p2.y) / 2 - 5}
                  className="fill-[var(--text-primary)] font-mono-tabular text-[10px] font-bold"
                >
                  #{idx + 1} ({st.badge})
                </text>
              </g>
            );
          })}

          {/* Draft Construction Segment */}
          {draftSegment ? (
            <g>
              <line
                x1={draftSegment.p1.x}
                y1={draftSegment.p1.y}
                x2={draftSegment.p2.x}
                y2={draftSegment.p2.y}
                stroke={TOOL_STYLE[draftSegment.tool].stroke}
                strokeWidth={2.6}
                strokeDasharray={TOOL_STYLE[draftSegment.tool].dash}
                strokeLinecap="round"
              />
              {(['p1', 'p2'] as const).map((ep) => {
                const pt = draftSegment[ep];
                const isSel = selectedEndpoint === ep;
                return (
                  <g
                    key={`cep-${ep}`}
                    className={onMoveEndpoint ? 'cursor-grab active:cursor-grabbing' : ''}
                    onPointerDown={(e) => {
                      if (!onMoveEndpoint) return;
                      e.stopPropagation();
                      e.currentTarget.ownerSVGElement?.setPointerCapture(e.pointerId);
                      dragTargetRef.current = { type: 'endpoint', ep };
                      onSelectEndpoint?.(ep);
                    }}
                  >
                    <circle cx={pt.x} cy={pt.y} r={16} fill="transparent" />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isSel ? 6.8 : 5.2}
                      fill={isSel ? TOOL_STYLE[draftSegment.tool].stroke : 'var(--bg-surface)'}
                      stroke={TOOL_STYLE[draftSegment.tool].stroke}
                      strokeWidth={2.2}
                    />
                    <text
                      x={pt.x + 8}
                      y={pt.y - 7}
                      className="fill-[var(--text-primary)] font-mono-tabular text-[10px] font-bold"
                    >
                      {ep === 'p1' ? 'P₁' : 'P₂'}
                    </text>
                  </g>
                );
              })}
            </g>
          ) : null}

          {/* Student Circle Draft (Circumcircle / Incircle construction) */}
          {studentCircle ? (
            <g>
              <circle
                cx={studentCircle.center.x}
                cy={studentCircle.center.y}
                r={studentCircle.radiusPx}
                fill="rgba(14, 165, 233, 0.08)"
                stroke="#0284c7"
                strokeWidth={2.4}
              />
              <line
                x1={studentCircle.center.x}
                y1={studentCircle.center.y}
                x2={studentCircle.center.x + studentCircle.radiusPx}
                y2={studentCircle.center.y}
                stroke="#0284c7"
                strokeWidth={1.6}
                strokeDasharray="4 3"
              />
              {/* Circle Center Handle */}
              <g
                className={onMoveCircleCenter ? 'cursor-grab active:cursor-grabbing' : ''}
                onPointerDown={(e) => {
                  if (!onMoveCircleCenter) return;
                  e.stopPropagation();
                  e.currentTarget.ownerSVGElement?.setPointerCapture(e.pointerId);
                  dragTargetRef.current = { type: 'circle-center' };
                }}
              >
                <circle cx={studentCircle.center.x} cy={studentCircle.center.y} r={15} fill="transparent" />
                <circle
                  cx={studentCircle.center.x}
                  cy={studentCircle.center.y}
                  r={5.8}
                  fill="#0284c7"
                  stroke="var(--bg-surface)"
                  strokeWidth={2}
                />
                <text
                  x={studentCircle.center.x - 16}
                  y={studentCircle.center.y - 8}
                  className="fill-[#0284c7] dark:fill-sky-300 font-mono-tabular text-[10px] font-bold"
                >
                  Center
                </text>
              </g>
              {/* Circle Radius Handle */}
              <g
                className={onResizeCircle ? 'cursor-ew-resize' : ''}
                onPointerDown={(e) => {
                  if (!onResizeCircle) return;
                  e.stopPropagation();
                  e.currentTarget.ownerSVGElement?.setPointerCapture(e.pointerId);
                  dragTargetRef.current = { type: 'circle-radius' };
                }}
              >
                <circle
                  cx={studentCircle.center.x + studentCircle.radiusPx}
                  cy={studentCircle.center.y}
                  r={15}
                  fill="transparent"
                />
                <rect
                  x={studentCircle.center.x + studentCircle.radiusPx - 5}
                  y={studentCircle.center.y - 5}
                  width={10}
                  height={10}
                  rx={2}
                  fill="var(--bg-surface)"
                  stroke="#0284c7"
                  strokeWidth={2.2}
                />
                <text
                  x={studentCircle.center.x + studentCircle.radiusPx + 8}
                  y={studentCircle.center.y + 4}
                  className="fill-[#0284c7] dark:fill-sky-300 font-mono-tabular text-[10px] font-bold"
                >
                  R
                </text>
              </g>
            </g>
          ) : null}

          {/* Student Placed Center Point */}
          {studentPoint ? (
            <g
              className={onMoveStudentPoint ? 'cursor-grab active:cursor-grabbing' : ''}
              onPointerDown={(e) => {
                if (!onMoveStudentPoint) return;
                e.stopPropagation();
                e.currentTarget.ownerSVGElement?.setPointerCapture(e.pointerId);
                dragTargetRef.current = { type: 'student-point' };
              }}
            >
              <circle cx={studentPoint.x} cy={studentPoint.y} r={16} fill="transparent" />
              <polygon
                points={`${studentPoint.x},${studentPoint.y - 7.5} ${studentPoint.x + 7.5},${studentPoint.y} ${studentPoint.x},${studentPoint.y + 7.5} ${studentPoint.x - 7.5},${studentPoint.y}`}
                fill="#dc2626"
                stroke="var(--bg-surface)"
                strokeWidth={2}
              />
              <text
                x={studentPoint.x + 10}
                y={studentPoint.y - 9}
                className="fill-[#dc2626] dark:fill-rose-300 font-mono-tabular text-[11px] font-bold"
              >
                P (Center)
              </text>
            </g>
          ) : null}

          {/* Triangle Centers Markers (rendered cleanly on top with collision-safe label offsets) */}
          {markerLabelPositions.map(({ kind, point, lx, ly }) => {
            const meta = CENTER_META[kind];
            return (
              <g key={`center-${kind}`}>
                {renderCenterShape(kind, point)}
                <text
                  x={lx}
                  y={ly}
                  className="font-mono-tabular text-[11px] font-extrabold"
                  fill={meta.color}
                >
                  {meta.symbol}
                </text>
              </g>
            );
          })}

          {/* Triangle Vertices & Drag Handles */}
          {(['a', 'b', 'c'] as const).map((key) => {
            const pt = vertices[key];
            const out = outwardDir(pt, centroidFallback);
            const labelPos = vecAdd(pt, vecScale(out, 16));
            const isSel = interactiveVertices && selectedVertex === key;
            return (
              <g
                key={`cvtx-${key}`}
                className={interactiveVertices ? 'cursor-grab active:cursor-grabbing' : ''}
                onPointerDown={(e) => {
                  if (!interactiveVertices) return;
                  e.stopPropagation();
                  e.currentTarget.ownerSVGElement?.setPointerCapture(e.pointerId);
                  dragTargetRef.current = { type: 'vertex', key };
                  onSelectVertex?.(key);
                }}
              >
                {interactiveVertices ? <circle cx={pt.x} cy={pt.y} r={16} fill="transparent" /> : null}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={interactiveVertices ? (isSel ? 6.8 : 5.4) : 4}
                  fill={isSel ? 'var(--accent-primary)' : 'var(--bg-surface)'}
                  stroke="var(--text-primary)"
                  strokeWidth={2}
                />
                {showVertexLabels ? (
                  <text
                    x={labelPos.x}
                    y={labelPos.y + 4}
                    textAnchor="middle"
                    className="fill-[var(--text-primary)] text-[12px] font-bold"
                  >
                    {key.toUpperCase()}
                  </text>
                ) : null}
              </g>
            );
          })}

          {spec.notToScale ? (
            <text
              x={viewBox.minX + viewBox.width - 8}
              y={viewBox.minY + 13}
              textAnchor="end"
              className="fill-[var(--text-muted)] text-[9px] italic"
            >
              Not Drawn to Scale
            </text>
          ) : null}
        </svg>

        {spec.caption ? (
          <p className="text-xs text-[var(--text-secondary)] text-center pt-1">{spec.caption}</p>
        ) : null}
      </div>
    </div>
  );
};
