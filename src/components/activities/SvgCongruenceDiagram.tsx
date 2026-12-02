import React from 'react';
import { CongruenceDiagramSpec, CongruenceTrianglePanel, Point2D, TriangleVertices } from '../../types';
import { vecAdd, vecNormalize, vecScale, vecSub } from '../../algorithms/specialLinesMath';

export interface SvgCongruenceDiagramProps {
  spec: CongruenceDiagramSpec;
  ariaLabel?: string;
}

function centroidOf(v: TriangleVertices): Point2D {
  return { x: (v.a.x + v.b.x + v.c.x) / 3, y: (v.a.y + v.b.y + v.c.y) / 3 };
}

function unitVec(v: Point2D): Point2D {
  return vecNormalize(v) ?? { x: 1, y: 0 };
}

function renderSideTicks(p1: Point2D, p2: Point2D, count: 0 | 1 | 2 | 3) {
  if (!count) return null;
  const dir = unitVec(vecSub(p2, p1));
  const perp = { x: -dir.y, y: dir.x };
  const mid = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
  const offsets = count === 1 ? [0] : count === 2 ? [-3.5, 3.5] : [-6, 0, 6];
  return offsets.map((off, idx) => {
    const c = vecAdd(mid, vecScale(dir, off));
    const a = vecAdd(c, vecScale(perp, 5.5));
    const b = vecAdd(c, vecScale(perp, -5.5));
    return (
      <line
        key={idx}
        x1={a.x}
        y1={a.y}
        x2={b.x}
        y2={b.y}
        stroke="#0f766e"
        strokeWidth={2}
        strokeLinecap="round"
      />
    );
  });
}

function renderAngleArcs(
  v: Point2D,
  p1: Point2D,
  p2: Point2D,
  count: 0 | 1 | 2 | 3,
  isRight: boolean
) {
  const u1 = unitVec(vecSub(p1, v));
  const u2 = unitVec(vecSub(p2, v));

  if (isRight) {
    const s = 12;
    const e1 = vecAdd(v, vecScale(u1, s));
    const corner = vecAdd(e1, vecScale(u2, s));
    const e2 = vecAdd(v, vecScale(u2, s));
    return (
      <polyline
        points={`${e1.x},${e1.y} ${corner.x},${corner.y} ${e2.x},${e2.y}`}
        fill="none"
        stroke="#b45309"
        strokeWidth={2}
      />
    );
  }

  if (!count) return null;
  const radii = count === 1 ? [16] : count === 2 ? [15, 20] : [14, 18.5, 23];
  return radii.map((r, idx) => {
    const a1 = vecAdd(v, vecScale(u1, r));
    const a2 = vecAdd(v, vecScale(u2, r));
    const cross = u1.x * u2.y - u1.y * u2.x;
    const sweep = cross >= 0 ? 1 : 0;
    return (
      <path
        key={idx}
        d={`M ${a1.x} ${a1.y} A ${r} ${r} 0 0 ${sweep} ${a2.x} ${a2.y}`}
        fill="none"
        stroke="#4f46e5"
        strokeWidth={2}
      />
    );
  });
}

function renderTrianglePanel(
  panel: CongruenceTrianglePanel,
  offsetX: number,
  strokeColor: string,
  fillColor: string,
  dashed = false
) {
  const v: TriangleVertices = {
    a: { x: panel.vertices.a.x + offsetX, y: panel.vertices.a.y },
    b: { x: panel.vertices.b.x + offsetX, y: panel.vertices.b.y },
    c: { x: panel.vertices.c.x + offsetX, y: panel.vertices.c.y },
  };
  const labels = panel.vertexLabels ?? ['A', 'B', 'C'];
  const cent = centroidOf(v);

  const labelPos = (pt: Point2D) => {
    const out = unitVec(vecSub(pt, cent));
    return vecAdd(pt, vecScale(out, 15));
  };
  const sideLabelPos = (p1: Point2D, p2: Point2D) => {
    const mid = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
    const out = unitVec(vecSub(mid, cent));
    return vecAdd(mid, vecScale(out, 15));
  };
  const angleLabelPos = (pt: Point2D) => {
    const inward = unitVec(vecSub(cent, pt));
    return vecAdd(pt, vecScale(inward, 28));
  };

  const lA = labelPos(v.a);
  const lB = labelPos(v.b);
  const lC = labelPos(v.c);

  return (
    <g>
      <polygon
        points={`${v.a.x},${v.a.y} ${v.b.x},${v.b.y} ${v.c.x},${v.c.y}`}
        fill={fillColor}
        stroke={strokeColor}
        strokeWidth={2.5}
        strokeLinejoin="round"
        strokeDasharray={dashed ? '6 4' : undefined}
      />

      {renderSideTicks(v.a, v.b, panel.sideMarks?.ab ?? 0)}
      {renderSideTicks(v.b, v.c, panel.sideMarks?.bc ?? 0)}
      {renderSideTicks(v.c, v.a, panel.sideMarks?.ca ?? 0)}

      {renderAngleArcs(v.a, v.b, v.c, panel.angleMarks?.a ?? 0, panel.rightAngleVertex === 'A')}
      {renderAngleArcs(v.b, v.a, v.c, panel.angleMarks?.b ?? 0, panel.rightAngleVertex === 'B')}
      {renderAngleArcs(v.c, v.a, v.b, panel.angleMarks?.c ?? 0, panel.rightAngleVertex === 'C')}

      <text x={lA.x} y={lA.y} textAnchor="middle" dominantBaseline="central" className="fill-slate-900 dark:fill-slate-100 text-xs font-bold">
        {labels[0]}
      </text>
      <text x={lB.x} y={lB.y} textAnchor="middle" dominantBaseline="central" className="fill-slate-900 dark:fill-slate-100 text-xs font-bold">
        {labels[1]}
      </text>
      <text x={lC.x} y={lC.y} textAnchor="middle" dominantBaseline="central" className="fill-slate-900 dark:fill-slate-100 text-xs font-bold">
        {labels[2]}
      </text>

      {panel.sideLabels?.ab ? (
        <text
          x={sideLabelPos(v.a, v.b).x}
          y={sideLabelPos(v.a, v.b).y}
          textAnchor="middle"
          dominantBaseline="central"
          className="fill-teal-800 dark:fill-teal-300 text-[11px] font-semibold"
        >
          {panel.sideLabels.ab}
        </text>
      ) : null}
      {panel.sideLabels?.bc ? (
        <text
          x={sideLabelPos(v.b, v.c).x}
          y={sideLabelPos(v.b, v.c).y}
          textAnchor="middle"
          dominantBaseline="central"
          className="fill-teal-800 dark:fill-teal-300 text-[11px] font-semibold"
        >
          {panel.sideLabels.bc}
        </text>
      ) : null}
      {panel.sideLabels?.ca ? (
        <text
          x={sideLabelPos(v.c, v.a).x}
          y={sideLabelPos(v.c, v.a).y}
          textAnchor="middle"
          dominantBaseline="central"
          className="fill-teal-800 dark:fill-teal-300 text-[11px] font-semibold"
        >
          {panel.sideLabels.ca}
        </text>
      ) : null}

      {panel.angleLabels?.a ? (
        <text
          x={angleLabelPos(v.a).x}
          y={angleLabelPos(v.a).y}
          textAnchor="middle"
          dominantBaseline="central"
          className="fill-indigo-800 dark:fill-indigo-300 text-[11px] font-semibold"
        >
          {panel.angleLabels.a}
        </text>
      ) : null}
      {panel.angleLabels?.b ? (
        <text
          x={angleLabelPos(v.b).x}
          y={angleLabelPos(v.b).y}
          textAnchor="middle"
          dominantBaseline="central"
          className="fill-indigo-800 dark:fill-indigo-300 text-[11px] font-semibold"
        >
          {panel.angleLabels.b}
        </text>
      ) : null}
      {panel.angleLabels?.c ? (
        <text
          x={angleLabelPos(v.c).x}
          y={angleLabelPos(v.c).y}
          textAnchor="middle"
          dominantBaseline="central"
          className="fill-indigo-800 dark:fill-indigo-300 text-[11px] font-semibold"
        >
          {panel.angleLabels.c}
        </text>
      ) : null}
    </g>
  );
}

export const SvgCongruenceDiagram: React.FC<SvgCongruenceDiagramProps> = ({ spec, ariaLabel }) => {
  const isDual = spec.mode === 'dual' && Boolean(spec.secondary);
  const width = isDual ? 520 : 320;
  const height = 250;

  return (
    <figure className="space-y-2">
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto max-h-[260px] mx-auto select-none"
          role="img"
          aria-label={ariaLabel ?? spec.caption ?? 'Triangle congruence geometric diagram'}
        >
          {spec.mode === 'dual' && spec.secondary ? (
            <>
              {renderTrianglePanel(spec.primary, 0, '#0f766e', 'rgba(20, 184, 166, 0.12)')}
              <line
                x1={258}
                y1={24}
                x2={258}
                y2={226}
                stroke="#cbd5e1"
                strokeDasharray="4 4"
                strokeWidth={1.5}
              />
              {spec.showRigidTransformArrows ? (
                <text x={258} y={125} textAnchor="middle" className="fill-indigo-700 dark:fill-indigo-300 text-xs font-bold">
                  ⇄
                </text>
              ) : null}
              {renderTrianglePanel(spec.secondary, 250, '#4338ca', 'rgba(99, 102, 241, 0.12)')}
            </>
          ) : spec.mode === 'shared-edge' && spec.secondary ? (
            <>
              {renderTrianglePanel(spec.primary, 0, '#0f766e', 'rgba(20, 184, 166, 0.12)')}
              {renderTrianglePanel(spec.secondary, 0, '#4338ca', 'rgba(99, 102, 241, 0.12)')}
              {spec.sharedLabel ? (
                <text x={165} y={228} textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 text-[11px] font-semibold">
                  {spec.sharedLabel}
                </text>
              ) : null}
            </>
          ) : spec.mode === 'overlay' && spec.secondary ? (
            <>
              {renderTrianglePanel(spec.primary, 0, '#475569', 'rgba(148, 163, 184, 0.08)', true)}
              {renderTrianglePanel(spec.secondary, 0, '#0f766e', 'rgba(20, 184, 166, 0.18)')}
            </>
          ) : (
            renderTrianglePanel(spec.primary, 35, '#0f766e', 'rgba(20, 184, 166, 0.14)')
          )}

          {spec.notToScale ? (
            <text
              x={width - 10}
              y={18}
              textAnchor="end"
              className="fill-slate-500 dark:fill-slate-400 text-[10px] font-medium"
            >
              Not Drawn to Scale
            </text>
          ) : null}
        </svg>
      </div>
      {spec.caption ? (
        <figcaption className="text-xs text-center text-[var(--text-secondary)]">
          {spec.caption}
        </figcaption>
      ) : null}
    </figure>
  );
};
