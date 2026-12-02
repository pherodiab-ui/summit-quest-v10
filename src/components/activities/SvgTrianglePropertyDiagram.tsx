import React, { useRef, useState } from 'react';
import {
  clampPointToCanvas,
  computeTriangleMeasurements,
  getTriangleCentroid,
  TRIANGLE_CANVAS_BOUNDS,
} from '../../algorithms/triangleMath';
import {
  computeBrokenSegmentGeometry,
  computeExtensionRayGeometry,
  constructTriangleVerticesFromAngles,
  constructTriangleVerticesFromSides,
  evaluateTriangleInequality,
} from '../../algorithms/trianglePropertiesMath';
import { PROPERTIES_DEFAULT_TRIANGLE } from '../../constants/trianglePropertiesContent';
import { Point2D, TrianglePropertyDiagramSpec, TriangleVertices } from '../../types';

export interface SvgTrianglePropertyDiagramProps {
  spec: TrianglePropertyDiagramSpec;
  interactive?: boolean;
  selectedVertex?: 'a' | 'b' | 'c';
  onSelectVertex?: (v: 'a' | 'b' | 'c') => void;
  onMoveVertex?: (v: 'a' | 'b' | 'c', pt: Point2D) => void;
  className?: string;
}

function unitVec(from: Point2D, to: Point2D): Point2D {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy);
  if (len <= 1e-6) return { x: 1, y: 0 };
  return { x: dx / len, y: dy / len };
}

function outwardNormal(p1: Point2D, p2: Point2D, centroid: Point2D): Point2D {
  const mid = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
  const dir = unitVec(p1, p2);
  let nx = -dir.y;
  let ny = dir.x;
  if ((mid.x - centroid.x) * nx + (mid.y - centroid.y) * ny < 0) {
    nx = -nx;
    ny = -ny;
  }
  return { x: nx, y: ny };
}

function renderTickMarks(p1: Point2D, p2: Point2D, count = 1): React.ReactNode {
  const dir = unitVec(p1, p2);
  const nx = -dir.y;
  const ny = dir.x;
  const midX = (p1.x + p2.x) / 2;
  const midY = (p1.y + p2.y) / 2;
  const spacing = 5;
  const halfTick = 6.5;
  const start = -((count - 1) * spacing) / 2;
  return (
    <g>
      {Array.from({ length: count }).map((_, i) => {
        const off = start + i * spacing;
        const cx = midX + dir.x * off;
        const cy = midY + dir.y * off;
        return (
          <line
            key={i}
            x1={cx - nx * halfTick}
            y1={cy - ny * halfTick}
            x2={cx + nx * halfTick}
            y2={cy + ny * halfTick}
            stroke="var(--accent-primary)"
            strokeWidth={2.2}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
}

function renderRightBox(vertex: Point2D, adj1: Point2D, adj2: Point2D, size = 14): React.ReactNode {
  const u1 = unitVec(vertex, adj1);
  const u2 = unitVec(vertex, adj2);
  const p1 = { x: vertex.x + u1.x * size, y: vertex.y + u1.y * size };
  const p2 = { x: vertex.x + u1.x * size + u2.x * size, y: vertex.y + u1.y * size + u2.y * size };
  const p3 = { x: vertex.x + u2.x * size, y: vertex.y + u2.y * size };
  return (
    <path
      d={`M ${p1.x} ${p1.y} L ${p2.x} ${p2.y} L ${p3.x} ${p3.y}`}
      fill="none"
      stroke="var(--accent-primary)"
      strokeWidth={2.2}
    />
  );
}

function renderAngleSector(
  vertex: Point2D,
  ray1End: Point2D,
  ray2End: Point2D,
  radius: number,
  stroke: string,
  fill?: string,
  doubleArc = false
): React.ReactNode {
  const u1 = unitVec(vertex, ray1End);
  const u2 = unitVec(vertex, ray2End);
  const p1 = { x: vertex.x + u1.x * radius, y: vertex.y + u1.y * radius };
  const p2 = { x: vertex.x + u2.x * radius, y: vertex.y + u2.y * radius };
  const cross = u1.x * u2.y - u1.y * u2.x;
  const sweep = cross >= 0 ? 1 : 0;

  const r2 = radius + 4;
  const q1 = { x: vertex.x + u1.x * r2, y: vertex.y + u1.y * r2 };
  const q2 = { x: vertex.x + u2.x * r2, y: vertex.y + u2.y * r2 };

  return (
    <g>
      {fill ? (
        <path
          d={`M ${vertex.x} ${vertex.y} L ${p1.x} ${p1.y} A ${radius} ${radius} 0 0 ${sweep} ${p2.x} ${p2.y} Z`}
          fill={fill}
        />
      ) : null}
      <path
        d={`M ${p1.x} ${p1.y} A ${radius} ${radius} 0 0 ${sweep} ${p2.x} ${p2.y}`}
        fill="none"
        stroke={stroke}
        strokeWidth={2.2}
      />
      {doubleArc ? (
        <path
          d={`M ${q1.x} ${q1.y} A ${r2} ${r2} 0 0 ${sweep} ${q2.x} ${q2.y}`}
          fill="none"
          stroke={stroke}
          strokeWidth={1.6}
        />
      ) : null}
    </g>
  );
}

function getInwardLabelPos(
  vertex: Point2D,
  adj1: Point2D,
  adj2: Point2D,
  centroid: Point2D,
  dist = 36
): Point2D {
  const u1 = unitVec(vertex, adj1);
  const u2 = unitVec(vertex, adj2);
  let bx = u1.x + u2.x;
  let by = u1.y + u2.y;
  const len = Math.hypot(bx, by);
  if (len <= 1e-5) {
    const cDir = unitVec(vertex, centroid);
    bx = cDir.x;
    by = cDir.y;
  } else {
    bx /= len;
    by /= len;
  }
  return {
    x: Math.max(20, Math.min(TRIANGLE_CANVAS_BOUNDS.width - 20, vertex.x + bx * dist)),
    y: Math.max(18, Math.min(TRIANGLE_CANVAS_BOUNDS.height - 14, vertex.y + by * dist)),
  };
}

export const SvgTrianglePropertyDiagram: React.FC<SvgTrianglePropertyDiagramProps> = ({
  spec,
  interactive = false,
  selectedVertex = 'a',
  onSelectVertex,
  onMoveVertex,
  className = '',
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draggingKey, setDraggingKey] = useState<'a' | 'b' | 'c' | null>(null);

  const clientToSvgPoint = (clientX: number, clientY: number): Point2D | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const x = ((clientX - rect.left) * TRIANGLE_CANVAS_BOUNDS.width) / rect.width;
    const y = ((clientY - rect.top) * TRIANGLE_CANVAS_BOUNDS.height) / rect.height;
    return clampPointToCanvas({ x, y });
  };

  // Handle Side-Length / Triangle-Inequality Spec
  if (spec.kind === 'triangle-sides') {
    const evalRes = evaluateTriangleInequality(spec.sideAB, spec.sideBC, spec.sideCA);
    const built = constructTriangleVerticesFromSides(spec.sideAB, spec.sideBC, spec.sideCA);
    const unit = spec.unitLabel ? ` ${spec.unitLabel}` : '';
    const lblAB = spec.labels?.ab ?? `${spec.sideAB}${unit}`;
    const lblBC = spec.labels?.bc ?? `${spec.sideBC}${unit}`;
    const lblCA = spec.labels?.ca ?? `${spec.sideCA}${unit}`;

    return (
      <div
        className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 flex flex-col items-center justify-center ${className}`}
      >
        {spec.notToScale ? (
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
            Not Drawn to Scale
          </p>
        ) : null}

        {built.valid && built.vertices ? (
          <svg
            viewBox={`0 0 ${TRIANGLE_CANVAS_BOUNDS.width} ${TRIANGLE_CANVAS_BOUNDS.height}`}
            className="w-full max-w-[380px] h-auto"
            role="img"
            aria-label={`Valid triangle with sides ${lblAB}, ${lblBC}, ${lblCA}`}
          >
            {(() => {
              const v = built.vertices!;
              const centroid = getTriangleCentroid(v);
              const edges: { key: 'ab' | 'bc' | 'ca'; p1: Point2D; p2: Point2D; label: string }[] = [
                { key: 'ab', p1: v.a, p2: v.b, label: lblAB },
                { key: 'bc', p1: v.b, p2: v.c, label: lblBC },
                { key: 'ca', p1: v.c, p2: v.a, label: lblCA },
              ];
              const verts: { key: 'a' | 'b' | 'c'; label: string; pt: Point2D; a1: Point2D; a2: Point2D }[] = [
                { key: 'a', label: 'A', pt: v.a, a1: v.b, a2: v.c },
                { key: 'b', label: 'B', pt: v.b, a1: v.a, a2: v.c },
                { key: 'c', label: 'C', pt: v.c, a1: v.a, a2: v.b },
              ];
              return (
                <>
                  <polygon
                    points={`${v.a.x},${v.a.y} ${v.b.x},${v.b.y} ${v.c.x},${v.c.y}`}
                    fill="var(--accent-soft)"
                    fillOpacity={0.55}
                  />
                  {edges.map((e) => {
                    const midX = (e.p1.x + e.p2.x) / 2;
                    const midY = (e.p1.y + e.p2.y) / 2;
                    const n = outwardNormal(e.p1, e.p2, centroid);
                    return (
                      <g key={e.key}>
                        <line
                          x1={e.p1.x}
                          y1={e.p1.y}
                          x2={e.p2.x}
                          y2={e.p2.y}
                          stroke="var(--text-primary)"
                          strokeWidth={2.8}
                          strokeLinecap="round"
                        />
                        <text
                          x={Math.max(26, Math.min(334, midX + n.x * 18))}
                          y={Math.max(16, Math.min(248, midY + n.y * 18)) + 4}
                          textAnchor="middle"
                          className="fill-[var(--text-primary)] font-mono-tabular text-[11px] font-bold"
                        >
                          {e.label}
                        </text>
                      </g>
                    );
                  })}
                  {verts.map((vt) => {
                    const out = unitVec(centroid, vt.pt);
                    const angleTxt = spec.angleLabels?.[vt.key];
                    const inPos = getInwardLabelPos(vt.pt, vt.a1, vt.a2, centroid, 34);
                    return (
                      <g key={vt.key}>
                        <circle
                          cx={vt.pt.x}
                          cy={vt.pt.y}
                          r={4.5}
                          fill="var(--bg-surface)"
                          stroke="var(--accent-primary)"
                          strokeWidth={2.5}
                        />
                        <text
                          x={Math.max(14, Math.min(346, vt.pt.x + out.x * 18))}
                          y={Math.max(16, Math.min(248, vt.pt.y + out.y * 18)) + 4}
                          textAnchor="middle"
                          className="fill-[var(--text-primary)] text-xs font-bold"
                        >
                          {vt.label}
                        </text>
                        {angleTxt ? (
                          <text
                            x={inPos.x}
                            y={inPos.y + 4}
                            textAnchor="middle"
                            className="fill-[var(--accent-primary)] font-mono-tabular text-[11px] font-bold"
                          >
                            {angleTxt}
                          </text>
                        ) : null}
                      </g>
                    );
                  })}
                </>
              );
            })()}
          </svg>
        ) : (
          (() => {
            const broken = computeBrokenSegmentGeometry(spec.sideAB, spec.sideBC, spec.sideCA);
            const isDeg = evalRes.status === 'degenerate';
            return (
              <svg
                viewBox={`0 0 ${TRIANGLE_CANVAS_BOUNDS.width} ${TRIANGLE_CANVAS_BOUNDS.height}`}
                className="w-full max-w-[380px] h-auto"
                role="img"
                aria-label={`${isDeg ? 'Degenerate flat segment' : 'Impossible open segments'} with lengths ${lblAB}, ${lblBC}, ${lblCA}`}
              >
                {/* Status Banner inside SVG */}
                <text
                  x={180}
                  y={36}
                  textAnchor="middle"
                  className="fill-amber-700 dark:fill-amber-300 text-xs font-bold"
                >
                  {isDeg
                    ? 'Degenerate Boundary: Segments Collapse Flat (0 Area)'
                    : 'Impossible Triangle: Segments Leave an Open Gap'}
                </text>

                {/* Base Segment BC */}
                <line
                  x1={broken.b.x}
                  y1={broken.b.y}
                  x2={broken.c.x}
                  y2={broken.c.y}
                  stroke="var(--text-primary)"
                  strokeWidth={3.2}
                  strokeLinecap="round"
                />
                <text
                  x={(broken.b.x + broken.c.x) / 2}
                  y={broken.b.y + 22}
                  textAnchor="middle"
                  className="fill-[var(--text-primary)] font-mono-tabular text-xs font-bold"
                >
                  {lblBC}
                </text>

                {/* Left arm BA */}
                <line
                  x1={broken.b.x}
                  y1={broken.b.y}
                  x2={broken.armAFromB.x}
                  y2={broken.armAFromB.y}
                  stroke="var(--accent-primary)"
                  strokeWidth={3}
                  strokeLinecap="round"
                />
                <text
                  x={(broken.b.x + broken.armAFromB.x) / 2}
                  y={(broken.b.y + broken.armAFromB.y) / 2 - 12}
                  textAnchor="middle"
                  className="fill-[var(--accent-primary)] font-mono-tabular text-xs font-bold"
                >
                  {lblAB}
                </text>

                {/* Right arm CA */}
                <line
                  x1={broken.c.x}
                  y1={broken.c.y}
                  x2={broken.armAFromC.x}
                  y2={broken.armAFromC.y}
                  stroke="#b45309"
                  strokeWidth={3}
                  strokeLinecap="round"
                />
                <text
                  x={(broken.c.x + broken.armAFromC.x) / 2}
                  y={(broken.c.y + broken.armAFromC.y) / 2 - 12}
                  textAnchor="middle"
                  className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-xs font-bold"
                >
                  {lblCA}
                </text>

                {/* Dashed gap indicator if impossible */}
                {!isDeg ? (
                  <line
                    x1={broken.armAFromB.x}
                    y1={broken.armAFromB.y}
                    x2={broken.armAFromC.x}
                    y2={broken.armAFromC.y}
                    stroke="#dc2626"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                  />
                ) : null}

                <circle cx={broken.b.x} cy={broken.b.y} r={4.5} fill="var(--text-primary)" />
                <circle cx={broken.c.x} cy={broken.c.y} r={4.5} fill="var(--text-primary)" />
                <circle
                  cx={broken.armAFromB.x}
                  cy={broken.armAFromB.y}
                  r={4.5}
                  fill="var(--bg-surface)"
                  stroke="var(--accent-primary)"
                  strokeWidth={2.2}
                />
                <circle
                  cx={broken.armAFromC.x}
                  cy={broken.armAFromC.y}
                  r={4.5}
                  fill="var(--bg-surface)"
                  stroke="#b45309"
                  strokeWidth={2.2}
                />
                <text x={broken.b.x - 14} y={broken.b.y + 4} className="fill-[var(--text-primary)] text-xs font-bold">
                  B
                </text>
                <text x={broken.c.x + 10} y={broken.c.y + 4} className="fill-[var(--text-primary)] text-xs font-bold">
                  C
                </text>
              </svg>
            );
          })()
        )}

        {spec.caption ? (
          <p className="mt-2 text-xs font-medium text-center text-[var(--text-secondary)]">
            {spec.caption}
          </p>
        ) : null}
      </div>
    );
  }

  // Handle Parallel-Line + Triangle Spec
  if (spec.kind === 'parallel-triangle') {
    const apex = { x: 180, y: 66 };
    const baseY = 202;
    const height = baseY - apex.y;
    const clampDeg = (d: number) => Math.max(25, Math.min(82, d));
    const leftDx = height / Math.tan((clampDeg(spec.topLeftAngleDeg) * Math.PI) / 180);
    const rightDx = height / Math.tan((clampDeg(spec.topRightAngleDeg) * Math.PI) / 180);
    const ptB = { x: Math.max(40, apex.x - leftDx), y: baseY };
    const ptC = { x: Math.min(320, apex.x + rightDx), y: baseY };

    return (
      <div
        className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 flex flex-col items-center justify-center ${className}`}
      >
        {spec.notToScale ? (
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
            Not Drawn to Scale
          </p>
        ) : null}
        <svg
          viewBox={`0 0 ${TRIANGLE_CANVAS_BOUNDS.width} ${TRIANGLE_CANVAS_BOUNDS.height}`}
          className="w-full max-w-[380px] h-auto"
          role="img"
          aria-label="Triangle nested between two parallel lines"
        >
          {/* Parallel top line DE */}
          <line x1={26} y1={apex.y} x2={334} y2={apex.y} stroke="var(--text-primary)" strokeWidth={2.4} />
          {/* Parallel bottom line extending BC */}
          <line x1={26} y1={baseY} x2={334} y2={baseY} stroke="var(--text-primary)" strokeWidth={2.4} />

          {/* Parallel chevron arrows */}
          <path d="M 60 60 L 68 66 L 60 72" fill="none" stroke="var(--accent-primary)" strokeWidth={2.2} />
          <path d="M 60 196 L 68 202 L 60 208" fill="none" stroke="var(--accent-primary)" strokeWidth={2.2} />

          {/* Triangle fill & sides */}
          <polygon
            points={`${apex.x},${apex.y} ${ptB.x},${ptB.y} ${ptC.x},${ptC.y}`}
            fill="var(--accent-soft)"
            fillOpacity={0.55}
          />
          <line x1={apex.x} y1={apex.y} x2={ptB.x} y2={ptB.y} stroke={spec.highlightLeftZ ? 'var(--accent-primary)' : 'var(--text-primary)'} strokeWidth={3} />
          <line x1={apex.x} y1={apex.y} x2={ptC.x} y2={ptC.y} stroke={spec.highlightRightZ ? '#b45309' : 'var(--text-primary)'} strokeWidth={3} />

          {/* Arcs */}
          {renderAngleSector(apex, { x: 26, y: apex.y }, ptB, 24, 'var(--accent-primary)', 'var(--accent-soft)')}
          {renderAngleSector(apex, ptC, { x: 334, y: apex.y }, 24, '#b45309')}
          {renderAngleSector(apex, ptB, ptC, 28, 'var(--text-secondary)')}
          {renderAngleSector(ptB, apex, ptC, 26, 'var(--accent-primary)', undefined, true)}
          {renderAngleSector(ptC, ptB, apex, 26, '#b45309')}

          {/* Labels */}
          <text x={32} y={apex.y - 10} className="fill-[var(--text-muted)] text-xs font-bold">D</text>
          <text x={324} y={apex.y - 10} className="fill-[var(--text-muted)] text-xs font-bold">E</text>
          <text x={apex.x} y={apex.y - 12} textAnchor="middle" className="fill-[var(--text-primary)] text-xs font-bold">A</text>
          <text x={ptB.x - 10} y={ptB.y + 18} textAnchor="middle" className="fill-[var(--text-primary)] text-xs font-bold">B</text>
          <text x={ptC.x + 10} y={ptC.y + 18} textAnchor="middle" className="fill-[var(--text-primary)] text-xs font-bold">C</text>

          <text x={apex.x - 42} y={apex.y + 22} textAnchor="middle" className="fill-[var(--accent-primary)] font-mono-tabular text-[11px] font-bold">
            {spec.labels.topLeft}
          </text>
          <text x={apex.x + 42} y={apex.y + 22} textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[11px] font-bold">
            {spec.labels.topRight}
          </text>
          <text x={apex.x} y={apex.y + 44} textAnchor="middle" className="fill-[var(--text-primary)] font-mono-tabular text-[11px] font-bold">
            {spec.labels.apexInterior}
          </text>
          {spec.labels.leftBase ? (
            <text x={ptB.x + 36} y={ptB.y - 12} textAnchor="middle" className="fill-[var(--accent-primary)] font-mono-tabular text-[11px] font-bold">
              {spec.labels.leftBase}
            </text>
          ) : null}
          {spec.labels.rightBase ? (
            <text x={ptC.x - 36} y={ptC.y - 12} textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 font-mono-tabular text-[11px] font-bold">
              {spec.labels.rightBase}
            </text>
          ) : null}

          <circle cx={apex.x} cy={apex.y} r={4.5} fill="var(--bg-surface)" stroke="var(--accent-primary)" strokeWidth={2.2} />
          <circle cx={ptB.x} cy={ptB.y} r={4.5} fill="var(--bg-surface)" stroke="var(--accent-primary)" strokeWidth={2.2} />
          <circle cx={ptC.x} cy={ptC.y} r={4.5} fill="var(--bg-surface)" stroke="var(--accent-primary)" strokeWidth={2.2} />
        </svg>
        {spec.caption ? (
          <p className="mt-2 text-xs font-medium text-center text-[var(--text-secondary)]">
            {spec.caption}
          </p>
        ) : null}
      </div>
    );
  }

  // Handle 'interior-angles' or 'exterior-angle'
  const resolvedVertices: TriangleVertices = spec.vertices
    ? spec.vertices
    : spec.anglesDeg
    ? constructTriangleVerticesFromAngles(
        spec.anglesDeg[0],
        spec.anglesDeg[1],
        spec.anglesDeg[2],
        spec.rotationDeg ?? 0
      )
    : PROPERTIES_DEFAULT_TRIANGLE;

  const centroid = getTriangleCentroid(resolvedVertices);
  const measurements = computeTriangleMeasurements(resolvedVertices);

  const vertList: {
    key: 'a' | 'b' | 'c';
    label: 'A' | 'B' | 'C';
    pt: Point2D;
    adj1: Point2D;
    adj2: Point2D;
  }[] = [
    { key: 'a', label: 'A', pt: resolvedVertices.a, adj1: resolvedVertices.b, adj2: resolvedVertices.c },
    { key: 'b', label: 'B', pt: resolvedVertices.b, adj1: resolvedVertices.a, adj2: resolvedVertices.c },
    { key: 'c', label: 'C', pt: resolvedVertices.c, adj1: resolvedVertices.a, adj2: resolvedVertices.b },
  ];

  const edgeList: { key: 'ab' | 'bc' | 'ca'; p1: Point2D; p2: Point2D }[] = [
    { key: 'ab', p1: resolvedVertices.a, p2: resolvedVertices.b },
    { key: 'bc', p1: resolvedVertices.b, p2: resolvedVertices.c },
    { key: 'ca', p1: resolvedVertices.c, p2: resolvedVertices.a },
  ];

  const extGeom =
    spec.kind === 'exterior-angle'
      ? computeExtensionRayGeometry(resolvedVertices, spec.extendRay, 78)
      : null;

  return (
    <div
      className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 flex flex-col items-center justify-center ${className}`}
    >
      {spec.notToScale ? (
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
          Not Drawn to Scale
        </p>
      ) : null}

      <svg
        ref={svgRef}
        viewBox={`0 0 ${TRIANGLE_CANVAS_BOUNDS.width} ${TRIANGLE_CANVAS_BOUNDS.height}`}
        className={`w-full max-w-[380px] h-auto ${interactive ? 'touch-none select-none' : ''}`}
        role="img"
        aria-label={
          spec.kind === 'exterior-angle'
            ? `Triangle ABC with extended side forming exterior angle at vertex ${extGeom?.extVertexKey.toUpperCase()}`
            : `Triangle ABC geometry diagram`
        }
        onPointerMove={(e) => {
          if (!interactive || !draggingKey || !onMoveVertex) return;
          const pt = clientToSvgPoint(e.clientX, e.clientY);
          if (pt) onMoveVertex(draggingKey, pt);
        }}
        onPointerUp={() => setDraggingKey(null)}
        onPointerCancel={() => setDraggingKey(null)}
      >
        <polygon
          points={`${resolvedVertices.a.x},${resolvedVertices.a.y} ${resolvedVertices.b.x},${resolvedVertices.b.y} ${resolvedVertices.c.x},${resolvedVertices.c.y}`}
          fill="var(--accent-soft)"
          fillOpacity={0.5}
        />

        {/* Extended ray & exterior sector when exterior-angle */}
        {spec.kind === 'exterior-angle' && extGeom ? (
          <g>
            <line
              x1={extGeom.extVertex.x}
              y1={extGeom.extVertex.y}
              x2={extGeom.rayEnd.x}
              y2={extGeom.rayEnd.y}
              stroke="var(--accent-primary)"
              strokeWidth={2.8}
              strokeDasharray="6 3"
              strokeLinecap="round"
            />
            {renderAngleSector(
              extGeom.extVertex,
              extGeom.adjacentInteriorEnd,
              extGeom.rayEnd,
              28,
              'var(--accent-primary)',
              'var(--accent-soft)'
            )}
            {(() => {
              const u1 = unitVec(extGeom.extVertex, extGeom.adjacentInteriorEnd);
              const u2 = unitVec(extGeom.extVertex, extGeom.rayEnd);
              let bx = u1.x + u2.x;
              let by = u1.y + u2.y;
              const len = Math.max(1e-5, Math.hypot(bx, by));
              bx /= len;
              by /= len;
              const lx = Math.max(24, Math.min(336, extGeom.extVertex.x + bx * 44));
              const ly = Math.max(18, Math.min(244, extGeom.extVertex.y + by * 44));
              const extText = spec.angleLabels?.exterior ?? '';
              return extText ? (
                <text
                  x={lx}
                  y={ly + 4}
                  textAnchor="middle"
                  className="fill-[var(--accent-primary)] font-mono-tabular text-[11px] font-bold"
                >
                  {extText}
                </text>
              ) : null;
            })()}
          </g>
        ) : null}

        {/* Corner arcs, right angle box, and angle labels */}
        {vertList.map((v) => {
          const isRight =
            spec.kind === 'interior-angles' && spec.rightAngleVertex === v.label;
          const isEqualArc =
            spec.kind === 'interior-angles' && spec.equalAngleArcs?.includes(v.label);
          const isRemote =
            spec.kind === 'exterior-angle' &&
            extGeom?.remoteVertices.includes(v.key);
          const isAdj =
            spec.kind === 'exterior-angle' && extGeom?.extVertexKey === v.key;
          const labelTxt = spec.angleLabels?.[v.key];
          const inPos = getInwardLabelPos(v.pt, v.adj1, v.adj2, centroid, 35);

          return (
            <g key={`ang-${v.key}`}>
              {isRight
                ? renderRightBox(v.pt, v.adj1, v.adj2)
                : isEqualArc
                ? renderAngleSector(v.pt, v.adj1, v.adj2, 22, 'var(--accent-primary)', undefined, true)
                : isRemote
                ? renderAngleSector(v.pt, v.adj1, v.adj2, 22, '#047857', undefined, false)
                : isAdj
                ? renderAngleSector(v.pt, v.adj1, v.adj2, 20, 'var(--text-secondary)', undefined, false)
                : labelTxt
                ? renderAngleSector(v.pt, v.adj1, v.adj2, 21, 'var(--text-secondary)')
                : null}
              {labelTxt ? (
                <text
                  x={inPos.x}
                  y={inPos.y + 4}
                  textAnchor="middle"
                  className={`font-mono-tabular text-[11px] font-bold ${
                    isRemote
                      ? 'fill-emerald-700 dark:fill-emerald-300'
                      : 'fill-[var(--text-primary)]'
                  }`}
                >
                  {labelTxt}
                </text>
              ) : null}
            </g>
          );
        })}

        {/* Triangle Sides + Tick Marks + Side Labels */}
        {edgeList.map((edge) => {
          const hasTick = spec.equalSideTicks?.includes(edge.key) ?? false;
          const sideLbl = spec.kind === 'interior-angles' ? spec.sideLabels?.[edge.key] : undefined;
          const midX = (edge.p1.x + edge.p2.x) / 2;
          const midY = (edge.p1.y + edge.p2.y) / 2;
          const n = outwardNormal(edge.p1, edge.p2, centroid);
          return (
            <g key={`edge-${edge.key}`}>
              <line
                x1={edge.p1.x}
                y1={edge.p1.y}
                x2={edge.p2.x}
                y2={edge.p2.y}
                stroke="var(--text-primary)"
                strokeWidth={2.8}
                strokeLinecap="round"
              />
              {hasTick ? renderTickMarks(edge.p1, edge.p2, 1) : null}
              {sideLbl ? (
                <text
                  x={Math.max(36, Math.min(324, midX + n.x * 19))}
                  y={Math.max(16, Math.min(248, midY + n.y * 19)) + 4}
                  textAnchor="middle"
                  className="fill-[var(--text-primary)] font-mono-tabular text-[11px] font-bold"
                >
                  {sideLbl}
                </text>
              ) : null}
            </g>
          );
        })}

        {/* Vertices + Drag Handles */}
        {vertList.map((v) => {
          const out = unitVec(centroid, v.pt);
          const lx = Math.max(14, Math.min(346, v.pt.x + out.x * 17));
          const ly = Math.max(16, Math.min(246, v.pt.y + out.y * 17));
          const isSelected = interactive && selectedVertex === v.key;
          return (
            <g key={`v-${v.key}`}>
              {interactive ? (
                <circle
                  cx={v.pt.x}
                  cy={v.pt.y}
                  r={22}
                  fill="transparent"
                  className="cursor-grab active:cursor-grabbing"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    e.currentTarget.ownerSVGElement?.setPointerCapture(e.pointerId);
                    setDraggingKey(v.key);
                    onSelectVertex?.(v.key);
                  }}
                />
              ) : null}
              {isSelected ? (
                <circle
                  cx={v.pt.x}
                  cy={v.pt.y}
                  r={12}
                  fill="none"
                  stroke="var(--accent-primary)"
                  strokeWidth={2}
                  strokeDasharray="3 2"
                  pointerEvents="none"
                />
              ) : null}
              <circle
                cx={v.pt.x}
                cy={v.pt.y}
                r={interactive ? 7.5 : 4.5}
                fill={isSelected ? 'var(--accent-primary)' : 'var(--bg-surface)'}
                stroke="var(--accent-primary)"
                strokeWidth={2.4}
                pointerEvents="none"
              />
              <text
                x={lx}
                y={ly + 4}
                textAnchor="middle"
                pointerEvents="none"
                className="fill-[var(--text-primary)] text-xs font-bold"
              >
                {v.label}
              </text>
            </g>
          );
        })}
      </svg>

      {spec.caption ? (
        <p className="mt-2 text-xs font-medium text-center text-[var(--text-secondary)]">
          {spec.caption}
        </p>
      ) : measurements.isValid && interactive ? (
        <p className="mt-2 text-xs font-mono-tabular text-center text-[var(--text-secondary)]">
          ∠A={measurements.angles.a}° · ∠B={measurements.angles.b}° · ∠C={measurements.angles.c}°
        </p>
      ) : null}
    </div>
  );
};
