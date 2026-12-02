import React from 'react';
import { degreesToSvgPoint } from '../../algorithms/geometryMath';
import { GeometryDiagramSpec } from '../../types';

export interface SvgGeometryDiagramProps {
  spec: GeometryDiagramSpec;
  className?: string;
}

function describeArc(
  cx: number,
  cy: number,
  radius: number,
  startDeg: number,
  sweepDeg: number
): string {
  const clampedSweep = Math.max(0.5, Math.min(359.5, sweepDeg));
  const start = degreesToSvgPoint(cx, cy, radius, startDeg);
  const end = degreesToSvgPoint(cx, cy, radius, startDeg + clampedSweep);
  const largeArc = clampedSweep > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 0 ${end.x} ${end.y}`;
}

function describeSector(
  cx: number,
  cy: number,
  radius: number,
  startDeg: number,
  sweepDeg: number
): string {
  const clampedSweep = Math.max(0.5, Math.min(359.5, sweepDeg));
  const start = degreesToSvgPoint(cx, cy, radius, startDeg);
  const end = degreesToSvgPoint(cx, cy, radius, startDeg + clampedSweep);
  const largeArc = clampedSweep > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

function renderRightAngleBox(
  cx: number,
  cy: number,
  baseDeg: number,
  size = 16
): React.ReactNode {
  const p1 = degreesToSvgPoint(cx, cy, size, baseDeg);
  const p2 = degreesToSvgPoint(p1.x, p1.y, size, baseDeg + 90);
  const p3 = degreesToSvgPoint(cx, cy, size, baseDeg + 90);
  return (
    <path
      d={`M ${p1.x} ${p1.y} L ${p2.x} ${p2.y} L ${p3.x} ${p3.y}`}
      fill="none"
      stroke="var(--accent-primary)"
      strokeWidth={2}
    />
  );
}

function renderArrowHead(
  tipX: number,
  tipY: number,
  directionDeg: number,
  size = 9
): React.ReactNode {
  const left = degreesToSvgPoint(tipX, tipY, size, directionDeg + 152);
  const right = degreesToSvgPoint(tipX, tipY, size, directionDeg - 152);
  return (
    <polygon
      points={`${tipX},${tipY} ${left.x},${left.y} ${right.x},${right.y}`}
      fill="var(--text-primary)"
    />
  );
}

export const SvgGeometryDiagram: React.FC<SvgGeometryDiagramProps> = ({ spec, className = '' }) => {
  const renderDiagramContent = () => {
    switch (spec.kind) {
      case 'basic-element': {
        const [l1 = 'A', l2 = 'B'] = spec.labels ?? ['A', 'B'];
        if (spec.element === 'point') {
          return (
            <g>
              <circle cx={160} cy={110} r={6} fill="var(--accent-primary)" />
              <text x={160} y={92} textAnchor="middle" className="fill-[var(--text-primary)] text-sm font-bold">
                Point {l1}
              </text>
            </g>
          );
        }
        const hasLeftArrow = spec.element === 'line';
        const hasRightArrow = spec.element === 'line' || spec.element === 'ray';
        return (
          <g>
            <line
              x1={60}
              y1={115}
              x2={260}
              y2={115}
              stroke="var(--text-primary)"
              strokeWidth={3}
              strokeLinecap="round"
            />
            {hasLeftArrow ? renderArrowHead(52, 115, 180) : null}
            {hasRightArrow ? renderArrowHead(268, 115, 0) : null}
            <circle cx={96} cy={115} r={5} fill="var(--accent-primary)" />
            <circle cx={224} cy={115} r={5} fill="var(--accent-primary)" />
            <text x={96} y={96} textAnchor="middle" className="fill-[var(--text-primary)] text-sm font-bold">
              {l1}
            </text>
            <text x={224} y={96} textAnchor="middle" className="fill-[var(--text-primary)] text-sm font-bold">
              {l2}
            </text>
          </g>
        );
      }

      case 'line-pair': {
        const [l1 = 'm', l2 = 'n'] = spec.labels ?? ['m', 'n'];
        if (spec.relation === 'parallel') {
          return (
            <g>
              <line x1={48} y1={78} x2={272} y2={78} stroke="var(--text-primary)" strokeWidth={3} />
              <line x1={48} y1={144} x2={272} y2={144} stroke="var(--text-primary)" strokeWidth={3} />
              {renderArrowHead(42, 78, 180, 8)}
              {renderArrowHead(278, 78, 0, 8)}
              {renderArrowHead(42, 144, 180, 8)}
              {renderArrowHead(278, 144, 0, 8)}
              <path d="M 155 72 L 165 78 L 155 84" fill="none" stroke="var(--accent-primary)" strokeWidth={2.5} />
              <path d="M 155 138 L 165 144 L 155 150" fill="none" stroke="var(--accent-primary)" strokeWidth={2.5} />
              <text x={286} y={82} className="fill-[var(--text-primary)] text-sm font-bold">{l1}</text>
              <text x={286} y={148} className="fill-[var(--text-primary)] text-sm font-bold">{l2}</text>
            </g>
          );
        }
        return (
          <g>
            <line x1={56} y1={115} x2={264} y2={115} stroke="var(--text-primary)" strokeWidth={3} />
            <line x1={160} y1={34} x2={160} y2={196} stroke="var(--text-primary)" strokeWidth={3} />
            {renderArrowHead(48, 115, 180, 8)}
            {renderArrowHead(272, 115, 0, 8)}
            {renderArrowHead(160, 26, 90, 8)}
            {renderArrowHead(160, 204, 270, 8)}
            {renderRightAngleBox(160, 115, 0, 18)}
            <text x={274} y={102} className="fill-[var(--text-primary)] text-sm font-bold">{l1}</text>
            <text x={174} y={38} className="fill-[var(--text-primary)] text-sm font-bold">{l2}</text>
          </g>
        );
      }

      case 'single-angle': {
        const cx = 160;
        const cy = spec.angleDeg > 180 ? 112 : 146;
        const base = spec.baseRotationDeg ?? 0;
        const rRay = 92;
        const endA = degreesToSvgPoint(cx, cy, rRay, base);
        const endB = degreesToSvgPoint(cx, cy, rRay, base + spec.angleDeg);
        const midLabel = degreesToSvgPoint(cx, cy, spec.angleDeg === 90 ? 38 : 48, base + spec.angleDeg / 2);
        const pointCLabel = degreesToSvgPoint(cx, cy, rRay + 14, base);
        const pointALabel = degreesToSvgPoint(cx, cy, rRay + 14, base + spec.angleDeg);
        const vertexOffset = degreesToSvgPoint(cx, cy, 18, base + spec.angleDeg / 2 + 180);

        return (
          <g>
            <path
              d={describeSector(cx, cy, 34, base, spec.angleDeg)}
              fill="var(--accent-soft)"
              stroke="none"
            />
            {Math.abs(spec.angleDeg - 90) < 0.1 ? (
              renderRightAngleBox(cx, cy, base, 18)
            ) : (
              <path
                d={describeArc(cx, cy, 34, base, spec.angleDeg)}
                fill="none"
                stroke="var(--accent-primary)"
                strokeWidth={2.5}
              />
            )}
            <line x1={cx} y1={cy} x2={endA.x} y2={endA.y} stroke="var(--text-primary)" strokeWidth={3} strokeLinecap="round" />
            <line x1={cx} y1={cy} x2={endB.x} y2={endB.y} stroke="var(--text-primary)" strokeWidth={3} strokeLinecap="round" />
            {renderArrowHead(endA.x, endA.y, base, 8)}
            {renderArrowHead(endB.x, endB.y, base + spec.angleDeg, 8)}
            <circle cx={cx} cy={cy} r={4.5} fill="var(--accent-primary)" />

            {spec.showVertexLabel ? (
              <>
                <text x={pointALabel.x} y={pointALabel.y + 4} textAnchor="middle" className="fill-[var(--text-secondary)] text-xs font-bold">
                  A
                </text>
                <text x={vertexOffset.x} y={vertexOffset.y + 4} textAnchor="middle" className="fill-[var(--text-primary)] text-xs font-bold">
                  B
                </text>
                <text x={pointCLabel.x} y={pointCLabel.y + 4} textAnchor="middle" className="fill-[var(--text-secondary)] text-xs font-bold">
                  C
                </text>
              </>
            ) : null}

            {spec.showMeasurement ? (
              <text
                x={midLabel.x}
                y={midLabel.y + 4}
                textAnchor="middle"
                className="fill-[var(--accent-primary)] font-mono-tabular text-xs font-bold"
              >
                {spec.angleDeg}°
              </text>
            ) : spec.unknownLabel ? (
              <text
                x={midLabel.x}
                y={midLabel.y + 4}
                textAnchor="middle"
                className="fill-[var(--accent-primary)] font-mono-tabular text-sm font-bold"
              >
                {spec.unknownLabel}
              </text>
            ) : null}
          </g>
        );
      }

      case 'complementary-pair': {
        const cx = 110;
        const cy = 165;
        const r = 105;
        const end0 = degreesToSvgPoint(cx, cy, r, 0);
        const end90 = degreesToSvgPoint(cx, cy, r, 90);
        const endSplit = degreesToSvgPoint(cx, cy, r, spec.angleADeg);
        const labelA = degreesToSvgPoint(cx, cy, 56, spec.angleADeg / 2);
        const labelB = degreesToSvgPoint(cx, cy, 56, spec.angleADeg + (90 - spec.angleADeg) / 2);
        const angleB = Math.round((90 - spec.angleADeg) * 100) / 100;

        return (
          <g>
            <path d={describeSector(cx, cy, 36, 0, spec.angleADeg)} fill="var(--accent-soft)" />
            <path d={describeArc(cx, cy, 36, 0, spec.angleADeg)} fill="none" stroke="var(--accent-primary)" strokeWidth={2.5} />
            <path d={describeArc(cx, cy, 44, spec.angleADeg, 90 - spec.angleADeg)} fill="none" stroke="var(--text-secondary)" strokeWidth={2} strokeDasharray="4 3" />
            {renderRightAngleBox(cx, cy, 0, 18)}
            <line x1={cx} y1={cy} x2={end0.x} y2={end0.y} stroke="var(--text-primary)" strokeWidth={3} />
            <line x1={cx} y1={cy} x2={end90.x} y2={end90.y} stroke="var(--text-primary)" strokeWidth={3} />
            <line x1={cx} y1={cy} x2={endSplit.x} y2={endSplit.y} stroke="var(--accent-primary)" strokeWidth={2.5} />
            <circle cx={cx} cy={cy} r={4.5} fill="var(--text-primary)" />
            <text x={labelA.x + 6} y={labelA.y + 4} textAnchor="middle" className="fill-[var(--accent-primary)] font-mono-tabular text-xs font-bold">
              {spec.unknownSide === 'a' ? 'a = ?' : `${spec.angleADeg}°`}
            </text>
            <text x={labelB.x} y={labelB.y + 4} textAnchor="middle" className="fill-[var(--text-primary)] font-mono-tabular text-xs font-bold">
              {spec.unknownSide === 'b' ? 'b = ?' : `${angleB}°`}
            </text>
          </g>
        );
      }

      case 'supplementary-pair': {
        const cx = 160;
        const cy = 154;
        const r = 104;
        const endLeft = degreesToSvgPoint(cx, cy, r, 180);
        const endRight = degreesToSvgPoint(cx, cy, r, 0);
        const splitDeg = 180 - spec.angleADeg;
        const endSplit = degreesToSvgPoint(cx, cy, r, splitDeg);
        const labelLeft = degreesToSvgPoint(cx, cy, 56, splitDeg + spec.angleADeg / 2);
        const labelRight = degreesToSvgPoint(cx, cy, 56, splitDeg / 2);
        const angleB = Math.round((180 - spec.angleADeg) * 100) / 100;

        return (
          <g>
            <path d={describeSector(cx, cy, 34, splitDeg, spec.angleADeg)} fill="var(--accent-soft)" />
            <path d={describeArc(cx, cy, 34, splitDeg, spec.angleADeg)} fill="none" stroke="var(--accent-primary)" strokeWidth={2.5} />
            <path d={describeArc(cx, cy, 42, 0, splitDeg)} fill="none" stroke="var(--text-secondary)" strokeWidth={2} strokeDasharray="4 3" />
            <line x1={endLeft.x} y1={endLeft.y} x2={endRight.x} y2={endRight.y} stroke="var(--text-primary)" strokeWidth={3} />
            <line x1={cx} y1={cy} x2={endSplit.x} y2={endSplit.y} stroke="var(--accent-primary)" strokeWidth={2.5} />
            <circle cx={cx} cy={cy} r={4.5} fill="var(--text-primary)" />
            <text x={labelLeft.x} y={labelLeft.y + 4} textAnchor="middle" className="fill-[var(--accent-primary)] font-mono-tabular text-xs font-bold">
              {spec.unknownSide === 'a' ? 'a = ?' : `${spec.angleADeg}°`}
            </text>
            <text x={labelRight.x} y={labelRight.y + 4} textAnchor="middle" className="fill-[var(--text-primary)] font-mono-tabular text-xs font-bold">
              {spec.unknownSide === 'b' ? 'b = ?' : `${angleB}°`}
            </text>
          </g>
        );
      }

      case 'vertically-opposite': {
        const cx = 160;
        const cy = 112;
        const r = 92;
        const aDeg = spec.angleADeg;
        const pRight = degreesToSvgPoint(cx, cy, r, 0);
        const pLeft = degreesToSvgPoint(cx, cy, r, 180);
        const pUpRight = degreesToSvgPoint(cx, cy, r, aDeg);
        const pDownLeft = degreesToSvgPoint(cx, cy, r, 180 + aDeg);

        const posGiven = degreesToSvgPoint(cx, cy, 48, 180 + aDeg / 2);
        const posOpp = degreesToSvgPoint(cx, cy, 48, aDeg / 2);
        const posAdj = degreesToSvgPoint(cx, cy, 46, aDeg + (180 - aDeg) / 2);

        return (
          <g>
            <path d={describeSector(cx, cy, 32, 180, aDeg)} fill="var(--accent-soft)" />
            <path d={describeArc(cx, cy, 32, 180, aDeg)} fill="none" stroke="var(--accent-primary)" strokeWidth={2.5} />
            {spec.highlightPair !== 'adjacent' ? (
              <path d={describeArc(cx, cy, 32, 0, aDeg)} fill="none" stroke="var(--accent-primary)" strokeWidth={2.5} />
            ) : (
              <path d={describeArc(cx, cy, 38, aDeg, 180 - aDeg)} fill="none" stroke="var(--text-secondary)" strokeWidth={2} strokeDasharray="4 3" />
            )}

            <line x1={pLeft.x} y1={pLeft.y} x2={pRight.x} y2={pRight.y} stroke="var(--text-primary)" strokeWidth={3} />
            <line x1={pDownLeft.x} y1={pDownLeft.y} x2={pUpRight.x} y2={pUpRight.y} stroke="var(--text-primary)" strokeWidth={3} />
            <circle cx={cx} cy={cy} r={4.5} fill="var(--text-primary)" />

            <text x={posGiven.x} y={posGiven.y + 4} textAnchor="middle" className="fill-[var(--accent-primary)] font-mono-tabular text-xs font-bold">
              {aDeg}°
            </text>

            {spec.askFor === 'opposite' ? (
              <text x={posOpp.x} y={posOpp.y + 4} textAnchor="middle" className="fill-[var(--accent-primary)] font-mono-tabular text-xs font-bold">
                x = ?
              </text>
            ) : spec.highlightPair === 'all' ? (
              <text x={posOpp.x} y={posOpp.y + 4} textAnchor="middle" className="fill-[var(--text-secondary)] font-mono-tabular text-xs font-bold">
                {aDeg}°
              </text>
            ) : null}

            {spec.askFor === 'adjacent' ? (
              <text x={posAdj.x} y={posAdj.y + 4} textAnchor="middle" className="fill-[var(--text-primary)] font-mono-tabular text-xs font-bold">
                y = ?
              </text>
            ) : spec.highlightPair === 'all' ? (
              <text x={posAdj.x} y={posAdj.y + 4} textAnchor="middle" className="fill-[var(--text-secondary)] font-mono-tabular text-xs font-bold">
                {180 - aDeg}°
              </text>
            ) : null}
          </g>
        );
      }

      case 'adjacent-pair': {
        const cx = 104;
        const cy = 165;
        const r = 104;
        const total = spec.angleADeg + spec.angleBDeg;
        const end0 = degreesToSvgPoint(cx, cy, r, 0);
        const endMid = degreesToSvgPoint(cx, cy, r, spec.angleADeg);
        const endTop = degreesToSvgPoint(cx, cy, r, total);
        const labelA = degreesToSvgPoint(cx, cy, 56, spec.angleADeg / 2);
        const labelB = degreesToSvgPoint(cx, cy, 56, spec.angleADeg + spec.angleBDeg / 2);

        return (
          <g>
            <path d={describeSector(cx, cy, 34, 0, spec.angleADeg)} fill="var(--accent-soft)" />
            <path d={describeArc(cx, cy, 34, 0, spec.angleADeg)} fill="none" stroke="var(--accent-primary)" strokeWidth={2.5} />
            <path d={describeArc(cx, cy, 42, spec.angleADeg, spec.angleBDeg)} fill="none" stroke="var(--text-secondary)" strokeWidth={2} />
            <line x1={cx} y1={cy} x2={end0.x} y2={end0.y} stroke="var(--text-primary)" strokeWidth={3} />
            <line x1={cx} y1={cy} x2={endMid.x} y2={endMid.y} stroke="var(--accent-primary)" strokeWidth={2.5} />
            <line x1={cx} y1={cy} x2={endTop.x} y2={endTop.y} stroke="var(--text-primary)" strokeWidth={3} />
            <circle cx={cx} cy={cy} r={4.5} fill="var(--text-primary)" />
            <text x={labelA.x + 4} y={labelA.y + 4} textAnchor="middle" className="fill-[var(--accent-primary)] font-mono-tabular text-xs font-bold">
              {spec.angleADeg}°
            </text>
            <text x={labelB.x} y={labelB.y + 4} textAnchor="middle" className="fill-[var(--text-primary)] font-mono-tabular text-xs font-bold">
              {spec.askFor === 'part-b' ? 'b = ?' : `${spec.angleBDeg}°`}
            </text>
          </g>
        );
      }

      case 'around-point': {
        const cx = 160;
        const cy = 112;
        const r = 82;
        let runningDeg = 0;
        const wedges = spec.anglesDeg.map((deg, idx) => {
          const start = runningDeg;
          runningDeg += deg;
          const endPt = degreesToSvgPoint(cx, cy, r, start);
          const labelPt = degreesToSvgPoint(cx, cy, 48, start + deg / 2);
          const isUnknown = spec.unknownIndex === idx;
          return { start, deg, endPt, labelPt, isUnknown, idx };
        });

        return (
          <g>
            {wedges.map((w) => (
              <g key={w.idx}>
                {w.isUnknown ? (
                  <path d={describeSector(cx, cy, 34, w.start, w.deg)} fill="var(--accent-soft)" />
                ) : null}
                <path
                  d={describeArc(cx, cy, w.isUnknown ? 34 : 28 + (w.idx % 2) * 6, w.start, w.deg)}
                  fill="none"
                  stroke={w.isUnknown ? 'var(--accent-primary)' : 'var(--text-secondary)'}
                  strokeWidth={w.isUnknown ? 2.5 : 2}
                />
                <line x1={cx} y1={cy} x2={w.endPt.x} y2={w.endPt.y} stroke="var(--text-primary)" strokeWidth={2.5} />
                <text
                  x={w.labelPt.x}
                  y={w.labelPt.y + 4}
                  textAnchor="middle"
                  className={`font-mono-tabular text-xs font-bold ${
                    w.isUnknown ? 'fill-[var(--accent-primary)]' : 'fill-[var(--text-primary)]'
                  }`}
                >
                  {w.isUnknown ? 'x = ?' : `${w.deg}°`}
                </text>
              </g>
            ))}
            <circle cx={cx} cy={cy} r={4.5} fill="var(--text-primary)" />
          </g>
        );
      }

      case 'parallel-transversal': {
        const yTop = 74;
        const yBot = 152;
        const centerX = 160;
        const centerY = 113;
        const rad = (spec.transversalDeg * Math.PI) / 180;
        const dyTop = centerY - yTop;
        const dxTop = dyTop / Math.tan(rad);
        const ixTop = centerX + dxTop;
        const ixBot = centerX - dxTop;

        const tLow = degreesToSvgPoint(ixBot, yBot, 48, 180 + spec.transversalDeg);
        const tHigh = degreesToSvgPoint(ixTop, yTop, 48, spec.transversalDeg);

        // Top intersection always places the reference angle at upper-right (0..transversalDeg)
        // except alternate-interior / co-interior where lower-left/right makes Z or C clear.
        let topArcStart = 0;
        let topArcSweep = spec.transversalDeg;
        let topValue = `${spec.transversalDeg}°`;
        let botArcStart = 0;
        let botArcSweep = spec.transversalDeg;
        let botValue = spec.askForUnknown ? 'x = ?' : `${spec.transversalDeg}°`;

        if (spec.focusRelation === 'corresponding') {
          topArcStart = 0;
          topArcSweep = spec.transversalDeg;
          botArcStart = 0;
          botArcSweep = spec.transversalDeg;
        } else if (spec.focusRelation === 'alternate-interior') {
          // Upper-left interior (180 .. 180+transversalDeg) & lower-right interior (0 .. transversalDeg)
          topArcStart = 180;
          topArcSweep = spec.transversalDeg;
          botArcStart = 0;
          botArcSweep = spec.transversalDeg;
        } else {
          // Co-interior: right interior pair between parallel tracks
          // Upper-right interior (180+transversalDeg .. 360) has measure 180 - transversalDeg,
          // OR if transversalDeg < 90 put reference at lower-right (0..transversalDeg) and unknown above at upper-right interior (360-(180-deg)).
          topArcStart = 180 + spec.transversalDeg;
          topArcSweep = 180 - spec.transversalDeg;
          botArcStart = 0;
          botArcSweep = spec.transversalDeg;
          topValue = spec.askForUnknown ? 'x = ?' : `${180 - spec.transversalDeg}°`;
          botValue = `${spec.transversalDeg}°`;
        }

        const topLabelPt = degreesToSvgPoint(ixTop, yTop, 40, topArcStart + topArcSweep / 2);
        const botLabelPt = degreesToSvgPoint(ixBot, yBot, 40, botArcStart + botArcSweep / 2);

        return (
          <g>
            {/* Parallel horizontal tracks */}
            <line x1={38} y1={yTop} x2={282} y2={yTop} stroke="var(--text-primary)" strokeWidth={2.5} />
            <line x1={38} y1={yBot} x2={282} y2={yBot} stroke="var(--text-primary)" strokeWidth={2.5} />
            {/* Parallel chevron markers */}
            <path d="M 60 69 L 69 74 L 60 79" fill="none" stroke="var(--accent-primary)" strokeWidth={2} />
            <path d="M 60 147 L 69 152 L 60 157" fill="none" stroke="var(--accent-primary)" strokeWidth={2} />

            {/* Transversal line */}
            <line x1={tLow.x} y1={tLow.y} x2={tHigh.x} y2={tHigh.y} stroke="var(--text-primary)" strokeWidth={2.5} />

            {/* Angle arcs */}
            <path d={describeSector(ixTop, yTop, 24, topArcStart, topArcSweep)} fill="var(--accent-soft)" />
            <path d={describeArc(ixTop, yTop, 24, topArcStart, topArcSweep)} fill="none" stroke="var(--accent-primary)" strokeWidth={2.5} />

            {spec.showSecondAngle !== false ? (
              <>
                <path d={describeSector(ixBot, yBot, 24, botArcStart, botArcSweep)} fill="var(--accent-soft)" />
                <path d={describeArc(ixBot, yBot, 24, botArcStart, botArcSweep)} fill="none" stroke="var(--accent-primary)" strokeWidth={2.5} />
              </>
            ) : null}

            <text x={topLabelPt.x} y={topLabelPt.y + 4} textAnchor="middle" className="fill-[var(--accent-primary)] font-mono-tabular text-xs font-bold">
              {topValue}
            </text>
            {spec.showSecondAngle !== false ? (
              <text x={botLabelPt.x} y={botLabelPt.y + 4} textAnchor="middle" className="fill-[var(--accent-primary)] font-mono-tabular text-xs font-bold">
                {botValue}
              </text>
            ) : null}
          </g>
        );
      }
    }
  };

  const accessibleLabel = (() => {
    switch (spec.kind) {
      case 'basic-element':
        return `Geometric diagram of a ${spec.element}`;
      case 'line-pair':
        return `Diagram showing ${spec.relation} lines`;
      case 'single-angle':
        return `Angle diagram measuring ${spec.showMeasurement ? `${spec.angleDeg} degrees` : 'an angle'}`;
      case 'complementary-pair':
        return `Complementary angle pair diagram with 90 degree corner and ${spec.angleADeg} degree angle`;
      case 'supplementary-pair':
        return `Supplementary angle pair diagram on a 180 degree straight line with ${spec.angleADeg} degree angle`;
      case 'vertically-opposite':
        return `Intersecting lines forming vertically opposite angles with ${spec.angleADeg} degrees`;
      case 'adjacent-pair':
        return `Adjacent angles of ${spec.angleADeg} degrees and ${spec.angleBDeg} degrees sharing a vertex`;
      case 'around-point':
        return `Angles meeting around a single vertex totaling 360 degrees`;
      case 'parallel-transversal':
        return `Two parallel lines crossed by a transversal showing ${spec.focusRelation} angles`;
    }
  })();

  return (
    <div
      className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 flex items-center justify-center ${className}`}
    >
      <svg
        viewBox="0 0 320 220"
        className="w-full max-w-[360px] h-auto select-none"
        role="img"
        aria-label={accessibleLabel}
      >
        {renderDiagramContent()}
      </svg>
    </div>
  );
};
