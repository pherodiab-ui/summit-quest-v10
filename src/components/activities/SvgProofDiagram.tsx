import React from 'react';
import { ProofDiagramPoint, ProofDiagramSpec } from '../../types';

export interface SvgProofDiagramProps {
  spec: ProofDiagramSpec;
  title?: string;
}

function getPoint(points: ProofDiagramPoint[], label: string): ProofDiagramPoint | undefined {
  return points.find((p) => p.label === label);
}

function renderTicks(p1: ProofDiagramPoint, p2: ProofDiagramPoint, count: number) {
  if (count <= 0) return null;
  const mx = (p1.x + p2.x) / 2;
  const my = (p1.y + p2.y) / 2;
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const offsets = count === 1 ? [0] : count === 2 ? [-3.5, 3.5] : [-6, 0, 6];

  return offsets.map((off, idx) => {
    const cx = mx + ux * off;
    const cy = my + uy * off;
    return (
      <line
        key={idx}
        x1={cx - nx * 5.5}
        y1={cy - ny * 5.5}
        x2={cx + nx * 5.5}
        y2={cy + ny * 5.5}
        stroke="var(--accent-emerald)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    );
  });
}

function renderParallelArrows(p1: ProofDiagramPoint, p2: ProofDiagramPoint, count: number) {
  if (count <= 0) return null;
  const mx = (p1.x + p2.x) / 2;
  const my = (p1.y + p2.y) / 2;
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const offsets = count === 1 ? [0] : [-4.5, 4.5];

  return offsets.map((off, idx) => {
    const tipX = mx + ux * (off + 4);
    const tipY = my + uy * (off + 4);
    const backX = mx + ux * (off - 4);
    const backY = my + uy * (off - 4);
    return (
      <polyline
        key={idx}
        points={`${backX - nx * 4.5},${backY - ny * 4.5} ${tipX},${tipY} ${backX + nx * 4.5},${backY + ny * 4.5}`}
        fill="none"
        stroke="var(--accent-primary)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  });
}

function angleArcPath(
  vertex: ProofDiagramPoint,
  rayA: ProofDiagramPoint,
  rayB: ProofDiagramPoint,
  radius: number
): string {
  const a1 = Math.atan2(rayA.y - vertex.y, rayA.x - vertex.x);
  const a2 = Math.atan2(rayB.y - vertex.y, rayB.x - vertex.x);
  let diff = a2 - a1;
  while (diff <= -Math.PI) diff += Math.PI * 2;
  while (diff > Math.PI) diff -= Math.PI * 2;
  const sweep = diff >= 0 ? 1 : 0;
  const x1 = vertex.x + radius * Math.cos(a1);
  const y1 = vertex.y + radius * Math.sin(a1);
  const x2 = vertex.x + radius * Math.cos(a2);
  const y2 = vertex.y + radius * Math.sin(a2);
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${radius} ${radius} 0 0 ${sweep} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

export const SvgProofDiagram: React.FC<SvgProofDiagramProps> = ({ spec, title }) => {
  return (
    <figure className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/75 p-4 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
          {title ?? 'Proof Diagram'}
        </span>
        {spec.notToScale ? (
          <span className="rounded-md border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:text-amber-200">
            Not Drawn to Scale
          </span>
        ) : null}
      </div>

      <svg
        viewBox="0 0 340 230"
        className="w-full max-w-[420px] mx-auto block"
        role="img"
        aria-label={spec.caption ?? 'Geometric proof diagram'}
      >
        <rect x="4" y="4" width="332" height="222" rx="12" fill="var(--bg-surface)" stroke="var(--border-subtle)" />

        {/* Angles */}
        {(spec.angles ?? []).map((ang, idx) => {
          const v = getPoint(spec.points, ang.vertex);
          const ra = getPoint(spec.points, ang.rayA);
          const rb = getPoint(spec.points, ang.rayB);
          if (!v || !ra || !rb) return null;
          const arcs = ang.arcs ?? 1;
          return (
            <g key={`ang-${idx}`}>
              {Array.from({ length: arcs }).map((_, aIdx) => (
                <path
                  key={aIdx}
                  d={angleArcPath(v, ra, rb, 16 + aIdx * 4)}
                  fill="none"
                  stroke={ang.highlight ? 'var(--accent-emerald)' : 'var(--accent-primary)'}
                  strokeWidth="2.2"
                />
              ))}
            </g>
          );
        })}

        {/* Segments */}
        {spec.segments.map((seg, idx) => {
          const p1 = getPoint(spec.points, seg.from);
          const p2 = getPoint(spec.points, seg.to);
          if (!p1 || !p2) return null;
          const mx = (p1.x + p2.x) / 2;
          const my = (p1.y + p2.y) / 2;
          return (
            <g key={`seg-${idx}`}>
              <line
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={seg.highlight ? 'var(--accent-emerald)' : 'var(--text-primary)'}
                strokeWidth={seg.highlight ? 2.6 : 2}
                strokeDasharray={seg.dashed ? '6 4' : undefined}
                strokeLinecap="round"
              />
              {seg.ticks ? renderTicks(p1, p2, seg.ticks) : null}
              {seg.parallelArrows ? renderParallelArrows(p1, p2, seg.parallelArrows) : null}
              {seg.label ? (
                <g transform={`translate(${mx}, ${my})`}>
                  <rect
                    x={-28}
                    y={-10}
                    width={56}
                    height={18}
                    rx={4}
                    fill="var(--bg-surface)"
                    opacity={0.92}
                  />
                  <text
                    x={0}
                    y={3}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="600"
                    fill="var(--text-primary)"
                  >
                    {seg.label}
                  </text>
                </g>
              ) : null}
            </g>
          );
        })}

        {/* Points & Labels */}
        {spec.points.map((pt) => {
          const dx = pt.labelOffset?.dx ?? 0;
          const dy = pt.labelOffset?.dy ?? -12;
          return (
            <g key={pt.label}>
              <circle cx={pt.x} cy={pt.y} r="3.5" fill="var(--accent-primary)" />
              <text
                x={pt.x + dx}
                y={pt.y + dy}
                textAnchor="middle"
                fontSize="13"
                fontWeight="700"
                fill="var(--text-primary)"
              >
                {pt.label}
              </text>
            </g>
          );
        })}
      </svg>

      {spec.caption ? (
        <figcaption className="text-xs text-center text-[var(--text-secondary)]">
          {spec.caption}
        </figcaption>
      ) : null}
    </figure>
  );
};
