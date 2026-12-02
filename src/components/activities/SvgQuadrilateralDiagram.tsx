import React from 'react';
import { analyzeQuadrilateral } from '../../algorithms/quadrilateralMath';
import { QuadrilateralDiagramSpec, QuadrilateralFamily } from '../../types';

export interface SvgQuadrilateralDiagramProps {
  spec: QuadrilateralDiagramSpec;
  className?: string;
}

const FAMILY_BOXES: { id: QuadrilateralFamily; label: string; x: number; y: number; w: number; h: number }[] = [
  { id: 'quadrilateral', label: 'Quadrilateral (4 sides)', x: 105, y: 10, w: 130, h: 28 },
  { id: 'trapezoid', label: 'Trapezoid (≥1 ∥)', x: 25, y: 54, w: 120, h: 28 },
  { id: 'kite', label: 'Kite (adj. equal)', x: 215, y: 54, w: 105, h: 28 },
  { id: 'parallelogram', label: 'Parallelogram (2 ∥)', x: 45, y: 98, w: 135, h: 28 },
  { id: 'rectangle', label: 'Rectangle (90°)', x: 15, y: 142, w: 102, h: 28 },
  { id: 'rhombus', label: 'Rhombus (= sides)', x: 130, y: 142, w: 112, h: 28 },
  { id: 'square', label: 'Square (Both!)', x: 75, y: 186, w: 112, h: 28 },
];

const HIERARCHY_EDGES: [QuadrilateralFamily, QuadrilateralFamily][] = [
  ['quadrilateral', 'trapezoid'],
  ['quadrilateral', 'kite'],
  ['trapezoid', 'parallelogram'],
  ['parallelogram', 'rectangle'],
  ['parallelogram', 'rhombus'],
  ['rectangle', 'square'],
  ['rhombus', 'square'],
  ['kite', 'rhombus'],
];

function edgeTickPoints(
  p1: { x: number; y: number },
  p2: { x: number; y: number },
  count: number
): { x1: number; y1: number; x2: number; y2: number }[] {
  if (!count) return [];
  const mx = (p1.x + p2.x) / 2;
  const my = (p1.y + p2.y) / 2;
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const len = Math.hypot(dx, dy) || 1;
  const tx = dx / len;
  const ty = dy / len;
  const nx = -dy / len;
  const ny = dx / len;
  const offsets = count === 1 ? [0] : [-3.5, 3.5];
  return offsets.map((off) => ({
    x1: mx + tx * off - nx * 5,
    y1: my + ty * off - ny * 5,
    x2: mx + tx * off + nx * 5,
    y2: my + ty * off + ny * 5,
  }));
}

function edgeArrowPoints(
  p1: { x: number; y: number },
  p2: { x: number; y: number },
  count: number
): string[] {
  if (!count) return [];
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const len = Math.hypot(dx, dy) || 1;
  const tx = dx / len;
  const ty = dy / len;
  const nx = -dy / len;
  const ny = dx / len;
  const tPos = count === 1 ? [0.35] : [0.32, 0.39];
  return tPos.map((t) => {
    const cx = p1.x + dx * t;
    const cy = p1.y + dy * t;
    const b1x = cx - tx * 6 + nx * 4;
    const b1y = cy - ty * 6 + ny * 4;
    const b2x = cx - tx * 6 - nx * 4;
    const b2y = cy - ty * 6 - ny * 4;
    return `${b1x},${b1y} ${cx},${cy} ${b2x},${b2y}`;
  });
}

function cornerRightAnglePolyline(
  prev: { x: number; y: number },
  curr: { x: number; y: number },
  next: { x: number; y: number },
  size = 11
): string {
  const u1x = prev.x - curr.x;
  const u1y = prev.y - curr.y;
  const l1 = Math.hypot(u1x, u1y) || 1;
  const u2x = next.x - curr.x;
  const u2y = next.y - curr.y;
  const l2 = Math.hypot(u2x, u2y) || 1;
  const p1 = { x: curr.x + (u1x / l1) * size, y: curr.y + (u1y / l1) * size };
  const p3 = { x: curr.x + (u2x / l2) * size, y: curr.y + (u2y / l2) * size };
  const p2 = { x: p1.x + p3.x - curr.x, y: p1.y + p3.y - curr.y };
  return `${p1.x},${p1.y} ${p2.x},${p2.y} ${p3.x},${p3.y}`;
}

export const SvgQuadrilateralDiagram: React.FC<SvgQuadrilateralDiagramProps> = ({
  spec,
  className = '',
}) => {
  if (spec.mode === 'hierarchy-tree') {
    const byId = Object.fromEntries(FAMILY_BOXES.map((b) => [b.id, b])) as Record<
      QuadrilateralFamily,
      (typeof FAMILY_BOXES)[number]
    >;
    return (
      <figure className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 ${className}`}>
        <svg viewBox="0 0 340 225" className="w-full h-auto max-h-[250px]" role="img" aria-label="Inclusive Quadrilateral Family Tree">
          {HIERARCHY_EDGES.map(([parent, child]) => {
            const p = byId[parent];
            const c = byId[child];
            if (!p || !c) return null;
            return (
              <line
                key={`${parent}-${child}`}
                x1={p.x + p.w / 2}
                y1={p.y + p.h}
                x2={c.x + c.w / 2}
                y2={c.y}
                stroke="var(--text-muted)"
                strokeWidth={1.6}
              />
            );
          })}
          {FAMILY_BOXES.map((box) => {
            const active = spec.highlightFamily === box.id;
            return (
              <g key={box.id}>
                <rect
                  x={box.x}
                  y={box.y}
                  width={box.w}
                  height={box.h}
                  rx={6}
                  fill={active ? 'var(--accent-soft)' : 'var(--bg-surface)'}
                  stroke={active ? 'var(--accent-primary)' : 'var(--border-strong)'}
                  strokeWidth={active ? 2.2 : 1.4}
                />
                <text
                  x={box.x + box.w / 2}
                  y={box.y + box.h / 2 + 3.5}
                  fontSize="9.5"
                  fontWeight={active ? '700' : '600'}
                  fill={active ? 'var(--accent-primary)' : 'var(--text-primary)'}
                  textAnchor="middle"
                >
                  {box.label}
                </text>
              </g>
            );
          })}
        </svg>
        {spec.caption ? (
          <figcaption className="mt-1.5 text-center text-xs text-[var(--text-secondary)]">
            {spec.caption}
          </figcaption>
        ) : null}
      </figure>
    );
  }

  const v = spec.vertices ?? {
    a: { x: 90, y: 55 },
    b: { x: 230, y: 55 },
    c: { x: 230, y: 165 },
    d: { x: 90, y: 165 },
  };
  const analysis = analyzeQuadrilateral(v);
  const pts = [v.a, v.b, v.c, v.d];
  const centroid = {
    x: (v.a.x + v.b.x + v.c.x + v.d.x) / 4,
    y: (v.a.y + v.b.y + v.c.y + v.d.y) / 4,
  };

  const outwardPos = (p1: { x: number; y: number }, p2: { x: number; y: number }, push = 14) => {
    const mx = (p1.x + p2.x) / 2;
    const my = (p1.y + p2.y) / 2;
    const dx = mx - centroid.x;
    const dy = my - centroid.y;
    const d = Math.hypot(dx, dy) || 1;
    return { x: mx + (dx / d) * push, y: my + (dy / d) * push };
  };

  const edgePairs: [
    { x: number; y: number },
    { x: number; y: number },
    'ab' | 'bc' | 'cd' | 'da',
  ][] = [
    [v.a, v.b, 'ab'],
    [v.b, v.c, 'bc'],
    [v.c, v.d, 'cd'],
    [v.d, v.a, 'da'],
  ];

  const diagInt = analysis.diagonals.intersection;

  return (
    <figure className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 ${className}`}>
      {spec.notToScale ? (
        <span className="inline-block rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)]">
          Not Drawn to Scale
        </span>
      ) : null}
      <svg viewBox="0 0 340 220" className="w-full h-auto max-h-[235px]" role="img" aria-label={spec.caption ?? 'Quadrilateral geometry diagram'}>
        {spec.mode === 'invalid-quad' ? (
          <>
            <polygon
              points={`${v.a.x},${v.a.y} ${v.b.x},${v.b.y} ${v.c.x},${v.c.y} ${v.d.x},${v.d.y}`}
              fill="rgba(220, 38, 38, 0.12)"
              stroke="#dc2626"
              strokeWidth={2.4}
            />
            <text x="170" y="24" fontSize="11" fontWeight="700" fill="#b91c1c" textAnchor="middle">
              Self-Intersecting Bowtie (Invalid Simple Quadrilateral)
            </text>
          </>
        ) : (
          <polygon
            points={`${v.a.x},${v.a.y} ${v.b.x},${v.b.y} ${v.c.x},${v.c.y} ${v.d.x},${v.d.y}`}
            fill="rgba(15, 118, 110, 0.1)"
            stroke="var(--text-primary)"
            strokeWidth={2.2}
          />
        )}

        {/* Diagonals */}
        {spec.showDiagonals ? (
          <>
            <line x1={v.a.x} y1={v.a.y} x2={v.c.x} y2={v.c.y} stroke="#1d4ed8" strokeWidth={1.8} strokeDasharray="5 4" />
            <line x1={v.b.x} y1={v.b.y} x2={v.d.x} y2={v.d.y} stroke="#b45309" strokeWidth={1.8} strokeDasharray="5 4" />
            {spec.diagonalLabels?.ac ? (
              <text x={(v.a.x + v.c.x) / 2 - 14} y={(v.a.y + v.c.y) / 2 - 8} fontSize="10.5" fontWeight="700" fill="#1d4ed8">
                {spec.diagonalLabels.ac}
              </text>
            ) : null}
            {spec.diagonalLabels?.bd ? (
              <text x={(v.b.x + v.d.x) / 2 + 12} y={(v.b.y + v.d.y) / 2 + 12} fontSize="10.5" fontWeight="700" fill="#b45309">
                {spec.diagonalLabels.bd}
              </text>
            ) : null}
          </>
        ) : null}

        {/* Center diagonal 90° indicator */}
        {spec.rightAngles?.center && diagInt ? (
          <polyline
            points={cornerRightAnglePolyline(v.a, diagInt, v.b, 9)}
            fill="none"
            stroke="#0f766e"
            strokeWidth={1.8}
          />
        ) : null}

        {/* Corner right angle marks */}
        {spec.rightAngles?.a ? (
          <polyline points={cornerRightAnglePolyline(v.d, v.a, v.b)} fill="none" stroke="#0f766e" strokeWidth={1.8} />
        ) : null}
        {spec.rightAngles?.b ? (
          <polyline points={cornerRightAnglePolyline(v.a, v.b, v.c)} fill="none" stroke="#0f766e" strokeWidth={1.8} />
        ) : null}
        {spec.rightAngles?.c ? (
          <polyline points={cornerRightAnglePolyline(v.b, v.c, v.d)} fill="none" stroke="#0f766e" strokeWidth={1.8} />
        ) : null}
        {spec.rightAngles?.d ? (
          <polyline points={cornerRightAnglePolyline(v.c, v.d, v.a)} fill="none" stroke="#0f766e" strokeWidth={1.8} />
        ) : null}

        {/* Perpendicular Height Line */}
        {spec.heightLine ? (
          <g>
            <line
              x1={spec.heightLine.from.x}
              y1={spec.heightLine.from.y}
              x2={spec.heightLine.to.x}
              y2={spec.heightLine.to.y}
              stroke="#b45309"
              strokeWidth={2.2}
              strokeDasharray="4 3"
            />
            <polyline
              points={`${spec.heightLine.to.x},${spec.heightLine.to.y - 9} ${spec.heightLine.to.x + 9},${spec.heightLine.to.y - 9} ${spec.heightLine.to.x + 9},${spec.heightLine.to.y}`}
              fill="none"
              stroke="#b45309"
              strokeWidth={1.5}
            />
            <text
              x={spec.heightLine.from.x + 8}
              y={(spec.heightLine.from.y + spec.heightLine.to.y) / 2 + 4}
              fontSize="11"
              fontWeight="700"
              fill="#b45309"
            >
              {spec.heightLine.label}
            </text>
          </g>
        ) : null}

        {/* Tick & Parallel Chevron Marks + Side Labels */}
        {edgePairs.map(([p1, p2, key]) => {
          const ticks = edgeTickPoints(p1, p2, spec.sideMarks?.[key] ?? 0);
          const arrows = edgeArrowPoints(p1, p2, spec.parallelMarks?.[key] ?? 0);
          const label = spec.sideLabels?.[key];
          const lp = outwardPos(p1, p2, 16);
          return (
            <g key={key}>
              {ticks.map((t, i) => (
                <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke="#0f766e" strokeWidth={1.8} />
              ))}
              {arrows.map((ptsStr, i) => (
                <polyline key={i} points={ptsStr} fill="none" stroke="#1d4ed8" strokeWidth={1.8} />
              ))}
              {label ? (
                <text x={lp.x} y={lp.y + 4} fontSize="11" fontWeight="700" fill="var(--text-primary)" textAnchor="middle">
                  {label}
                </text>
              ) : null}
            </g>
          );
        })}

        {/* Vertex & Angle Labels */}
        {(['a', 'b', 'c', 'd'] as const).map((vk, idx) => {
          const p = pts[idx];
          const dx = p.x - centroid.x;
          const dy = p.y - centroid.y;
          const d = Math.hypot(dx, dy) || 1;
          const vx = p.x + (dx / d) * 14;
          const vy = p.y + (dy / d) * 14;
          const ax = p.x - (dx / d) * 18;
          const ay = p.y - (dy / d) * 18;
          return (
            <g key={vk}>
              <circle cx={p.x} cy={p.y} r={3.5} fill="var(--text-primary)" />
              {spec.vertexLabels?.[idx] ? (
                <text x={vx} y={vy + 4} fontSize="10.5" fontWeight="700" fill="var(--text-muted)" textAnchor="middle">
                  {spec.vertexLabels[idx]}
                </text>
              ) : null}
              {spec.angleLabels?.[vk] ? (
                <text x={ax} y={ay + 4} fontSize="10.5" fontWeight="700" fill="#1d4ed8" textAnchor="middle">
                  {spec.angleLabels[vk]}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
      {spec.caption ? (
        <figcaption className="mt-1.5 text-center text-xs text-[var(--text-secondary)]">
          {spec.caption}
        </figcaption>
      ) : null}
    </figure>
  );
};
