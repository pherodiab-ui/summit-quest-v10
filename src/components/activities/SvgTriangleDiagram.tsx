import React, { useRef, useState } from 'react';
import {
  clampPointToCanvas,
  computeTriangleMeasurements,
  getTriangleCentroid,
  TRIANGLE_CANVAS_BOUNDS,
} from '../../algorithms/triangleMath';
import { Point2D, TriangleDiagramDisplayOptions, TriangleVertices } from '../../types';

export interface SvgTriangleDiagramProps {
  vertices: TriangleVertices;
  options?: TriangleDiagramDisplayOptions;
  interactive?: boolean;
  selectedVertex?: 'a' | 'b' | 'c';
  snapToGrid?: boolean;
  gridStepPx?: number;
  onSelectVertex?: (vertex: 'a' | 'b' | 'c') => void;
  onMoveVertex?: (vertex: 'a' | 'b' | 'c', nextPoint: Point2D) => void;
  className?: string;
}

function unitVector(from: Point2D, to: Point2D): Point2D {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy);
  if (len <= 1e-6) return { x: 1, y: 0 };
  return { x: dx / len, y: dy / len };
}

function outwardSideNormal(p1: Point2D, p2: Point2D, centroid: Point2D): Point2D {
  const mid = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
  const dir = unitVector(p1, p2);
  let nx = -dir.y;
  let ny = dir.x;
  // Ensure normal points away from centroid
  const dot = (mid.x - centroid.x) * nx + (mid.y - centroid.y) * ny;
  if (dot < 0) {
    nx = -nx;
    ny = -ny;
  }
  return { x: nx, y: ny };
}

function renderSideTickMarks(
  p1: Point2D,
  p2: Point2D,
  count: number,
  strokeColor = 'var(--accent-primary)'
): React.ReactNode {
  if (count <= 0) return null;
  const dir = unitVector(p1, p2);
  const nx = -dir.y;
  const ny = dir.x;
  const midX = (p1.x + p2.x) / 2;
  const midY = (p1.y + p2.y) / 2;
  const spacing = 5.5;
  const halfTick = 6.5;

  const lines: React.ReactNode[] = [];
  const startOffset = -((count - 1) * spacing) / 2;
  for (let i = 0; i < count; i += 1) {
    const offset = startOffset + i * spacing;
    const cx = midX + dir.x * offset;
    const cy = midY + dir.y * offset;
    lines.push(
      <line
        key={i}
        x1={cx - nx * halfTick}
        y1={cy - ny * halfTick}
        x2={cx + nx * halfTick}
        y2={cy + ny * halfTick}
        stroke={strokeColor}
        strokeWidth={2.2}
        strokeLinecap="round"
      />
    );
  }
  return <g>{lines}</g>;
}

function renderCornerRightBox(
  vertex: Point2D,
  adj1: Point2D,
  adj2: Point2D,
  size = 15
): React.ReactNode {
  const u1 = unitVector(vertex, adj1);
  const u2 = unitVector(vertex, adj2);
  const p1 = { x: vertex.x + u1.x * size, y: vertex.y + u1.y * size };
  const p2 = {
    x: vertex.x + u1.x * size + u2.x * size,
    y: vertex.y + u1.y * size + u2.y * size,
  };
  const p3 = { x: vertex.x + u2.x * size, y: vertex.y + u2.y * size };
  return (
    <path
      d={`M ${p1.x} ${p1.y} L ${p2.x} ${p2.y} L ${p3.x} ${p3.y}`}
      fill="none"
      stroke="var(--accent-primary)"
      strokeWidth={2.2}
      strokeLinejoin="round"
    />
  );
}

function renderCornerArc(
  vertex: Point2D,
  adj1: Point2D,
  adj2: Point2D,
  radius = 22,
  highlighted = false
): React.ReactNode {
  const u1 = unitVector(vertex, adj1);
  const u2 = unitVector(vertex, adj2);
  const p1 = { x: vertex.x + u1.x * radius, y: vertex.y + u1.y * radius };
  const p2 = { x: vertex.x + u2.x * radius, y: vertex.y + u2.y * radius };
  // Cross product determines sweep direction cleanly in SVG coordinates
  const cross = u1.x * u2.y - u1.y * u2.x;
  const sweepFlag = cross >= 0 ? 1 : 0;
  return (
    <path
      d={`M ${p1.x} ${p1.y} A ${radius} ${radius} 0 0 ${sweepFlag} ${p2.x} ${p2.y}`}
      fill="none"
      stroke={highlighted ? 'var(--accent-primary)' : 'var(--text-secondary)'}
      strokeWidth={highlighted ? 2.6 : 1.75}
    />
  );
}

export const SvgTriangleDiagram: React.FC<SvgTriangleDiagramProps> = ({
  vertices,
  options = {},
  interactive = false,
  selectedVertex = 'a',
  snapToGrid = false,
  gridStepPx = 10,
  onSelectVertex,
  onMoveVertex,
  className = '',
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draggingKey, setDraggingKey] = useState<'a' | 'b' | 'c' | null>(null);

  const unitScalePx = options.unitScalePx ?? 25;
  const unitLabel = options.unitLabel ?? 'u';
  const measurements = computeTriangleMeasurements(vertices, unitScalePx);
  const centroid = getTriangleCentroid(vertices);

  const showVertices = options.showVertices ?? true;
  const showSideTicks = options.showSideTicks ?? false;
  const showRightAngleBox = options.showRightAngleBox ?? true;
  const highlightSides = options.highlightSides ?? [];
  const highlightAngle = options.highlightAngle ?? null;

  const sideFlag = (key: 'ab' | 'bc' | 'ca'): boolean => {
    if (typeof options.showSideLengths === 'boolean') return options.showSideLengths;
    if (options.showSideLengths && typeof options.showSideLengths === 'object') {
      return Boolean(options.showSideLengths[key]);
    }
    return false;
  };

  const angleFlag = (key: 'a' | 'b' | 'c'): boolean => {
    if (typeof options.showAngles === 'boolean') return options.showAngles;
    if (options.showAngles && typeof options.showAngles === 'object') {
      return Boolean(options.showAngles[key]);
    }
    return false;
  };

  // Determine tick count per side consistently with computed classification
  const getTickCount = (edge: 'ab' | 'bc' | 'ca'): number => {
    if (!showSideTicks || !measurements.isValid) return 0;
    if (measurements.isEquilateral) return 1;
    if (measurements.sideClassExclusive === 'isosceles-exact') {
      const pairs = measurements.equalSidePairs;
      if (pairs.includes('ab-bc')) return edge === 'ab' || edge === 'bc' ? 1 : 2;
      if (pairs.includes('bc-ca')) return edge === 'bc' || edge === 'ca' ? 1 : 2;
      if (pairs.includes('ab-ca')) return edge === 'ab' || edge === 'ca' ? 1 : 2;
    }
    return edge === 'ab' ? 1 : edge === 'bc' ? 2 : 3;
  };

  const clientToSvgPoint = (clientX: number, clientY: number): Point2D | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    let x = ((clientX - rect.left) * TRIANGLE_CANVAS_BOUNDS.width) / rect.width;
    let y = ((clientY - rect.top) * TRIANGLE_CANVAS_BOUNDS.height) / rect.height;
    if (snapToGrid && gridStepPx > 1) {
      x = Math.round(x / gridStepPx) * gridStepPx;
      y = Math.round(y / gridStepPx) * gridStepPx;
    }
    return clampPointToCanvas({ x, y });
  };

  const vertexConfigs: {
    key: 'a' | 'b' | 'c';
    label: 'A' | 'B' | 'C';
    pt: Point2D;
    adj1: Point2D;
    adj2: Point2D;
    angleVal: number;
  }[] = [
    { key: 'a', label: 'A', pt: vertices.a, adj1: vertices.b, adj2: vertices.c, angleVal: measurements.angles.a },
    { key: 'b', label: 'B', pt: vertices.b, adj1: vertices.a, adj2: vertices.c, angleVal: measurements.angles.b },
    { key: 'c', label: 'C', pt: vertices.c, adj1: vertices.a, adj2: vertices.b, angleVal: measurements.angles.c },
  ];

  const edgeConfigs: {
    key: 'ab' | 'bc' | 'ca';
    p1: Point2D;
    p2: Point2D;
    formatted: string;
  }[] = [
    { key: 'ab', p1: vertices.a, p2: vertices.b, formatted: measurements.formattedSides.ab },
    { key: 'bc', p1: vertices.b, p2: vertices.c, formatted: measurements.formattedSides.bc },
    { key: 'ca', p1: vertices.c, p2: vertices.a, formatted: measurements.formattedSides.ca },
  ];

  const gridLines: React.ReactNode[] = [];
  if (interactive) {
    for (let x = 30; x < TRIANGLE_CANVAS_BOUNDS.width; x += 30) {
      gridLines.push(
        <line
          key={`gx-${x}`}
          x1={x}
          y1={16}
          x2={x}
          y2={TRIANGLE_CANVAS_BOUNDS.height - 16}
          stroke="var(--border-subtle)"
          strokeWidth={0.8}
          strokeDasharray="2 4"
        />
      );
    }
    for (let y = 30; y < TRIANGLE_CANVAS_BOUNDS.height; y += 30) {
      gridLines.push(
        <line
          key={`gy-${y}`}
          x1={16}
          y1={y}
          x2={TRIANGLE_CANVAS_BOUNDS.width - 16}
          y2={y}
          stroke="var(--border-subtle)"
          strokeWidth={0.8}
          strokeDasharray="2 4"
        />
      );
    }
  }

  return (
    <div
      className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 flex flex-col items-center justify-center ${className}`}
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${TRIANGLE_CANVAS_BOUNDS.width} ${TRIANGLE_CANVAS_BOUNDS.height}`}
        className={`w-full max-w-[380px] h-auto ${interactive ? 'touch-none select-none' : ''}`}
        role="img"
        aria-label={
          measurements.isValid
            ? `Triangle ABC, ${measurements.combinedLabel}. Sides AB ${measurements.formattedSides.ab}, BC ${measurements.formattedSides.bc}, CA ${measurements.formattedSides.ca}. Angles ${measurements.angles.a}°, ${measurements.angles.b}°, ${measurements.angles.c}°.`
            : 'Triangle diagram'
        }
        onPointerMove={(e) => {
          if (!interactive || !draggingKey || !onMoveVertex) return;
          const pt = clientToSvgPoint(e.clientX, e.clientY);
          if (pt) onMoveVertex(draggingKey, pt);
        }}
        onPointerUp={() => setDraggingKey(null)}
        onPointerCancel={() => setDraggingKey(null)}
      >
        {gridLines}

        {/* Filled Triangle Polygon */}
        <polygon
          points={`${vertices.a.x},${vertices.a.y} ${vertices.b.x},${vertices.b.y} ${vertices.c.x},${vertices.c.y}`}
          fill="var(--accent-soft)"
          fillOpacity={0.55}
        />

        {/* Interior Angle Arcs & Right Angle Box */}
        {measurements.isValid
          ? vertexConfigs.map((v) => {
              const isRightCorner =
                showRightAngleBox && measurements.rightAngleVertex === v.label;
              const isHighlighted = highlightAngle === v.label;
              if (isRightCorner) {
                return <g key={`ang-${v.key}`}>{renderCornerRightBox(v.pt, v.adj1, v.adj2)}</g>;
              }
              if (angleFlag(v.key) || isHighlighted) {
                return (
                  <g key={`ang-${v.key}`}>
                    {renderCornerArc(v.pt, v.adj1, v.adj2, 22, isHighlighted)}
                  </g>
                );
              }
              return null;
            })
          : null}

        {/* Triangle Sides + Optional Highlights & Tick Marks */}
        {edgeConfigs.map((edge) => {
          const isHighlighted = highlightSides.includes(edge.key);
          const tickCount = getTickCount(edge.key);
          return (
            <g key={`edge-${edge.key}`}>
              <line
                x1={edge.p1.x}
                y1={edge.p1.y}
                x2={edge.p2.x}
                y2={edge.p2.y}
                stroke={isHighlighted ? 'var(--accent-primary)' : 'var(--text-primary)'}
                strokeWidth={isHighlighted ? 3.5 : 2.8}
                strokeLinecap="round"
              />
              {tickCount > 0 ? renderSideTickMarks(edge.p1, edge.p2, tickCount) : null}
            </g>
          );
        })}

        {/* Side Length Labels (Placed Outward From Midpoints) */}
        {measurements.isValid
          ? edgeConfigs.map((edge) => {
              if (!sideFlag(edge.key)) return null;
              const midX = (edge.p1.x + edge.p2.x) / 2;
              const midY = (edge.p1.y + edge.p2.y) / 2;
              const normal = outwardSideNormal(edge.p1, edge.p2, centroid);
              const labelX = Math.max(24, Math.min(TRIANGLE_CANVAS_BOUNDS.width - 24, midX + normal.x * 18));
              const labelY = Math.max(16, Math.min(TRIANGLE_CANVAS_BOUNDS.height - 12, midY + normal.y * 18));
              return (
                <text
                  key={`slabel-${edge.key}`}
                  x={labelX}
                  y={labelY + 4}
                  textAnchor="middle"
                  className="fill-[var(--text-primary)] font-mono-tabular text-[11px] font-bold"
                >
                  {edge.formatted} {unitLabel}
                </text>
              );
            })
          : null}

        {/* Interior Angle Degree Labels (Placed Along Inward Bisector) */}
        {measurements.isValid
          ? vertexConfigs.map((v) => {
              if (!angleFlag(v.key)) return null;
              const u1 = unitVector(v.pt, v.adj1);
              const u2 = unitVector(v.pt, v.adj2);
              let bx = u1.x + u2.x;
              let by = u1.y + u2.y;
              const blen = Math.hypot(bx, by);
              if (blen <= 1e-5) {
                const toC = unitVector(v.pt, centroid);
                bx = toC.x;
                by = toC.y;
              } else {
                bx /= blen;
                by /= blen;
              }
              const offset = v.angleVal < 35 ? 42 : 34;
              const lx = v.pt.x + bx * offset;
              const ly = v.pt.y + by * offset;
              return (
                <text
                  key={`alabel-${v.key}`}
                  x={lx}
                  y={ly + 4}
                  textAnchor="middle"
                  className="fill-[var(--accent-primary)] font-mono-tabular text-[11px] font-bold"
                >
                  {v.angleVal}°
                </text>
              );
            })
          : null}

        {/* Vertices & Interactive Handles */}
        {vertexConfigs.map((v) => {
          const outDir = unitVector(centroid, v.pt);
          const lblX = Math.max(14, Math.min(TRIANGLE_CANVAS_BOUNDS.width - 14, v.pt.x + outDir.x * 18));
          const lblY = Math.max(16, Math.min(TRIANGLE_CANVAS_BOUNDS.height - 10, v.pt.y + outDir.y * 18));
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
                  r={13}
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
                strokeWidth={2.5}
                pointerEvents="none"
              />
              {showVertices ? (
                <text
                  x={lblX}
                  y={lblY + 4}
                  textAnchor="middle"
                  pointerEvents="none"
                  className="fill-[var(--text-primary)] text-xs font-bold"
                >
                  {v.label}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>

      {options.caption ? (
        <p className="mt-2 text-xs font-medium text-center text-[var(--text-secondary)]">
          {options.caption}
        </p>
      ) : null}
    </div>
  );
};
