import React, { useRef, useState } from 'react';
import { Eye, EyeOff, RotateCcw } from 'lucide-react';
import { degreesToSvgPoint } from '../../algorithms/geometryMath';
import { Button } from '../ui/Button';

export interface ProtractorOverlayProps {
  mode: 'protractor-measure' | 'protractor-construct';
  targetDeg: number;
  constructedDeg: number;
  onChangeConstructedDeg?: (deg: number) => void;
}

const CX = 160;
const CY = 168;
const PROTRACTOR_R = 112;
const RAY_R = 100;

export const ProtractorOverlay: React.FC<ProtractorOverlayProps> = ({
  mode,
  targetDeg,
  constructedDeg,
  onChangeConstructedDeg,
}) => {
  const [showProtractor, setShowProtractor] = useState(true);
  const [protractorOffsetDeg, setProtractorOffsetDeg] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const displayedAngle = mode === 'protractor-measure' ? targetDeg : constructedDeg;
  const baseEnd = degreesToSvgPoint(CX, CY, RAY_R, 0);
  const activeEnd = degreesToSvgPoint(CX, CY, RAY_R, displayedAngle);
  const arcStart = degreesToSvgPoint(CX, CY, 34, 0);
  const arcEnd = degreesToSvgPoint(CX, CY, 34, displayedAngle);
  const largeArc = displayedAngle > 180 ? 1 : 0;

  const updateAngleFromPointer = (clientX: number, clientY: number) => {
    if (mode !== 'protractor-construct' || !onChangeConstructedDeg || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = 320 / rect.width;
    const scaleY = 220 / rect.height;
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;
    const rawRad = Math.atan2(CY - y, x - CX);
    let deg = Math.round((rawRad * 180) / Math.PI);
    if (deg < 0) deg = deg > -90 ? 0 : 180;
    const clamped = Math.max(5, Math.min(175, deg));
    onChangeConstructedDeg(clamped);
  };

  const ticks = Array.from({ length: 37 }, (_, i) => i * 5); // 0 to 180 step 5

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowProtractor((v) => !v)}
          >
            {showProtractor ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
            <span>{showProtractor ? 'Hide Protractor' : 'Show Protractor'}</span>
          </Button>
          {showProtractor && mode === 'protractor-measure' ? (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setProtractorOffsetDeg((v) => Math.max(-30, v - 5))}
              >
                Rotate -5°
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setProtractorOffsetDeg((v) => Math.min(30, v + 5))}
              >
                Rotate +5°
              </Button>
              {protractorOffsetDeg !== 0 ? (
                <Button variant="ghost" size="sm" onClick={() => setProtractorOffsetDeg(0)}>
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Align 0°</span>
                </Button>
              ) : null}
            </>
          ) : null}
        </div>

        {mode === 'protractor-construct' ? (
          <span className="font-mono-tabular text-sm font-bold text-[var(--accent-primary)]">
            Current Ray: {constructedDeg}°
          </span>
        ) : (
          <span className="text-xs text-[var(--text-muted)]">
            0° aligns with the right baseline ray
          </span>
        )}
      </div>

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3">
        <svg
          ref={svgRef}
          viewBox="0 0 320 220"
          className={`w-full max-w-[400px] mx-auto h-auto select-none ${
            mode === 'protractor-construct' ? 'touch-none cursor-crosshair' : ''
          }`}
          role="img"
          aria-label={
            mode === 'protractor-measure'
              ? 'Virtual protractor over an angle to measure'
              : `Interactive protractor set to ${constructedDeg} degrees`
          }
          onPointerDown={(e) => {
            if (mode !== 'protractor-construct') return;
            setIsDragging(true);
            e.currentTarget.setPointerCapture(e.pointerId);
            updateAngleFromPointer(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (isDragging && mode === 'protractor-construct') {
              updateAngleFromPointer(e.clientX, e.clientY);
            }
          }}
          onPointerUp={() => setIsDragging(false)}
          onPointerCancel={() => setIsDragging(false)}
        >
          {/* Semi-circular Protractor Overlay */}
          {showProtractor ? (
            <g transform={`rotate(${-protractorOffsetDeg} ${CX} ${CY})`} opacity={0.92}>
              <path
                d={`M ${CX - PROTRACTOR_R} ${CY} A ${PROTRACTOR_R} ${PROTRACTOR_R} 0 0 1 ${
                  CX + PROTRACTOR_R
                } ${CY} Z`}
                fill="var(--bg-surface)"
                fillOpacity={0.78}
                stroke="var(--border-strong)"
                strokeWidth={1.75}
              />
              <path
                d={`M ${CX - 66} ${CY} A 66 66 0 0 1 ${CX + 66} ${CY}`}
                fill="none"
                stroke="var(--border-subtle)"
                strokeWidth={1}
              />
              {ticks.map((deg) => {
                const isMajor = deg % 30 === 0;
                const isTen = deg % 10 === 0;
                const outer = degreesToSvgPoint(CX, CY, PROTRACTOR_R, deg);
                const inner = degreesToSvgPoint(
                  CX,
                  CY,
                  PROTRACTOR_R - (isMajor ? 14 : isTen ? 10 : 5),
                  deg
                );
                const labelPt = degreesToSvgPoint(CX, CY, PROTRACTOR_R - 23, deg);
                return (
                  <g key={deg}>
                    <line
                      x1={outer.x}
                      y1={outer.y}
                      x2={inner.x}
                      y2={inner.y}
                      stroke={isMajor ? 'var(--text-primary)' : 'var(--text-muted)'}
                      strokeWidth={isMajor ? 1.5 : 1}
                    />
                    {isMajor ? (
                      <text
                        x={labelPt.x}
                        y={labelPt.y + 3}
                        textAnchor="middle"
                        className="fill-[var(--text-secondary)] font-mono-tabular text-[9px] font-bold"
                      >
                        {deg}
                      </text>
                    ) : null}
                  </g>
                );
              })}
              {/* Center crosshair */}
              <line x1={CX - 8} y1={CY} x2={CX + 8} y2={CY} stroke="var(--accent-primary)" strokeWidth={1.5} />
              <line x1={CX} y1={CY - 8} x2={CX} y2={CY + 8} stroke="var(--accent-primary)" strokeWidth={1.5} />
            </g>
          ) : null}

          {/* Angle Rays */}
          <path
            d={`M ${CX} ${CY} L ${arcStart.x} ${arcStart.y} A 34 34 0 ${largeArc} 0 ${arcEnd.x} ${arcEnd.y} Z`}
            fill="var(--accent-soft)"
          />
          <line
            x1={CX}
            y1={CY}
            x2={baseEnd.x}
            y2={baseEnd.y}
            stroke="var(--text-primary)"
            strokeWidth={3}
            strokeLinecap="round"
          />
          <line
            x1={CX}
            y1={CY}
            x2={activeEnd.x}
            y2={activeEnd.y}
            stroke="var(--accent-primary)"
            strokeWidth={3.5}
            strokeLinecap="round"
          />
          <circle cx={CX} cy={CY} r={5} fill="var(--text-primary)" />

          {mode === 'protractor-construct' ? (
            <circle
              cx={activeEnd.x}
              cy={activeEnd.y}
              r={9}
              fill="var(--accent-primary)"
              stroke="var(--bg-surface)"
              strokeWidth={2}
            />
          ) : null}
        </svg>
      </div>

      {mode === 'protractor-construct' && onChangeConstructedDeg ? (
        <div className="space-y-2">
          <input
            aria-label="Construct angle in degrees"
            type="range"
            min={5}
            max={175}
            value={constructedDeg}
            onChange={(e) => onChangeConstructedDeg(Number(e.target.value))}
            className="w-full accent-[var(--accent-primary)] min-h-[40px]"
          />
          <div className="grid grid-cols-4 gap-2">
            {[-5, -1, 1, 5].map((delta) => (
              <Button
                key={delta}
                variant="secondary"
                size="sm"
                onClick={() =>
                  onChangeConstructedDeg(Math.max(5, Math.min(175, constructedDeg + delta)))
                }
              >
                {delta > 0 ? `+${delta}°` : `${delta}°`}
              </Button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
};
