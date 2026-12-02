import React, { useId } from 'react';
import {
  classifyTriangleBySquaredSides,
  computeCoordinateDistance,
  formatCleanNumber,
} from '../../algorithms/pythagoreanMath';
import { PythagoreanDiagramSpec } from '../../types';

export interface SvgPythagoreanDiagramProps {
  spec: PythagoreanDiagramSpec;
  showRearrangement?: boolean;
  reducedMotion?: boolean;
  className?: string;
}

export const SvgPythagoreanDiagram: React.FC<SvgPythagoreanDiagramProps> = ({
  spec,
  showRearrangement = false,
  reducedMotion = false,
  className = '',
}) => {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');

  if (spec.mode === 'coordinate-distance' && spec.points) {
    const { p1, p2, label1, label2 } = spec.points;
    const dist = computeCoordinateDistance(p1, p2);
    const minX = Math.min(0, p1.x, p2.x) - 2;
    const maxX = Math.max(0, p1.x, p2.x) + 2;
    const minY = Math.min(0, p1.y, p2.y) - 2;
    const maxY = Math.max(0, p1.y, p2.y) + 2;
    const spanX = Math.max(4, maxX - minX);
    const spanY = Math.max(4, maxY - minY);
    const pad = 34;
    const width = 340;
    const height = 240;
    const plotW = width - pad * 2;
    const plotH = height - pad * 2;
    const scale = Math.min(plotW / spanX, plotH / spanY);
    const originOffsetX = pad + (plotW - spanX * scale) / 2;
    const originOffsetY = pad + (plotH - spanY * scale) / 2;

    const toSvg = (x: number, y: number) => ({
      x: originOffsetX + (x - minX) * scale,
      y: originOffsetY + (maxY - y) * scale,
    });

    const s1 = toSvg(p1.x, p1.y);
    const s2 = toSvg(p2.x, p2.y);
    const corner = toSvg(p2.x, p1.y);
    const ox = toSvg(0, 0).x;
    const oy = toSvg(0, 0).y;

    const gridLinesX: number[] = [];
    for (let gx = Math.ceil(minX); gx <= Math.floor(maxX); gx += 1) {
      gridLinesX.push(gx);
    }
    const gridLinesY: number[] = [];
    for (let gy = Math.ceil(minY); gy <= Math.floor(maxY); gy += 1) {
      gridLinesY.push(gy);
    }

    const stepX = spanX > 16 ? 2 : 1;
    const stepY = spanY > 14 ? 2 : 1;

    const rightBoxDirX = s1.x <= corner.x ? -10 : 10;
    const rightBoxDirY = s2.y <= corner.y ? -10 : 10;

    return (
      <figure
        className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 ${className}`}
      >
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto max-h-[260px]" role="img" aria-label={spec.caption ?? 'Coordinate grid right triangle distance diagram'}>
          {/* Grid */}
          {gridLinesX
            .filter((gx) => gx % stepX === 0)
            .map((gx) => {
              const sx = toSvg(gx, 0).x;
              return (
                <line
                  key={`gx-${gx}`}
                  x1={sx}
                  y1={originOffsetY}
                  x2={sx}
                  y2={originOffsetY + spanY * scale}
                  stroke={gx === 0 ? 'var(--text-muted)' : 'var(--border-subtle)'}
                  strokeWidth={gx === 0 ? 1.6 : 0.8}
                />
              );
            })}
          {gridLinesY
            .filter((gy) => gy % stepY === 0)
            .map((gy) => {
              const sy = toSvg(0, gy).y;
              return (
                <line
                  key={`gy-${gy}`}
                  x1={originOffsetX}
                  y1={sy}
                  x2={originOffsetX + spanX * scale}
                  y2={sy}
                  stroke={gy === 0 ? 'var(--text-muted)' : 'var(--border-subtle)'}
                  strokeWidth={gy === 0 ? 1.6 : 0.8}
                />
              );
            })}

          {/* Axis Labels */}
          <text x={originOffsetX + spanX * scale - 6} y={Math.min(height - 8, Math.max(14, oy - 5))} fontSize="10" fill="var(--text-muted)" textAnchor="end" fontWeight="600">
            x
          </text>
          <text x={Math.min(width - 12, Math.max(14, ox + 6))} y={originOffsetY + 10} fontSize="10" fill="var(--text-muted)" fontWeight="600">
            y
          </text>

          {/* Δx and Δy right triangle legs */}
          {dist.dx > 0 && dist.dy > 0 ? (
            <>
              <line
                x1={s1.x}
                y1={s1.y}
                x2={corner.x}
                y2={corner.y}
                stroke="#0f766e"
                strokeWidth={2}
                strokeDasharray="5 4"
              />
              <line
                x1={corner.x}
                y1={corner.y}
                x2={s2.x}
                y2={s2.y}
                stroke="#1d4ed8"
                strokeWidth={2}
                strokeDasharray="5 4"
              />
              <polyline
                points={`${corner.x + rightBoxDirX},${corner.y} ${corner.x + rightBoxDirX},${corner.y + rightBoxDirY} ${corner.x},${corner.y + rightBoxDirY}`}
                fill="none"
                stroke="#0f766e"
                strokeWidth={1.6}
              />
              <text
                x={(s1.x + corner.x) / 2}
                y={corner.y + (s2.y <= corner.y ? 14 : -7)}
                fontSize="11"
                fontWeight="700"
                fill="#0f766e"
                textAnchor="middle"
              >
                Δx = {formatCleanNumber(dist.dx)}
              </text>
              <text
                x={corner.x + (s1.x <= corner.x ? 8 : -8)}
                y={(corner.y + s2.y) / 2 + 4}
                fontSize="11"
                fontWeight="700"
                fill="#1d4ed8"
                textAnchor={s1.x <= corner.x ? 'start' : 'end'}
              >
                Δy = {formatCleanNumber(dist.dy)}
              </text>
            </>
          ) : null}

          {/* Hypotenuse d */}
          <line x1={s1.x} y1={s1.y} x2={s2.x} y2={s2.y} stroke="#b45309" strokeWidth={3} />
          <circle cx={s1.x} cy={s1.y} r={5} fill="#0f766e" stroke="#ffffff" strokeWidth={1.5} />
          <circle cx={s2.x} cy={s2.y} r={5} fill="#b45309" stroke="#ffffff" strokeWidth={1.5} />

          <text
            x={s1.x}
            y={s1.y + (s1.y > s2.y ? 15 : -9)}
            fontSize="11"
            fontWeight="700"
            fill="var(--text-primary)"
            textAnchor="middle"
          >
            {label1 ?? `(${p1.x}, ${p1.y})`}
          </text>
          <text
            x={s2.x}
            y={s2.y + (s2.y < s1.y ? -9 : 15)}
            fontSize="11"
            fontWeight="700"
            fill="var(--text-primary)"
            textAnchor="middle"
          >
            {label2 ?? `(${p2.x}, ${p2.y})`}
          </text>
          <text
            x={(s1.x + s2.x) / 2 + (s1.x <= s2.x ? -10 : 10)}
            y={(s1.y + s2.y) / 2 - 6}
            fontSize="11"
            fontWeight="700"
            fill="#b45309"
            textAnchor={s1.x <= s2.x ? 'end' : 'start'}
          >
            d = ?
          </text>
        </svg>
        {spec.caption ? (
          <figcaption className="mt-1.5 text-center text-xs text-[var(--text-secondary)]">
            {spec.caption}
          </figcaption>
        ) : null}
      </figure>
    );
  }

  if (spec.mode === 'side-squares') {
    const a = Math.max(1.5, spec.legA ?? 3);
    const b = Math.max(1.5, spec.legB ?? 4);
    const showProof = showRearrangement || spec.squareDisplay === 'rearrangement';

    // Construct right triangle with corner C at (0,0), B at (b,0), A at (0,-a) in local coords
    const cLen = Math.sqrt(a * a + b * b);
    const ux = -b / cLen;
    const uy = -a / cLen;
    // Outward normal for hypotenuse AB pointing away from C(0,0):
    const nx = a / cLen;
    const ny = -b / cLen;
    // Actually vector AB = B - A = (b, a). Rotating (b, a) counterclockwise in screen coords (right/down) outward from C(0,0) is (a, -b)
    const sqC1 = { x: b, y: 0 };
    const sqC2 = { x: b + nx * cLen, y: 0 + ny * cLen };
    const sqC3 = { x: 0 + nx * cLen, y: -a + ny * cLen };
    const sqC4 = { x: 0, y: -a };

    const pts = [
      { x: -a, y: 0 },
      { x: -a, y: -a },
      { x: 0, y: 0 },
      { x: b, y: 0 },
      { x: b, y: b },
      { x: 0, y: b },
      sqC1,
      sqC2,
      sqC3,
      sqC4,
    ];
    const minX = Math.min(...pts.map((p) => p.x));
    const maxX = Math.max(...pts.map((p) => p.x));
    const minY = Math.min(...pts.map((p) => p.y));
    const maxY = Math.max(...pts.map((p) => p.y));
    const span = Math.max(maxX - minX, maxY - minY, 1);
    const scale = 175 / span;
    const cxView = 170 - ((minX + maxX) / 2) * scale;
    const cyView = 138 - ((minY + maxY) / 2) * scale;
    const mapPt = (p: { x: number; y: number }) => ({
      x: cxView + p.x * scale,
      y: cyView + p.y * scale,
    });

    const vC = mapPt({ x: 0, y: 0 });
    const vA = mapPt({ x: 0, y: -a });
    const vB = mapPt({ x: b, y: 0 });
    const cSqPts = [sqC1, sqC2, sqC3, sqC4].map(mapPt);
    const cCenter = {
      x: (cSqPts[0].x + cSqPts[2].x) / 2,
      y: (cSqPts[0].y + cSqPts[2].y) / 2,
    };

    const aSqCenter = mapPt({ x: -a / 2, y: -a / 2 });
    const bSqCenter = mapPt({ x: b / 2, y: b / 2 });

    // Bhaskara / rearrangement inner proof square inside c² (side = |b - a|, 4 copies of a×b triangles!)
    const bhaskaraSize = 104;
    const bhaskaraA = (a / cLen) * bhaskaraSize;
    const bhaskaraB = (b / cLen) * bhaskaraSize;
    const bx0 = 365;
    const by0 = 86;

    return (
      <figure
        className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 ${className}`}
      >
        <svg
          viewBox={showProof ? '0 0 510 275' : '0 0 340 275'}
          className="w-full h-auto max-h-[280px]"
          role="img"
          aria-label={spec.caption ?? 'Pythagorean squares on triangle sides diagram'}
        >
          <defs>
            <pattern id={`hatch-${uid}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="6" stroke="#1d4ed8" strokeOpacity="0.22" strokeWidth="1.5" />
            </pattern>
          </defs>

          {/* Square on Leg a (left of vertical leg) */}
          <rect
            x={vA.x - a * scale}
            y={vA.y}
            width={a * scale}
            height={a * scale}
            fill="rgba(15, 118, 110, 0.16)"
            stroke="#0f766e"
            strokeWidth={1.8}
          />
          <text x={aSqCenter.x} y={aSqCenter.y + 4} fontSize="11" fontWeight="700" fill="#0f766e" textAnchor="middle">
            {spec.labels?.areaA ?? `a²=${formatCleanNumber(a * a)}`}
          </text>

          {/* Square on Leg b (below horizontal leg) */}
          <rect
            x={vC.x}
            y={vC.y}
            width={b * scale}
            height={b * scale}
            fill={`url(#hatch-${uid})`}
            stroke="#1d4ed8"
            strokeWidth={1.8}
          />
          <text x={bSqCenter.x} y={bSqCenter.y + 4} fontSize="11" fontWeight="700" fill="#1d4ed8" textAnchor="middle">
            {spec.labels?.areaB ?? `b²=${formatCleanNumber(b * b)}`}
          </text>

          {/* Square on Hypotenuse c */}
          <polygon
            points={cSqPts.map((p) => `${p.x},${p.y}`).join(' ')}
            fill="rgba(217, 119, 6, 0.18)"
            stroke="#b45309"
            strokeWidth={2}
          />
          <text x={cCenter.x} y={cCenter.y + 4} fontSize="11" fontWeight="700" fill="#92400e" textAnchor="middle">
            {spec.labels?.areaC ?? `c²=${formatCleanNumber(a * a + b * b)}`}
          </text>

          {/* Central Right Triangle */}
          <polygon
            points={`${vC.x},${vC.y} ${vA.x},${vA.y} ${vB.x},${vB.y}`}
            fill="var(--bg-surface)"
            stroke="var(--text-primary)"
            strokeWidth={2.2}
          />
          <polyline
            points={`${vC.x},${vC.y - 9} ${vC.x + 9},${vC.y - 9} ${vC.x + 9},${vC.y}`}
            fill="none"
            stroke="var(--text-primary)"
            strokeWidth={1.6}
          />

          {/* Visual Rearrangement Proof (Bhaskara 4-triangle + inner square decomposition of c²) */}
          {showProof ? (
            <g className={reducedMotion ? '' : 'transition-opacity duration-300'}>
              <rect
                x={bx0 - 16}
                y={by0 - 44}
                width={150}
                height={186}
                rx={10}
                fill="var(--bg-surface)"
                stroke="var(--border-subtle)"
              />
              <text x={bx0 + 59} y={by0 - 24} fontSize="11" fontWeight="700" fill="var(--text-primary)" textAnchor="middle">
                Rearrangement of c²
              </text>
              <text x={bx0 + 59} y={by0 - 10} fontSize="10" fill="var(--text-secondary)" textAnchor="middle">
                4·(½ab) + (b−a)² = a² + b²
              </text>
              {/* Outer c x c square tilted? Even clearer: axis-aligned (a+b)x(a+b) vs c² frame */}
              <rect
                x={bx0 + 6}
                y={by0 + 4}
                width={bhaskaraSize}
                height={bhaskaraSize}
                fill="rgba(217,119,6,0.12)"
                stroke="#b45309"
                strokeWidth={2}
              />
              {/* 4 right triangles inside (a+b) square forming tilted inner c² */}
              <polygon
                points={`${bx0 + 6},${by0 + 4} ${bx0 + 6 + bhaskaraA},${by0 + 4} ${bx0 + 6},${by0 + 4 + bhaskaraB}`}
                fill="rgba(15,118,110,0.28)"
                stroke="#0f766e"
                strokeWidth={1.2}
              />
              <polygon
                points={`${bx0 + 6 + bhaskaraSize},${by0 + 4} ${bx0 + 6 + bhaskaraSize},${by0 + 4 + bhaskaraA} ${bx0 + 6 + bhaskaraA},${by0 + 4}`}
                fill="rgba(29,78,216,0.24)"
                stroke="#1d4ed8"
                strokeWidth={1.2}
              />
              <polygon
                points={`${bx0 + 6 + bhaskaraSize},${by0 + 4 + bhaskaraSize} ${bx0 + 6 + bhaskaraSize - bhaskaraA},${by0 + 4 + bhaskaraSize} ${bx0 + 6 + bhaskaraSize},${by0 + 4 + bhaskaraA}`}
                fill="rgba(15,118,110,0.28)"
                stroke="#0f766e"
                strokeWidth={1.2}
              />
              <polygon
                points={`${bx0 + 6},${by0 + 4 + bhaskaraSize} ${bx0 + 6},${by0 + 4 + bhaskaraB} ${bx0 + 6 + bhaskaraSize - bhaskaraA},${by0 + 4 + bhaskaraSize}`}
                fill="rgba(29,78,216,0.24)"
                stroke="#1d4ed8"
                strokeWidth={1.2}
              />
              <text x={bx0 + 59} y={by0 + 4 + bhaskaraSize / 2 + 4} fontSize="11" fontWeight="700" fill="#92400e" textAnchor="middle">
                c² = {formatCleanNumber(a * a + b * b)}
              </text>
              <text x={bx0 + 59} y={by0 + bhaskaraSize + 24} fontSize="10.5" fontWeight="700" fill="#0f766e" textAnchor="middle">
                {formatCleanNumber(a * a)} + {formatCleanNumber(b * b)} = {formatCleanNumber(a * a + b * b)}
              </text>
            </g>
          ) : null}

          <span className="hidden" data-ux={ux} />
        </svg>
        {spec.caption ? (
          <figcaption className="mt-1.5 text-center text-xs text-[var(--text-secondary)]">
            {spec.caption}
          </figcaption>
        ) : null}
      </figure>
    );
  }

  if (spec.mode === 'converse-triangle') {
    const s1 = spec.sideA ?? 3;
    const s2 = spec.sideB ?? 4;
    const s3 = spec.sideC ?? 5;
    const evalRes = classifyTriangleBySquaredSides(s1, s2, s3);
    const [a, b, c] = evalRes.sortedSides;

    if (!evalRes.validTriangle) {
      // Degenerate or broken triangle inequality visual
      const totalBar = Math.max(c, a + b, 1);
      const pxScale = 230 / totalBar;
      const startX = 55;
      const gap = evalRes.classification === 'degenerate' ? 0 : Math.max(8, (c - (a + b)) * pxScale);
      return (
        <figure className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 ${className}`}>
          <svg viewBox="0 0 340 175" className="w-full h-auto max-h-[210px]" role="img" aria-label="Invalid or degenerate triangle segments">
            <text x="170" y="24" fontSize="11" fontWeight="700" fill="#b91c1c" textAnchor="middle">
              {evalRes.classification === 'degenerate'
                ? 'Degenerate Flat Line (a + b = c — Zero Area)'
                : 'Cannot Close (a + b < c — Gap Remains)'}
            </text>
            {/* Base side c */}
            <line x1={startX} y1="115" x2={startX + c * pxScale} y2="115" stroke="var(--text-primary)" strokeWidth="4" strokeLinecap="round" />
            <text x={startX + (c * pxScale) / 2} y="138" fontSize="11" fontWeight="700" fill="var(--text-primary)" textAnchor="middle">
              Longest c = {formatCleanNumber(c)}
            </text>

            {/* Shorter legs a and b collapsing onto c */}
            <line
              x1={startX}
              y1={evalRes.classification === 'degenerate' ? 98 : 88}
              x2={startX + a * pxScale}
              y2={evalRes.classification === 'degenerate' ? 98 : 74}
              stroke="#0f766e"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <text x={startX + (a * pxScale) / 2} y="66" fontSize="11" fontWeight="700" fill="#0f766e" textAnchor="middle">
              a = {formatCleanNumber(a)}
            </text>

            <line
              x1={startX + c * pxScale}
              y1={evalRes.classification === 'degenerate' ? 98 : 88}
              x2={startX + c * pxScale - b * pxScale}
              y2={evalRes.classification === 'degenerate' ? 98 : 74}
              stroke="#1d4ed8"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <text x={startX + c * pxScale - (b * pxScale) / 2} y="66" fontSize="11" fontWeight="700" fill="#1d4ed8" textAnchor="middle">
              b = {formatCleanNumber(b)}
            </text>

            {gap > 0 ? (
              <line
                x1={startX + a * pxScale}
                y1="74"
                x2={startX + c * pxScale - b * pxScale}
                y2="74"
                stroke="#dc2626"
                strokeWidth="2"
                strokeDasharray="4 3"
              />
            ) : null}
          </svg>
        </figure>
      );
    }

    // Valid triangle via Law of Cosines: base c on bottom from (0,0) to (c,0), apex C at (x, -y)
    const cosA = (b * b + c * c - a * a) / (2 * b * c);
    const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
    const px = b * cosA;
    const py = -b * sinA;
    const scale = Math.min(220 / c, 125 / Math.max(Math.abs(py), 0.1));
    const ox = (340 - c * scale) / 2;
    const oy = 158;
    const pLeft = { x: ox, y: oy };
    const pRight = { x: ox + c * scale, y: oy };
    const pTop = { x: ox + px * scale, y: oy + py * scale };

    return (
      <figure className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 ${className}`}>
        <svg viewBox="0 0 340 200" className="w-full h-auto max-h-[220px]" role="img" aria-label={spec.caption ?? 'Triangle converse classification diagram'}>
          <polygon
            points={`${pLeft.x},${pLeft.y} ${pRight.x},${pRight.y} ${pTop.x},${pTop.y}`}
            fill="rgba(15, 118, 110, 0.12)"
            stroke="var(--text-primary)"
            strokeWidth={2.5}
          />
          {/* Angle indicator at apex opposite longest side c */}
          <circle cx={pTop.x} cy={pTop.y} r={4} fill="#b45309" />
          <text x={pTop.x} y={pTop.y - 10} fontSize="10.5" fontWeight="700" fill="#b45309" textAnchor="middle">
            ?°
          </text>
          <text x={(pLeft.x + pTop.x) / 2 - 12} y={(pLeft.y + pTop.y) / 2} fontSize="11.5" fontWeight="700" fill="#0f766e" textAnchor="end">
            {spec.labels?.b ?? formatCleanNumber(b)}
          </text>
          <text x={(pRight.x + pTop.x) / 2 + 12} y={(pRight.y + pTop.y) / 2} fontSize="11.5" fontWeight="700" fill="#1d4ed8" textAnchor="start">
            {spec.labels?.a ?? formatCleanNumber(a)}
          </text>
          <text x={(pLeft.x + pRight.x) / 2} y={oy + 18} fontSize="11.5" fontWeight="700" fill="var(--text-primary)" textAnchor="middle">
            {spec.labels?.c ?? formatCleanNumber(c)}
          </text>
        </svg>
        {spec.caption ? (
          <figcaption className="mt-1.5 text-center text-xs text-[var(--text-secondary)]">
            {spec.caption}
          </figcaption>
        ) : null}
      </figure>
    );
  }

  if (spec.mode === 'rectangle-diagonal') {
    const w = Math.max(1, spec.legA ?? 12);
    const h = Math.max(1, spec.legB ?? 9);
    const scale = Math.min(200 / w, 125 / h);
    const rw = w * scale;
    const rh = h * scale;
    const x0 = (340 - rw) / 2;
    const y0 = (200 - rh) / 2;

    return (
      <figure className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 ${className}`}>
        <svg viewBox="0 0 340 215" className="w-full h-auto max-h-[230px]" role="img" aria-label="Rectangle diagonal right triangle">
          <rect
            x={x0}
            y={y0}
            width={rw}
            height={rh}
            fill="rgba(59, 130, 246, 0.08)"
            stroke="var(--text-primary)"
            strokeWidth={2.2}
          />
          <polyline
            points={`${x0},${y0 + rh - 12} ${x0 + 12},${y0 + rh - 12} ${x0 + 12},${y0 + rh}`}
            fill="none"
            stroke="#0f766e"
            strokeWidth={1.8}
          />
          <line
            x1={x0}
            y1={y0}
            x2={x0 + rw}
            y2={y0 + rh}
            stroke="#b45309"
            strokeWidth={3}
            strokeDasharray="6 4"
          />
          <text x={x0 + rw / 2} y={y0 + rh + 18} fontSize="12" fontWeight="700" fill="#0f766e" textAnchor="middle">
            {spec.labels?.a ?? `${w}`}
          </text>
          <text x={x0 - 10} y={y0 + rh / 2 + 4} fontSize="12" fontWeight="700" fill="#1d4ed8" textAnchor="end">
            {spec.labels?.b ?? `${h}`}
          </text>
          <text x={x0 + rw / 2 + 8} y={y0 + rh / 2 - 8} fontSize="12" fontWeight="700" fill="#b45309" textAnchor="start">
            {spec.labels?.c ?? 'd'}
          </text>
        </svg>
        {spec.caption ? (
          <figcaption className="mt-1.5 text-center text-xs text-[var(--text-secondary)]">
            {spec.caption}
          </figcaption>
        ) : null}
      </figure>
    );
  }

  if (spec.mode === 'ladder-wall') {
    const g = Math.max(1, spec.legA ?? 5);
    const w = Math.max(1, spec.legB ?? 12);
    const ratio = Math.min(2.2, Math.max(0.45, w / g));
    const gx = 95;
    const gy = 175;
    const basePx = ratio > 1.4 ? 95 : 135;
    const wallPx = Math.min(130, Math.max(70, basePx * ratio));

    return (
      <figure className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 ${className}`}>
        <svg viewBox="0 0 340 215" className="w-full h-auto max-h-[230px]" role="img" aria-label="Ladder or ramp against vertical wall">
          {/* Wall */}
          <rect x={gx - 18} y={gy - wallPx - 14} width="18" height={wallPx + 14} fill="rgba(100,116,139,0.22)" stroke="var(--border-strong)" />
          <line x1={gx} y1={gy - wallPx - 14} x2={gx} y2={gy} stroke="var(--text-primary)" strokeWidth={2.5} />
          {/* Ground */}
          <line x1={gx - 22} y1={gy} x2={gx + basePx + 45} y2={gy} stroke="var(--text-primary)" strokeWidth={2.5} />
          {/* Right angle */}
          <polyline
            points={`${gx},${gy - 13} ${gx + 13},${gy - 13} ${gx + 13},${gy}`}
            fill="none"
            stroke="#0f766e"
            strokeWidth={1.8}
          />
          {/* Ladder / Ramp */}
          <line
            x1={gx}
            y1={gy - wallPx}
            x2={gx + basePx}
            y2={gy}
            stroke="#b45309"
            strokeWidth={4}
            strokeLinecap="round"
          />
          <text x={gx - 24} y={gy - wallPx / 2} fontSize="11.5" fontWeight="700" fill="#1d4ed8" textAnchor="end">
            {spec.ladderScene?.wallLabel ?? 'wall'}
          </text>
          <text x={gx + basePx / 2} y={gy + 18} fontSize="11.5" fontWeight="700" fill="#0f766e" textAnchor="middle">
            {spec.ladderScene?.groundLabel ?? 'ground'}
          </text>
          <text x={gx + basePx / 2 + 14} y={gy - wallPx / 2 - 4} fontSize="11.5" fontWeight="700" fill="#b45309" textAnchor="start">
            {spec.ladderScene?.ladderLabel ?? 'hypotenuse'}
          </text>
        </svg>
      </figure>
    );
  }

  // Default: 'right-triangle' (with optional rotationDeg + highlightHypotenuse + Not Drawn to Scale badge)
  const rawA = Math.max(1, spec.legA ?? 3);
  const rawB = Math.max(1, spec.legB ?? 4);
  const clampRatio = Math.min(2.2, Math.max(0.45, rawB / rawA));
  const lenA = 92;
  const lenB = lenA * clampRatio;
  const rot = spec.rotationDeg ?? 0;

  // Center triangle around (170, 112)
  const ptsLocal = [
    { x: -lenB / 2, y: lenA / 2 }, // Right angle corner C
    { x: -lenB / 2, y: -lenA / 2 }, // Top A
    { x: lenB / 2, y: lenA / 2 }, // Right B
  ];
  const rad = (rot * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const rotPt = (p: { x: number; y: number }) => ({
    x: 170 + p.x * cos - p.y * sin,
    y: 112 + p.x * sin + p.y * cos,
  });

  const pC = rotPt(ptsLocal[0]);
  const pA = rotPt(ptsLocal[1]);
  const pB = rotPt(ptsLocal[2]);
  const sqOffset = 12;
  const pSq1 = rotPt({ x: ptsLocal[0].x, y: ptsLocal[0].y - sqOffset });
  const pSq2 = rotPt({ x: ptsLocal[0].x + sqOffset, y: ptsLocal[0].y - sqOffset });
  const pSq3 = rotPt({ x: ptsLocal[0].x + sqOffset, y: ptsLocal[0].y });

  // Compute outward centroid normals for clean labels
  const centroid = { x: (pC.x + pA.x + pB.x) / 3, y: (pC.y + pA.y + pB.y) / 3 };
  const labelPos = (p1: { x: number; y: number }, p2: { x: number; y: number }, push = 16) => {
    const mx = (p1.x + p2.x) / 2;
    const my = (p1.y + p2.y) / 2;
    const dx = mx - centroid.x;
    const dy = my - centroid.y;
    const d = Math.hypot(dx, dy) || 1;
    return { x: mx + (dx / d) * push, y: my + (dy / d) * push };
  };

  const posA = labelPos(pC, pA, 18);
  const posB = labelPos(pC, pB, 18);
  const posC = labelPos(pA, pB, 18);

  return (
    <figure className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 relative ${className}`}>
      {spec.notToScale ? (
        <span className="inline-block rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)]">
          Not Drawn to Scale
        </span>
      ) : null}
      <svg viewBox="0 0 340 220" className="w-full h-auto max-h-[235px]" role="img" aria-label={spec.caption ?? 'Right triangle diagram'}>
        <polygon
          points={`${pC.x},${pC.y} ${pA.x},${pA.y} ${pB.x},${pB.y}`}
          fill="rgba(15, 118, 110, 0.1)"
          stroke="var(--text-primary)"
          strokeWidth={2.2}
        />
        {spec.highlightHypotenuse ? (
          <line
            x1={pA.x}
            y1={pA.y}
            x2={pB.x}
            y2={pB.y}
            stroke="#b45309"
            strokeWidth={3.6}
          />
        ) : null}
        <polyline
          points={`${pSq1.x},${pSq1.y} ${pSq2.x},${pSq2.y} ${pSq3.x},${pSq3.y}`}
          fill="none"
          stroke="#0f766e"
          strokeWidth={1.8}
        />
        <text x={posA.x} y={posA.y + 4} fontSize="11.5" fontWeight="700" fill="#0f766e" textAnchor="middle">
          {spec.labels?.a ?? formatCleanNumber(rawA)}
        </text>
        <text x={posB.x} y={posB.y + 4} fontSize="11.5" fontWeight="700" fill="#1d4ed8" textAnchor="middle">
          {spec.labels?.b ?? formatCleanNumber(rawB)}
        </text>
        <text x={posC.x} y={posC.y + 4} fontSize="11.5" fontWeight="700" fill="#b45309" textAnchor="middle">
          {spec.labels?.c ?? 'c'}
        </text>
      </svg>
      {spec.caption ? (
        <figcaption className="mt-1.5 text-center text-xs text-[var(--text-secondary)]">
          {spec.caption}
        </figcaption>
      ) : null}
    </figure>
  );
};
