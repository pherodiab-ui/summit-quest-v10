import React, { useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { analyzeQuadrilateral } from '../../algorithms/quadrilateralMath';
import { Point2D, QuadrilateralVertices } from '../../types';
import { Button } from '../ui/Button';

export interface QuadrilateralConstructionWorkbenchProps {
  vertices: QuadrilateralVertices;
  initialVertices: QuadrilateralVertices;
  onChange: (next: QuadrilateralVertices) => void;
}

const VERTEX_KEYS: (keyof QuadrilateralVertices)[] = ['a', 'b', 'c', 'd'];

export const QuadrilateralConstructionWorkbench: React.FC<QuadrilateralConstructionWorkbenchProps> = ({
  vertices,
  initialVertices,
  onChange,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [dragging, setDragging] = useState<keyof QuadrilateralVertices | null>(null);
  const [snapToGrid, setSnapToGrid] = useState<boolean>(true);

  const analysis = analyzeQuadrilateral(vertices);
  const snap = (val: number) => (snapToGrid ? Math.round(val / 10) * 10 : Math.round(val));
  const clamp = (pt: Point2D): Point2D => ({
    x: Math.max(20, Math.min(300, snap(pt.x))),
    y: Math.max(20, Math.min(200, snap(pt.y))),
  });

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 320;
    const y = ((e.clientY - rect.top) / rect.height) * 220;
    onChange({
      ...vertices,
      [dragging]: clamp({ x, y }),
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant={snapToGrid ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setSnapToGrid((s) => !s)}
          >
            {snapToGrid ? 'Snap to 10px Grid: ON' : 'Snap to Grid: OFF'}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onChange(initialVertices)}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset Vertices</span>
          </Button>
        </div>
        <span className="text-xs font-medium text-[var(--text-secondary)]">
          Drag vertices A, B, C, D or enter exact coordinates below
        </span>
      </div>

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-2">
        <svg
          ref={svgRef}
          viewBox="0 0 320 220"
          className="w-full h-auto max-h-[250px] touch-none select-none"
          onPointerMove={handlePointerMove}
          onPointerUp={() => setDragging(null)}
          onPointerLeave={() => setDragging(null)}
          role="application"
          aria-label="Interactive quadrilateral coordinate grid"
        >
          {/* 20px major grid lines */}
          {Array.from({ length: 15 }, (_, i) => (i + 1) * 20).map((gx) => (
            <line key={`vg-${gx}`} x1={gx} y1={10} x2={gx} y2={210} stroke="var(--border-subtle)" strokeWidth={0.8} />
          ))}
          {Array.from({ length: 10 }, (_, i) => (i + 1) * 20).map((gy) => (
            <line key={`hg-${gy}`} x1={10} y1={gy} x2={310} y2={gy} stroke="var(--border-subtle)" strokeWidth={0.8} />
          ))}

          <polygon
            points={`${vertices.a.x},${vertices.a.y} ${vertices.b.x},${vertices.b.y} ${vertices.c.x},${vertices.c.y} ${vertices.d.x},${vertices.d.y}`}
            fill={analysis.valid ? 'rgba(15, 118, 110, 0.14)' : 'rgba(220, 38, 38, 0.14)'}
            stroke={analysis.valid ? '#0f766e' : '#dc2626'}
            strokeWidth={2.5}
          />

          {VERTEX_KEYS.map((vk) => {
            const pt = vertices[vk];
            return (
              <g
                key={vk}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setDragging(vk);
                }}
                className="cursor-grab active:cursor-grabbing"
              >
                <circle cx={pt.x} cy={pt.y} r={10} fill="transparent" />
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={6.5}
                  fill={dragging === vk ? '#b45309' : '#0f766e'}
                  stroke="#ffffff"
                  strokeWidth={2}
                />
                <text x={pt.x + 9} y={pt.y - 7} fontSize="11" fontWeight="700" fill="var(--text-primary)">
                  {vk.toUpperCase()}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Keyboard / accessible numeric coordinate controls */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {VERTEX_KEYS.map((vk) => (
          <div key={vk} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-xs space-y-1">
            <span className="font-bold text-[var(--text-primary)]">Vertex {vk.toUpperCase()}</span>
            <div className="flex items-center gap-1">
              <label className="text-[var(--text-muted)]" htmlFor={`qvx-${vk}`}>
                x:
              </label>
              <input
                id={`qvx-${vk}`}
                type="number"
                min={20}
                max={300}
                step={10}
                value={Math.round(vertices[vk].x)}
                onChange={(e) =>
                  onChange({
                    ...vertices,
                    [vk]: { ...vertices[vk], x: Number(e.target.value) || 20 },
                  })
                }
                className="w-14 rounded border border-[var(--border-subtle)] px-1 py-0.5 font-mono"
              />
              <label className="text-[var(--text-muted)]" htmlFor={`qvy-${vk}`}>
                y:
              </label>
              <input
                id={`qvy-${vk}`}
                type="number"
                min={20}
                max={200}
                step={10}
                value={Math.round(vertices[vk].y)}
                onChange={(e) =>
                  onChange({
                    ...vertices,
                    [vk]: { ...vertices[vk], y: Number(e.target.value) || 20 },
                  })
                }
                className="w-14 rounded border border-[var(--border-subtle)] px-1 py-0.5 font-mono"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Live Analyzer Readout */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs space-y-1">
        {analysis.valid ? (
          <>
            <p className="font-semibold text-[var(--text-primary)]">
              Live Shape Classification: <span className="text-[var(--accent-primary)] uppercase">{analysis.primaryClassification}</span>
              {' · '}Also satisfies: {analysis.classifications.join(', ')}
            </p>
            <p className="font-mono text-[var(--text-secondary)]">
              Sides: {analysis.sideLengths.map((s) => (s / 10).toFixed(1)).join(' · ')} units
              {' | '}Angles: {analysis.interiorAngles.map((a) => `${a.toFixed(0)}°`).join(' · ')} (Sum {analysis.angleSum.toFixed(0)}°)
            </p>
          </>
        ) : (
          <p className="font-semibold text-rose-700">{analysis.reason}</p>
        )}
      </div>
    </div>
  );
};
