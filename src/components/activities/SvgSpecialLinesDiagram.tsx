import React, { useRef } from 'react';
import {
  computeMidpoint,
  computePerpendicularDirection,
  computeTriangleAltitude,
  computeTriangleMedian,
  computeInternalAngleBisector,
  computeTrianglePerpendicularBisector,
  getSideVertices,
  getTriangleVertexPoint,
  projectPointOntoLine,
  vecAdd,
  vecDistance,
  vecNormalize,
  vecScale,
  vecSub,
} from '../../algorithms/specialLinesMath';
import { computeTriangleMeasurements, getTriangleCentroid, TRIANGLE_CANVAS_BOUNDS } from '../../algorithms/triangleMath';
import {
  ConstructionSegment,
  Point2D,
  SpecialLineDiagramSpec,
  SpecialLineKind,
  SpecialLineOverlaySpec,
  TriangleVertices,
} from '../../types';

export interface SvgSpecialLinesDiagramProps {
  spec: SpecialLineDiagramSpec;
  interactiveVertices?: boolean;
  selectedVertex?: 'a' | 'b' | 'c';
  onSelectVertex?: (key: 'a' | 'b' | 'c') => void;
  onMoveVertex?: (key: 'a' | 'b' | 'c', next: Point2D) => void;
  /** Student-placed committed construction lines */
  studentSegments?: ConstructionSegment[];
  /** Active draft segment endpoints */
  draftSegment?: { p1: Point2D; p2: Point2D; tool: SpecialLineKind } | null;
  selectedEndpoint?: 'p1' | 'p2';
  onSelectEndpoint?: (ep: 'p1' | 'p2') => void;
  onMoveEndpoint?: (ep: 'p1' | 'p2', next: Point2D) => void;
  showAllSideExtensions?: boolean;
  showGrid?: boolean;
  snapToGrid?: boolean;
  maxWidthClass?: string;
}

const VIEWBOX = { minX: -24, minY: -18, width: 408, height: 296 };

const TOOL_STYLE: Record<
  SpecialLineKind,
  { stroke: string; dash?: string; badge: string }
> = {
  altitude: { stroke: '#0284c7', dash: undefined, badge: 'Alt' },
  median: { stroke: '#047857', dash: '7 4', badge: 'Med' },
  'angle-bisector': { stroke: '#b45309', dash: '3 3', badge: 'AngBis' },
  'perpendicular-bisector': { stroke: '#6d28d9', dash: '10 4 2 4', badge: 'PerpBis' },
  'custom-segment': { stroke: 'var(--accent-primary)', dash: '5 3', badge: 'Seg' },
};

function outwardDir(point: Point2D, centroid: Point2D): Point2D {
  const dir = vecNormalize(vecSub(point, centroid));
  return dir ?? { x: 0, y: -1 };
}

function buildRightAnglePath(
  foot: Point2D,
  alongLine: Point2D,
  alongPerp: Point2D,
  size = 10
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
    const t1 = vecAdd(center, vecScale(norm, -5.5));
    const t2 = vecAdd(center, vecScale(norm, 5.5));
    nodes.push(
      <line
        key={`${keyPrefix}-${i}`}
        x1={t1.x}
        y1={t1.y}
        x2={t2.x}
        y2={t2.y}
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
    );
  }
  return nodes;
}

function renderSplitAngleArcs(
  vertex: Point2D,
  arm1: Point2D,
  bisectorPoint: Point2D,
  arm2: Point2D,
  color: string,
  keyPrefix: string
): React.ReactNode[] {
  const u1 = vecNormalize(vecSub(arm1, vertex));
  const ub = vecNormalize(vecSub(bisectorPoint, vertex));
  const u2 = vecNormalize(vecSub(arm2, vertex));
  if (!u1 || !ub || !u2) return [];

  const arcForPair = (dA: Point2D, dB: Point2D, radius: number, k: string) => {
    const pA = vecAdd(vertex, vecScale(dA, radius));
    const pB = vecAdd(vertex, vecScale(dB, radius));
    const cross = dA.x * dB.y - dA.y * dB.x;
    const sweep = cross >= 0 ? 1 : 0;
    return (
      <path
        key={k}
        d={`M ${pA.x.toFixed(1)} ${pA.y.toFixed(1)} A ${radius} ${radius} 0 0 ${sweep} ${pB.x.toFixed(
          1
        )} ${pB.y.toFixed(1)}`}
        fill="none"
        stroke={color}
        strokeWidth={1.8}
      />
    );
  };

  return [
    arcForPair(u1, ub, 21, `${keyPrefix}-1a`),
    arcForPair(ub, u2, 24, `${keyPrefix}-2a`),
  ];
}

export const SvgSpecialLinesDiagram: React.FC<SvgSpecialLinesDiagramProps> = ({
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
  showAllSideExtensions = false,
  showGrid = false,
  snapToGrid = false,
  maxWidthClass = 'max-w-[460px]',
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragTargetRef = useRef<
    { type: 'vertex'; key: 'a' | 'b' | 'c' } | { type: 'endpoint'; ep: 'p1' | 'p2' } | null
  >(null);

  const { vertices } = spec;
  const centroid = getTriangleCentroid(vertices);
  const measurements = computeTriangleMeasurements(
    vertices,
    spec.unitScalePx ?? 25
  );
  const showVertexLabels = spec.showVertexLabels ?? true;

  const clientToSvgPoint = (clientX: number, clientY: number): Point2D | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    let x = VIEWBOX.minX + ((clientX - rect.left) / rect.width) * VIEWBOX.width;
    let y = VIEWBOX.minY + ((clientY - rect.top) / rect.height) * VIEWBOX.height;
    if (snapToGrid) {
      x = Math.round(x / 10) * 10;
      y = Math.round(y / 10) * 10;
    }
    return {
      x: Math.max(-14, Math.min(374, x)),
      y: Math.max(-10, Math.min(270, y)),
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const target = dragTargetRef.current;
    if (!target) return;
    const pt = clientToSvgPoint(e.clientX, e.clientY);
    if (!pt) return;
    if (target.type === 'vertex') {
      onMoveVertex?.(target.key, pt);
    } else {
      onMoveEndpoint?.(target.ep, pt);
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

  const renderOverlay = (ov: SpecialLineOverlaySpec): React.ReactNode => {
    const style = TOOL_STYLE[ov.kind];
    const strokeDasharray = ov.dashedOverride ?? style.dash;

    if (ov.kind === 'altitude' && ov.vertexKey) {
      const alt = computeTriangleAltitude(vertices, ov.vertexKey, spec.unitScalePx);
      if (!alt) return null;
      const box = ov.showRightAngleBox
        ? buildRightAnglePath(
            alt.foot,
            vecSub(alt.oppB, alt.oppA),
            vecSub(alt.vertex, alt.foot),
            10
          )
        : null;
      const mid = computeMidpoint(alt.vertex, alt.foot);

      return (
        <g key={ov.id}>
          {ov.showExtensionLine && alt.extensionSegment ? (
            <line
              x1={alt.extensionSegment.from.x}
              y1={alt.extensionSegment.from.y}
              x2={alt.extensionSegment.to.x}
              y2={alt.extensionSegment.to.y}
              stroke="var(--text-muted)"
              strokeWidth={1.7}
              strokeDasharray="4 4"
            />
          ) : null}
          <line
            x1={alt.vertex.x}
            y1={alt.vertex.y}
            x2={alt.foot.x}
            y2={alt.foot.y}
            stroke={style.stroke}
            strokeWidth={2.5}
            strokeDasharray={strokeDasharray}
            strokeLinecap="round"
          />
          {box ? <path d={box} fill="none" stroke={style.stroke} strokeWidth={1.8} /> : null}
          <circle cx={alt.foot.x} cy={alt.foot.y} r={3.6} fill={style.stroke} />
          <text
            x={alt.foot.x + 7}
            y={alt.foot.y + 13}
            className="fill-[var(--text-primary)] text-[10px] font-bold"
          >
            H
          </text>
          {ov.label || ov.showDistanceLabel ? (
            <text
              x={mid.x + 8}
              y={mid.y - 5}
              className="fill-[#0284c7] dark:fill-sky-300 font-mono-tabular text-[10px] font-bold"
            >
              {ov.label ?? `h=${alt.heightUnits.toFixed(1)}`}
            </text>
          ) : null}
        </g>
      );
    }

    if (ov.kind === 'median' && ov.vertexKey) {
      const med = computeTriangleMedian(vertices, ov.vertexKey, spec.unitScalePx);
      if (!med) return null;
      const mid = computeMidpoint(med.vertex, med.midpoint);
      return (
        <g key={ov.id}>
          <line
            x1={med.vertex.x}
            y1={med.vertex.y}
            x2={med.midpoint.x}
            y2={med.midpoint.y}
            stroke={style.stroke}
            strokeWidth={2.5}
            strokeDasharray={strokeDasharray}
            strokeLinecap="round"
          />
          {ov.showMidpointTicks
            ? [
                ...renderTickMarks(med.oppA, med.midpoint, 1, style.stroke, `${ov.id}-t1`),
                ...renderTickMarks(med.midpoint, med.oppB, 1, style.stroke, `${ov.id}-t2`),
              ]
            : null}
          <circle cx={med.midpoint.x} cy={med.midpoint.y} r={3.8} fill={style.stroke} />
          <text
            x={med.midpoint.x + 6}
            y={med.midpoint.y + 13}
            className="fill-[#047857] dark:fill-emerald-300 text-[10px] font-bold"
          >
            M
          </text>
          {ov.label ? (
            <text
              x={mid.x - 16}
              y={mid.y - 6}
              className="fill-[#047857] dark:fill-emerald-300 text-[10px] font-bold"
            >
              {ov.label}
            </text>
          ) : null}
        </g>
      );
    }

    if (ov.kind === 'angle-bisector' && ov.vertexKey) {
      const bis = computeInternalAngleBisector(vertices, ov.vertexKey, spec.unitScalePx);
      if (!bis) return null;
      const mid = computeMidpoint(bis.vertex, bis.intersectionPoint);
      let testPoint: Point2D | null = null;
      let proj1: Point2D | null = null;
      let proj2: Point2D | null = null;
      if (ov.testPointT !== undefined) {
        const clampedT = Math.max(0.2, Math.min(0.85, ov.testPointT));
        testPoint = vecAdd(
          bis.vertex,
          vecScale(vecSub(bis.intersectionPoint, bis.vertex), clampedT)
        );
        proj1 = projectPointOntoLine(testPoint, bis.vertex, bis.adj1)?.foot ?? null;
        proj2 = projectPointOntoLine(testPoint, bis.vertex, bis.adj2)?.foot ?? null;
      }

      return (
        <g key={ov.id}>
          <line
            x1={bis.vertex.x}
            y1={bis.vertex.y}
            x2={bis.intersectionPoint.x}
            y2={bis.intersectionPoint.y}
            stroke={style.stroke}
            strokeWidth={2.5}
            strokeDasharray={strokeDasharray}
            strokeLinecap="round"
          />
          {ov.showAngleArcs
            ? renderSplitAngleArcs(
                bis.vertex,
                bis.adj1,
                bis.intersectionPoint,
                bis.adj2,
                style.stroke,
                ov.id
              )
            : null}
          {ov.showEquidistantSegments && testPoint && proj1 && proj2 ? (
            <>
              <line
                x1={testPoint.x}
                y1={testPoint.y}
                x2={proj1.x}
                y2={proj1.y}
                stroke="#0f766e"
                strokeWidth={1.7}
                strokeDasharray="3 2"
              />
              <line
                x1={testPoint.x}
                y1={testPoint.y}
                x2={proj2.x}
                y2={proj2.y}
                stroke="#0f766e"
                strokeWidth={1.7}
                strokeDasharray="3 2"
              />
              <circle cx={proj1.x} cy={proj1.y} r={2.8} fill="#0f766e" />
              <circle cx={proj2.x} cy={proj2.y} r={2.8} fill="#0f766e" />
              <circle cx={testPoint.x} cy={testPoint.y} r={4.2} fill={style.stroke} />
              <text
                x={testPoint.x + 7}
                y={testPoint.y - 6}
                className="fill-[#b45309] dark:fill-amber-300 text-[10px] font-bold"
              >
                P
              </text>
            </>
          ) : null}
          {ov.label ? (
            <text
              x={mid.x + 6}
              y={mid.y - 5}
              className="fill-[#b45309] dark:fill-amber-300 text-[10px] font-bold"
            >
              {ov.label}
            </text>
          ) : null}
        </g>
      );
    }

    if (ov.kind === 'perpendicular-bisector' && ov.sideKey) {
      const pb = computeTrianglePerpendicularBisector(vertices, ov.sideKey, 82, spec.unitScalePx);
      if (!pb) return null;
      const box = ov.showRightAngleBox
        ? buildRightAnglePath(
            pb.midpoint,
            vecSub(pb.p2, pb.p1),
            pb.normal,
            10
          )
        : null;

      let testPoint: Point2D | null = null;
      if (ov.testPointT !== undefined) {
        const clamped = Math.max(0.15, Math.min(0.85, ov.testPointT));
        testPoint = vecAdd(pb.lineStart, vecScale(vecSub(pb.lineEnd, pb.lineStart), clamped));
      }

      return (
        <g key={ov.id}>
          <line
            x1={pb.lineStart.x}
            y1={pb.lineStart.y}
            x2={pb.lineEnd.x}
            y2={pb.lineEnd.y}
            stroke={style.stroke}
            strokeWidth={2.4}
            strokeDasharray={strokeDasharray}
            strokeLinecap="round"
          />
          {ov.showMidpointTicks
            ? [
                ...renderTickMarks(pb.p1, pb.midpoint, 2, style.stroke, `${ov.id}-p1`),
                ...renderTickMarks(pb.midpoint, pb.p2, 2, style.stroke, `${ov.id}-p2`),
              ]
            : null}
          {box ? <path d={box} fill="none" stroke={style.stroke} strokeWidth={1.8} /> : null}
          <circle cx={pb.midpoint.x} cy={pb.midpoint.y} r={3.6} fill={style.stroke} />
          {ov.showEquidistantSegments && testPoint ? (
            <>
              <line
                x1={testPoint.x}
                y1={testPoint.y}
                x2={pb.p1.x}
                y2={pb.p1.y}
                stroke="#0f766e"
                strokeWidth={1.7}
                strokeDasharray="4 3"
              />
              <line
                x1={testPoint.x}
                y1={testPoint.y}
                x2={pb.p2.x}
                y2={pb.p2.y}
                stroke="#0f766e"
                strokeWidth={1.7}
                strokeDasharray="4 3"
              />
              <circle cx={testPoint.x} cy={testPoint.y} r={4.2} fill={style.stroke} />
              <text
                x={testPoint.x + 7}
                y={testPoint.y - 6}
                className="fill-[#6d28d9] dark:fill-violet-300 text-[10px] font-bold"
              >
                P
              </text>
            </>
          ) : null}
          {ov.label ? (
            <text
              x={pb.lineEnd.x + 4}
              y={pb.lineEnd.y + 4}
              className="fill-[#6d28d9] dark:fill-violet-300 text-[10px] font-bold"
            >
              {ov.label}
            </text>
          ) : null}
        </g>
      );
    }

    if (ov.p1 && ov.p2) {
      const mid = computeMidpoint(ov.p1, ov.p2);
      return (
        <g key={ov.id}>
          <line
            x1={ov.p1.x}
            y1={ov.p1.y}
            x2={ov.p2.x}
            y2={ov.p2.y}
            stroke={style.stroke}
            strokeWidth={2.4}
            strokeDasharray={strokeDasharray}
            strokeLinecap="round"
          />
          <circle cx={ov.p1.x} cy={ov.p1.y} r={3.4} fill={style.stroke} />
          <circle cx={ov.p2.x} cy={ov.p2.y} r={3.4} fill={style.stroke} />
          {ov.label ? (
            <text
              x={mid.x + 6}
              y={mid.y - 6}
              className="fill-[var(--text-primary)] text-[10px] font-bold"
            >
              {ov.label}
            </text>
          ) : null}
        </g>
      );
    }

    return null;
  };

  const renderExtendedSideGuides = () => {
    if (!showAllSideExtensions) return null;
    const sides: [Point2D, Point2D][] = [
      [vertices.a, vertices.b],
      [vertices.b, vertices.c],
      [vertices.c, vertices.a],
    ];
    return sides.map(([p1, p2], idx) => {
      const dir = vecNormalize(vecSub(p2, p1));
      if (!dir) return null;
      const extStart = vecAdd(p1, vecScale(dir, -135));
      const extEnd = vecAdd(p2, vecScale(dir, 135));
      return (
        <g key={`ext-guide-${idx}`}>
          <line
            x1={extStart.x}
            y1={extStart.y}
            x2={p1.x}
            y2={p1.y}
            stroke="var(--text-muted)"
            strokeWidth={1.3}
            strokeDasharray="4 4"
            opacity={0.75}
          />
          <line
            x1={p2.x}
            y1={p2.y}
            x2={extEnd.x}
            y2={extEnd.y}
            stroke="var(--text-muted)"
            strokeWidth={1.3}
            strokeDasharray="4 4"
            opacity={0.75}
          />
        </g>
      );
    });
  };

  const vertexKeys: ('a' | 'b' | 'c')[] = ['a', 'b', 'c'];

  return (
    <div className="space-y-2">
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 flex flex-col items-center">
        <svg
          ref={svgRef}
          viewBox={`${VIEWBOX.minX} ${VIEWBOX.minY} ${VIEWBOX.width} ${VIEWBOX.height}`}
          className={`w-full ${maxWidthClass} h-auto select-none touch-none`}
          role="img"
          aria-label={
            spec.caption ??
            `Triangle ABC diagram with angles ${measurements.angles.a}, ${measurements.angles.b}, and ${measurements.angles.c} degrees`
          }
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          {showGrid ? (
            <g opacity={0.28}>
              {Array.from({ length: 18 }, (_, i) => i * 20).map((x) => (
                <line
                  key={`gx-${x}`}
                  x1={x}
                  y1={0}
                  x2={x}
                  y2={TRIANGLE_CANVAS_BOUNDS.height}
                  stroke="var(--border-subtle)"
                  strokeWidth={1}
                />
              ))}
              {Array.from({ length: 13 }, (_, i) => i * 20).map((y) => (
                <line
                  key={`gy-${y}`}
                  x1={0}
                  y1={y}
                  x2={TRIANGLE_CANVAS_BOUNDS.width}
                  y2={y}
                  stroke="var(--border-subtle)"
                  strokeWidth={1}
                />
              ))}
            </g>
          ) : null}

          {renderExtendedSideGuides()}

          {/* Triangle polygon */}
          <polygon
            points={`${vertices.a.x},${vertices.a.y} ${vertices.b.x},${vertices.b.y} ${vertices.c.x},${vertices.c.y}`}
            fill="var(--accent-soft)"
            fillOpacity={0.32}
            stroke="var(--text-primary)"
            strokeWidth={2.3}
            strokeLinejoin="round"
          />

          {/* Equal side tick marks */}
          {spec.showEqualSideTicks?.includes('ab')
            ? renderTickMarks(vertices.a, vertices.b, 1, 'var(--accent-primary)', 'eq-ab')
            : null}
          {spec.showEqualSideTicks?.includes('bc')
            ? renderTickMarks(vertices.b, vertices.c, 1, 'var(--accent-primary)', 'eq-bc')
            : null}
          {spec.showEqualSideTicks?.includes('ca')
            ? renderTickMarks(vertices.c, vertices.a, 1, 'var(--accent-primary)', 'eq-ca')
            : null}

          {/* Side lengths */}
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
                const dir = outwardDir(mid, centroid);
                return (
                  <text
                    key={`slen-${side.key}`}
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

          {/* Interior angle labels */}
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
                const toC = vecNormalize(vecSub(centroid, ang.pt)) ?? { x: 0, y: 1 };
                const pos = vecAdd(ang.pt, vecScale(toC, 22));
                return (
                  <text
                    key={`ang-${ang.key}`}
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

          {/* Marked point (e.g. converse Q equidistant from A, B) */}
          {spec.markedPoint ? (
            <g>
              {(spec.markedPoint.connectTo ?? []).map((vKey, i) => {
                const target = getTriangleVertexPoint(vertices, vKey);
                const mid = computeMidpoint(spec.markedPoint!.point, target);
                const lbl = spec.markedPoint?.distanceLabels?.[i];
                return (
                  <g key={`mp-${vKey}`}>
                    <line
                      x1={spec.markedPoint!.point.x}
                      y1={spec.markedPoint!.point.y}
                      x2={target.x}
                      y2={target.y}
                      stroke="#6d28d9"
                      strokeWidth={1.8}
                      strokeDasharray="4 3"
                    />
                    {lbl ? (
                      <text
                        x={mid.x - 10}
                        y={mid.y - 5}
                        className="fill-[#6d28d9] dark:fill-violet-300 font-mono-tabular text-[10px] font-bold"
                      >
                        {lbl}
                      </text>
                    ) : null}
                  </g>
                );
              })}
              <circle
                cx={spec.markedPoint.point.x}
                cy={spec.markedPoint.point.y}
                r={4.5}
                fill="#6d28d9"
              />
              <text
                x={spec.markedPoint.point.x + 8}
                y={spec.markedPoint.point.y - 6}
                className="fill-[#6d28d9] dark:fill-violet-300 text-[11px] font-bold"
              >
                {spec.markedPoint.label}
              </text>
            </g>
          ) : null}

          {/* Special Line Overlays */}
          {(spec.overlays ?? []).map(renderOverlay)}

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
                  strokeWidth={2.6}
                  strokeDasharray={st.dash}
                  strokeLinecap="round"
                />
                <circle cx={seg.p1.x} cy={seg.p1.y} r={3.5} fill={st.stroke} />
                <circle cx={seg.p2.x} cy={seg.p2.y} r={3.5} fill={st.stroke} />
                <text
                  x={(seg.p1.x + seg.p2.x) / 2 + 6}
                  y={(seg.p1.y + seg.p2.y) / 2 - 6}
                  className="fill-[var(--text-primary)] font-mono-tabular text-[10px] font-bold"
                >
                  #{idx + 1} ({st.badge})
                </text>
              </g>
            );
          })}

          {/* Active Draft Construction Segment */}
          {draftSegment ? (
            <g>
              <line
                x1={draftSegment.p1.x}
                y1={draftSegment.p1.y}
                x2={draftSegment.p2.x}
                y2={draftSegment.p2.y}
                stroke={TOOL_STYLE[draftSegment.tool].stroke}
                strokeWidth={2.8}
                strokeDasharray={TOOL_STYLE[draftSegment.tool].dash}
                strokeLinecap="round"
              />
              {(['p1', 'p2'] as const).map((ep) => {
                const pt = draftSegment[ep];
                const isSel = selectedEndpoint === ep;
                return (
                  <g
                    key={`ep-${ep}`}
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
                      r={isSel ? 7 : 5.5}
                      fill={isSel ? TOOL_STYLE[draftSegment.tool].stroke : 'var(--bg-surface)'}
                      stroke={TOOL_STYLE[draftSegment.tool].stroke}
                      strokeWidth={2.4}
                    />
                    <text
                      x={pt.x + 9}
                      y={pt.y - 8}
                      className="fill-[var(--text-primary)] font-mono-tabular text-[10px] font-bold"
                    >
                      {ep === 'p1' ? 'P₁' : 'P₂'}
                    </text>
                  </g>
                );
              })}
            </g>
          ) : null}

          {/* Vertex Markers & Draggable Handles */}
          {vertexKeys.map((key) => {
            const pt = vertices[key];
            const out = outwardDir(pt, centroid);
            const labelPos = vecAdd(pt, vecScale(out, 16));
            const isSel = interactiveVertices && selectedVertex === key;
            return (
              <g
                key={`vtx-${key}`}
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
                  r={interactiveVertices ? (isSel ? 6.8 : 5.5) : 4}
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

          {/* Custom text labels */}
          {(spec.customLabels ?? []).map((lbl, idx) => (
            <text
              key={`clbl-${idx}`}
              x={lbl.x}
              y={lbl.y}
              textAnchor="middle"
              className="fill-[var(--text-primary)] font-mono-tabular text-[10px] font-semibold"
            >
              {lbl.text}
            </text>
          ))}

          {spec.notToScale ? (
            <text
              x={374}
              y={-4}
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

export function getSegmentMidpointDistanceNote(p1: Point2D, p2: Point2D, pt: Point2D): {
  left: number;
  right: number;
} {
  const proj = projectPointOntoLine(pt, p1, p2);
  if (!proj) return { left: 0, right: 0 };
  return {
    left: vecDistance(p1, proj.foot),
    right: vecDistance(proj.foot, p2),
  };
}
