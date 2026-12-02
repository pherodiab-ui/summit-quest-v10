import React from 'react';
import { computeParallelSplitGeometry } from '../../algorithms/similarityMath';
import { vecNormalize, vecSub } from '../../algorithms/specialLinesMath';
import { Point2D, SimilarityDiagramSpec, SimilarityTrianglePanel } from '../../types';

export interface SvgSimilarityDiagramProps {
  spec: SimilarityDiagramSpec;
}

function unitVec(p: Point2D, q: Point2D): Point2D {
  return vecNormalize(vecSub(q, p)) ?? { x: 1, y: 0 };
}

function renderPanel(panel: SimilarityTrianglePanel, keyPrefix: string, tint: 'indigo' | 'emerald') {
  const { vertices, vertexLabels = ['A', 'B', 'C'], sideLabels, angleLabels, angleMarks, rightAngleVertex } =
    panel;
  const poly = `${vertices.a.x},${vertices.a.y} ${vertices.b.x},${vertices.b.y} ${vertices.c.x},${vertices.c.y}`;
  const fill = tint === 'indigo' ? 'rgba(99,102,241,0.12)' : 'rgba(16,185,129,0.14)';
  const stroke = tint === 'indigo' ? '#4338ca' : '#047857';

  const mid = (p: Point2D, q: Point2D): Point2D => ({
    x: (p.x + q.x) / 2,
    y: (p.y + q.y) / 2,
  });
  const centroid = {
    x: (vertices.a.x + vertices.b.x + vertices.c.x) / 3,
    y: (vertices.a.y + vertices.b.y + vertices.c.y) / 3,
  };

  const outward = (p: Point2D, dist: number): Point2D => {
    const u = unitVec(centroid, p);
    return { x: p.x + u.x * dist, y: p.y + u.y * dist };
  };

  const renderRightBox = (v: Point2D, p1: Point2D, p2: Point2D) => {
    const u1 = unitVec(v, p1);
    const u2 = unitVec(v, p2);
    const sz = 11;
    const c1 = { x: v.x + u1.x * sz, y: v.y + u1.y * sz };
    const c2 = { x: v.x + u1.x * sz + u2.x * sz, y: v.y + u1.y * sz + u2.y * sz };
    const c3 = { x: v.x + u2.x * sz, y: v.y + u2.y * sz };
    return (
      <polyline
        points={`${c1.x},${c1.y} ${c2.x},${c2.y} ${c3.x},${c3.y}`}
        fill="none"
        stroke={stroke}
        strokeWidth={1.8}
      />
    );
  };

  const renderAngleArcs = (v: Point2D, p1: Point2D, p2: Point2D, count: number) => {
    if (!count) return null;
    const a1 = Math.atan2(p1.y - v.y, p1.x - v.x);
    const a2 = Math.atan2(p2.y - v.y, p2.x - v.x);
    let diff = a2 - a1;
    while (diff <= -Math.PI) diff += 2 * Math.PI;
    while (diff > Math.PI) diff -= 2 * Math.PI;
    const endA = a1 + diff;
    const largeArc = Math.abs(diff) > Math.PI ? 1 : 0;
    const sweep = diff >= 0 ? 1 : 0;

    return [0, 1, 2].slice(0, count).map((idx) => {
      const r = 16 + idx * 4.5;
      const sx = v.x + r * Math.cos(a1);
      const sy = v.y + r * Math.sin(a1);
      const ex = v.x + r * Math.cos(endA);
      const ey = v.y + r * Math.sin(endA);
      return (
        <path
          key={`${keyPrefix}-arc-${idx}-${v.x}`}
          d={`M ${sx} ${sy} A ${r} ${r} 0 ${largeArc} ${sweep} ${ex} ${ey}`}
          fill="none"
          stroke={stroke}
          strokeWidth={1.6}
        />
      );
    });
  };

  const lblA = outward(vertices.a, 15);
  const lblB = outward(vertices.b, 15);
  const lblC = outward(vertices.c, 15);

  const midAB = outward(mid(vertices.a, vertices.b), 14);
  const midBC = outward(mid(vertices.b, vertices.c), 14);
  const midCA = outward(mid(vertices.c, vertices.a), 14);

  return (
    <g>
      <polygon points={poly} fill={fill} stroke={stroke} strokeWidth={2.5} strokeLinejoin="round" />

      {rightAngleVertex === 'A' ? renderRightBox(vertices.a, vertices.b, vertices.c) : null}
      {rightAngleVertex === 'B' ? renderRightBox(vertices.b, vertices.a, vertices.c) : null}
      {rightAngleVertex === 'C' ? renderRightBox(vertices.c, vertices.a, vertices.b) : null}

      {angleMarks?.a ? renderAngleArcs(vertices.a, vertices.b, vertices.c, angleMarks.a) : null}
      {angleMarks?.b ? renderAngleArcs(vertices.b, vertices.c, vertices.a, angleMarks.b) : null}
      {angleMarks?.c ? renderAngleArcs(vertices.c, vertices.a, vertices.b, angleMarks.c) : null}

      <text x={lblA.x} y={lblA.y} textAnchor="middle" dominantBaseline="central" className="fill-slate-900 dark:fill-slate-100 text-xs font-bold">
        {vertexLabels[0]}
      </text>
      <text x={lblB.x} y={lblB.y} textAnchor="middle" dominantBaseline="central" className="fill-slate-900 dark:fill-slate-100 text-xs font-bold">
        {vertexLabels[1]}
      </text>
      <text x={lblC.x} y={lblC.y} textAnchor="middle" dominantBaseline="central" className="fill-slate-900 dark:fill-slate-100 text-xs font-bold">
        {vertexLabels[2]}
      </text>

      {sideLabels?.ab ? (
        <text x={midAB.x} y={midAB.y} textAnchor="middle" dominantBaseline="central" className="fill-slate-800 dark:fill-slate-200 text-[11px] font-semibold">
          {sideLabels.ab}
        </text>
      ) : null}
      {sideLabels?.bc ? (
        <text x={midBC.x} y={midBC.y} textAnchor="middle" dominantBaseline="central" className="fill-slate-800 dark:fill-slate-200 text-[11px] font-semibold">
          {sideLabels.bc}
        </text>
      ) : null}
      {sideLabels?.ca ? (
        <text x={midCA.x} y={midCA.y} textAnchor="middle" dominantBaseline="central" className="fill-slate-800 dark:fill-slate-200 text-[11px] font-semibold">
          {sideLabels.ca}
        </text>
      ) : null}

      {angleLabels?.a ? (
        <text x={(vertices.a.x * 2 + centroid.x) / 3} y={(vertices.a.y * 2 + centroid.y) / 3} textAnchor="middle" dominantBaseline="central" className="fill-indigo-800 dark:fill-indigo-200 text-[11px] font-bold">
          {angleLabels.a}
        </text>
      ) : null}
      {angleLabels?.b ? (
        <text x={(vertices.b.x * 2 + centroid.x) / 3} y={(vertices.b.y * 2 + centroid.y) / 3} textAnchor="middle" dominantBaseline="central" className="fill-indigo-800 dark:fill-indigo-200 text-[11px] font-bold">
          {angleLabels.b}
        </text>
      ) : null}
      {angleLabels?.c ? (
        <text x={(vertices.c.x * 2 + centroid.x) / 3} y={(vertices.c.y * 2 + centroid.y) / 3} textAnchor="middle" dominantBaseline="central" className="fill-indigo-800 dark:fill-indigo-200 text-[11px] font-bold">
          {angleLabels.c}
        </text>
      ) : null}
    </g>
  );
}

export const SvgSimilarityDiagram: React.FC<SvgSimilarityDiagramProps> = ({ spec }) => {
  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {spec.scaleFactorLabel ? (
          <span className="rounded-md border border-[var(--accent-primary)]/40 bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-mono-tabular font-semibold text-[var(--accent-primary)]">
            {spec.scaleFactorLabel}
          </span>
        ) : (
          <span />
        )}
        {spec.notToScale ? (
          <span className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--text-secondary)]">
            Not Drawn to Scale
          </span>
        ) : null}
      </div>

      {spec.mode === 'dual' && spec.secondary ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <svg viewBox="0 0 280 235" className="w-full h-auto max-h-[210px]" role="img" aria-label="First triangle diagram">
            {renderPanel(spec.primary, 'p', 'indigo')}
          </svg>
          <svg viewBox="0 0 280 235" className="w-full h-auto max-h-[210px]" role="img" aria-label="Second triangle diagram">
            {renderPanel(spec.secondary, 's', 'emerald')}
          </svg>
        </div>
      ) : null}

      {spec.mode === 'single' ? (
        <svg viewBox="0 0 280 235" className="w-full h-auto max-h-[220px] mx-auto" role="img" aria-label="Triangle diagram">
          {renderPanel(spec.primary, 'single', 'indigo')}
        </svg>
      ) : null}

      {spec.mode === 'parallel-split' && spec.parallelSplit ? (
        (() => {
          const ps = spec.parallelSplit;
          const split = computeParallelSplitGeometry(ps.vertices, ps.splitRatioT, ps.nonParallelDelta ?? 0);
          const v = ps.vertices;
          const vLbl = ps.vertexLabels ?? ['A', 'B', 'C'];
          const cLbl = ps.cutLabels ?? ['D', 'E'];
          const mid = (p: Point2D, q: Point2D) => ({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 });
          const adM = mid(v.a, split.d);
          const dbM = mid(split.d, v.b);
          const aeM = mid(v.a, split.e);
          const ecM = mid(split.e, v.c);
          const deM = mid(split.d, split.e);
          const bcM = mid(v.b, v.c);

          return (
            <svg viewBox="0 0 290 235" className="w-full h-auto max-h-[230px] mx-auto" role="img" aria-label="Parallel line triangle split diagram">
              <polygon
                points={`${v.a.x},${v.a.y} ${v.b.x},${v.b.y} ${v.c.x},${v.c.y}`}
                fill="rgba(99,102,241,0.08)"
                stroke="#4338ca"
                strokeWidth={2.5}
              />
              <polygon
                points={`${v.a.x},${v.a.y} ${split.d.x},${split.d.y} ${split.e.x},${split.e.y}`}
                fill="rgba(16,185,129,0.16)"
                stroke="#047857"
                strokeWidth={2}
              />
              <line
                x1={split.d.x}
                y1={split.d.y}
                x2={split.e.x}
                y2={split.e.y}
                stroke={split.isParallel ? '#047857' : '#d97706'}
                strokeWidth={2.5}
              />
              {ps.showParallelArrows && split.isParallel ? (
                <>
                  <text x={deM.x} y={deM.y - 6} textAnchor="middle" className="fill-emerald-700 text-xs font-bold">
                    &gt;&gt;
                  </text>
                  <text x={bcM.x} y={bcM.y + 14} textAnchor="middle" className="fill-indigo-700 text-xs font-bold">
                    &gt;&gt;
                  </text>
                </>
              ) : null}

              <text x={v.a.x} y={v.a.y - 12} textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-xs font-bold">{vLbl[0]}</text>
              <text x={v.b.x - 12} y={v.b.y + 10} textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-xs font-bold">{vLbl[1]}</text>
              <text x={v.c.x + 12} y={v.c.y + 10} textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-xs font-bold">{vLbl[2]}</text>
              <text x={split.d.x - 14} y={split.d.y} textAnchor="middle" className="fill-emerald-800 dark:fill-emerald-200 text-xs font-bold">{cLbl[0]}</text>
              <text x={split.e.x + 14} y={split.e.y} textAnchor="middle" className="fill-emerald-800 dark:fill-emerald-200 text-xs font-bold">{cLbl[1]}</text>

              {ps.segmentLabels?.ad ? <text x={adM.x - 16} y={adM.y} textAnchor="middle" className="fill-slate-800 dark:fill-slate-200 text-[11px] font-semibold">{ps.segmentLabels.ad}</text> : null}
              {ps.segmentLabels?.db ? <text x={dbM.x - 16} y={dbM.y} textAnchor="middle" className="fill-slate-800 dark:fill-slate-200 text-[11px] font-semibold">{ps.segmentLabels.db}</text> : null}
              {ps.segmentLabels?.ae ? <text x={aeM.x + 16} y={aeM.y} textAnchor="middle" className="fill-slate-800 dark:fill-slate-200 text-[11px] font-semibold">{ps.segmentLabels.ae}</text> : null}
              {ps.segmentLabels?.ec ? <text x={ecM.x + 16} y={ecM.y} textAnchor="middle" className="fill-slate-800 dark:fill-slate-200 text-[11px] font-semibold">{ps.segmentLabels.ec}</text> : null}
              {ps.segmentLabels?.de ? <text x={deM.x} y={deM.y + 13} textAnchor="middle" className="fill-emerald-800 dark:fill-emerald-200 text-[11px] font-bold">{ps.segmentLabels.de}</text> : null}
              {ps.segmentLabels?.bc ? <text x={bcM.x} y={bcM.y - 8} textAnchor="middle" className="fill-indigo-800 dark:fill-indigo-200 text-[11px] font-bold">{ps.segmentLabels.bc}</text> : null}
            </svg>
          );
        })()
      ) : null}

      {spec.mode === 'shadow-indirect' && spec.shadowScene ? (
        <svg viewBox="0 0 380 185" className="w-full h-auto max-h-[200px] mx-auto" role="img" aria-label="Indirect shadow measurement similar triangles">
          {/* Ground line */}
          <line x1={20} y1={155} x2={360} y2={155} stroke="#64748b" strokeWidth={2} />
          {/* Tall object right triangle */}
          <polygon points="45,155 185,155 45,32" fill="rgba(99,102,241,0.12)" stroke="#4338ca" strokeWidth={2.2} />
          <line x1={45} y1={32} x2={185} y2={155} stroke="#f59e0b" strokeWidth={2} strokeDasharray="5 3" />
          <rect x={45} y={145} width={10} height={10} fill="none" stroke="#4338ca" strokeWidth={1.6} />
          <text x={45} y={20} className="fill-indigo-800 dark:fill-indigo-200 text-xs font-bold">{spec.shadowScene.objectTitle}</text>
          <text x={28} y={95} textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-xs font-bold">{spec.shadowScene.objectHeightLabel}</text>
          <text x={115} y={172} textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-xs font-semibold">{spec.shadowScene.objectShadowLabel}</text>

          {/* Observer right triangle */}
          <polygon points="240,155 320,155 240,95" fill="rgba(16,185,129,0.14)" stroke="#047857" strokeWidth={2.2} />
          <line x1={240} y1={95} x2={320} y2={155} stroke="#f59e0b" strokeWidth={2} strokeDasharray="5 3" />
          <rect x={240} y={145} width={10} height={10} fill="none" stroke="#047857" strokeWidth={1.6} />
          <text x={240} y={82} className="fill-emerald-800 dark:fill-emerald-200 text-xs font-bold">{spec.shadowScene.observerTitle}</text>
          <text x={222} y={125} textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-xs font-bold">{spec.shadowScene.observerHeightLabel}</text>
          <text x={280} y={172} textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-xs font-semibold">{spec.shadowScene.observerShadowLabel}</text>
        </svg>
      ) : null}

      {spec.mode === 'area-grid' && spec.areaGrid ? (
        (() => {
          const k = Math.max(1, Math.min(4, Math.round(spec.areaGrid.k)));
          const baseW = 46;
          const baseH = 38;
          const ox = 95;
          const oy = 175;
          const subTris: string[] = [];
          for (let row = 0; row < k; row++) {
            const yTop = oy - (k - row) * baseH;
            const yBot = oy - (k - 1 - row) * baseH;
            const leftX = ox + ((k - 1 - row) * baseW) / 2;
            const countUp = row + 1;
            for (let col = 0; col < countUp; col++) {
              const bx = leftX + col * baseW;
              subTris.push(`${bx},${yBot} ${bx + baseW},${yBot} ${bx + baseW / 2},${yTop}`);
              if (col < countUp - 1) {
                subTris.push(`${bx + baseW / 2},${yTop} ${bx + baseW},${yBot} ${bx + baseW * 1.5},${yTop}`);
              }
            }
          }
          return (
            <div className="space-y-1">
              <svg viewBox="0 0 360 195" className="w-full h-auto max-h-[190px] mx-auto" role="img" aria-label="Area scaling triangular grid">
                {/* 1x reference */}
                <polygon points={`20,175 ${20 + baseW},175 ${20 + baseW / 2},${175 - baseH}`} fill="rgba(99,102,241,0.2)" stroke="#4338ca" strokeWidth={2} />
                <text x={20 + baseW / 2} y={188} textAnchor="middle" className="fill-slate-700 dark:fill-slate-300 text-[10px] font-bold">1× Base</text>
                {subTris.map((pts, i) => (
                  <polygon key={i} points={pts} fill={i % 2 === 0 ? 'rgba(16,185,129,0.22)' : 'rgba(14,165,233,0.18)'} stroke="#047857" strokeWidth={1.6} />
                ))}
                <text x={280} y={70} className="fill-slate-900 dark:fill-slate-100 text-xs font-bold">k = {k}</text>
                <text x={280} y={90} className="fill-emerald-700 dark:fill-emerald-300 text-xs font-bold">Tiles = {k * k} (k²)</text>
                {spec.areaGrid.unitLabel ? (
                  <text x={280} y={110} className="fill-slate-600 dark:fill-slate-300 text-[11px]">{spec.areaGrid.unitLabel}</text>
                ) : null}
              </svg>
            </div>
          );
        })()
      ) : null}

      {spec.caption ? (
        <p className="text-xs text-[var(--text-secondary)] text-center">{spec.caption}</p>
      ) : null}
    </div>
  );
};
