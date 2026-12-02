import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Circle,
  Crosshair,
  Layers,
  Plus,
  RotateCcw,
  Undo2,
} from 'lucide-react';
import {
  computeAngleBetweenVectorsDeg,
  computeMidpoint,
  getSideVertices,
  getTriangleVertexPoint,
  intersectLines,
  pointToSegmentDistance,
  projectPointOntoLine,
  vecDistance,
  vecSub,
} from '../../algorithms/specialLinesMath';
import {
  CenterConstructionTaskSpec,
  CircleDraft,
  ConstructionSegment,
  Point2D,
  SpecialLineKind,
  TriangleSideKey,
  TriangleVertexKey,
  TriangleVertices,
} from '../../types';
import { Button } from '../ui/Button';
import { SvgTriangleCentersDiagram } from './SvgTriangleCentersDiagram';

export interface CenterConstructionWorkspaceProps {
  task: CenterConstructionTaskSpec;
  vertices: TriangleVertices;
  segments: ConstructionSegment[];
  draftSegment: { p1: Point2D; p2: Point2D; tool: SpecialLineKind };
  placedPoint: Point2D | null;
  circle: CircleDraft | null;
  onChangeSegments: (next: ConstructionSegment[]) => void;
  onChangeDraft: (next: { p1: Point2D; p2: Point2D; tool: SpecialLineKind }) => void;
  onChangePlacedPoint: (next: Point2D | null) => void;
  onChangeCircle: (next: CircleDraft | null) => void;
  onResetAll: () => void;
}

const TOOL_LABELS: Record<SpecialLineKind, string> = {
  altitude: 'Altitude',
  median: 'Median',
  'angle-bisector': 'Angle Bisector',
  'perpendicular-bisector': 'Perpendicular Bisector',
  'custom-segment': 'Segment',
};

type ActiveAdjustTarget = 'p1' | 'p2' | 'center-point' | 'circle-center';

export const CenterConstructionWorkspace: React.FC<CenterConstructionWorkspaceProps> = ({
  task,
  vertices,
  segments,
  draftSegment,
  placedPoint,
  circle,
  onChangeSegments,
  onChangeDraft,
  onChangePlacedPoint,
  onChangeCircle,
  onResetAll,
}) => {
  const needsLines = (task.requiredLines?.length ?? 0) > 0;
  const needsPoint = Boolean(task.requireCenterPoint || task.allowPointTool);
  const needsCircle = Boolean(
    task.requireCircumcircle || task.requireIncircle || task.allowCircleTool
  );

  const defaultTarget: ActiveAdjustTarget = needsLines
    ? 'p1'
    : needsPoint
    ? 'center-point'
    : 'circle-center';

  const [adjustTarget, setAdjustTarget] = useState<ActiveAdjustTarget>(defaultTarget);
  const [referenceSide, setReferenceSide] = useState<TriangleSideKey>('BC');
  const [referenceVertex, setReferenceVertex] = useState<TriangleVertexKey>('A');
  const [showExtensions, setShowExtensions] = useState<boolean>(Boolean(task.allowSideExtensions));
  const [showMeasurements, setShowMeasurements] = useState<boolean>(true);
  const [showGrid, setShowGrid] = useState<boolean>(false);

  const refSide = getSideVertices(vertices, referenceSide);
  const refVtx = getTriangleVertexPoint(vertices, referenceVertex);

  const clampPoint = (pt: Point2D): Point2D => ({
    x: Math.max(-180, Math.min(540, Math.round(pt.x * 10) / 10)),
    y: Math.max(-160, Math.min(440, Math.round(pt.y * 10) / 10)),
  });

  const getTargetPoint = (): Point2D => {
    if (adjustTarget === 'p1') return draftSegment.p1;
    if (adjustTarget === 'p2') return draftSegment.p2;
    if (adjustTarget === 'center-point') {
      return placedPoint ?? { x: 170, y: 145 };
    }
    return circle?.center ?? { x: 170, y: 145 };
  };

  const setTargetPoint = (nextPt: Point2D) => {
    const clean = clampPoint(nextPt);
    if (adjustTarget === 'p1' || adjustTarget === 'p2') {
      onChangeDraft({ ...draftSegment, [adjustTarget]: clean });
    } else if (adjustTarget === 'center-point') {
      onChangePlacedPoint(clean);
    } else {
      onChangeCircle({
        center: clean,
        radiusPx: circle?.radiusPx ?? 65,
      });
    }
  };

  const nudgeTarget = (dx: number, dy: number) => {
    const pt = getTargetPoint();
    setTargetPoint({ x: pt.x + dx, y: pt.y + dy });
  };

  const snapToLineIntersection = () => {
    if (segments.length < 2) return;
    const s1 = segments[segments.length - 2];
    const s2 = segments[segments.length - 1];
    const hit = intersectLines(s1.p1, s1.p2, s2.p1, s2.p2);
    if (!hit) return;
    if (adjustTarget === 'circle-center') {
      onChangeCircle({ center: clampPoint(hit.point), radiusPx: circle?.radiusPx ?? 65 });
    } else {
      onChangePlacedPoint(clampPoint(hit.point));
      setAdjustTarget('center-point');
    }
  };

  const addDraftToSegments = () => {
    const nextSeg: ConstructionSegment = {
      id: `cseg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      p1: draftSegment.p1,
      p2: draftSegment.p2,
      tool: draftSegment.tool,
    };
    onChangeSegments([...segments, nextSeg]);
  };

  // Live metrics for current draft segment
  const segVec = vecSub(draftSegment.p2, draftSegment.p1);
  const sideVec = vecSub(refSide.p2, refSide.p1);
  const rawAngleToSide = computeAngleBetweenVectorsDeg(segVec, sideVec);
  const acuteAngleToSide =
    rawAngleToSide !== null ? Math.min(rawAngleToSide, 180 - rawAngleToSide) : null;
  const p2ProjOnSide = projectPointOntoLine(draftSegment.p2, refSide.p1, refSide.p2);
  const p2DistToP1 = p2ProjOnSide ? vecDistance(refSide.p1, p2ProjOnSide.foot) / 25 : 0;
  const p2DistToP2 = p2ProjOnSide ? vecDistance(p2ProjOnSide.foot, refSide.p2) / 25 : 0;

  const oppRef = getSideVertices(
    vertices,
    referenceVertex === 'A' ? 'BC' : referenceVertex === 'B' ? 'CA' : 'AB'
  );
  const farEnd =
    vecDistance(draftSegment.p1, refVtx) <= vecDistance(draftSegment.p2, refVtx)
      ? draftSegment.p2
      : draftSegment.p1;
  const rayVec = vecSub(farEnd, refVtx);
  const splitDeg1 = computeAngleBetweenVectorsDeg(rayVec, vecSub(oppRef.p1, refVtx));
  const splitDeg2 = computeAngleBetweenVectorsDeg(rayVec, vecSub(oppRef.p2, refVtx));

  const activePt = getTargetPoint();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-7 space-y-3">
        <div
          tabIndex={0}
          aria-label="Interactive triangle center construction canvas. Drag handles or use arrow keys to move the active point."
          onKeyDown={(e) => {
            const step = e.shiftKey ? 10 : 3;
            if (e.key === 'ArrowUp') {
              e.preventDefault();
              nudgeTarget(0, -step);
            } else if (e.key === 'ArrowDown') {
              e.preventDefault();
              nudgeTarget(0, step);
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault();
              nudgeTarget(-step, 0);
            } else if (e.key === 'ArrowRight') {
              e.preventDefault();
              nudgeTarget(step, 0);
            }
          }}
          className="focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] rounded-xl"
        >
          <SvgTriangleCentersDiagram
            spec={{
              vertices,
              showVertexLabels: true,
              showSideLengths: showMeasurements,
              showAngles: showMeasurements,
            }}
            studentSegments={segments}
            draftSegment={needsLines ? draftSegment : null}
            selectedEndpoint={adjustTarget === 'p1' ? 'p1' : 'p2'}
            onSelectEndpoint={(ep) => setAdjustTarget(ep)}
            onMoveEndpoint={
              needsLines
                ? (ep, next) => onChangeDraft({ ...draftSegment, [ep]: clampPoint(next) })
                : undefined
            }
            studentPoint={placedPoint}
            onMoveStudentPoint={
              needsPoint ? (next) => onChangePlacedPoint(clampPoint(next)) : undefined
            }
            studentCircle={circle}
            onMoveCircleCenter={
              needsCircle
                ? (next) =>
                    onChangeCircle({
                      center: clampPoint(next),
                      radiusPx: circle?.radiusPx ?? 65,
                    })
                : undefined
            }
            onResizeCircle={
              needsCircle && circle
                ? (r) => onChangeCircle({ ...circle, radiusPx: r })
                : undefined
            }
            showAllSideExtensions={showExtensions}
            showGrid={showGrid}
            snapToGrid={showGrid}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={showExtensions ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setShowExtensions((v) => !v)}
          >
            <span>{showExtensions ? 'Side Extensions: On' : 'Side Extensions: Off'}</span>
          </Button>
          <Button
            variant={showMeasurements ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setShowMeasurements((v) => !v)}
          >
            <span>{showMeasurements ? 'Measurements: On' : 'Measurements: Off'}</span>
          </Button>
          <Button
            variant={showGrid ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setShowGrid((v) => !v)}
          >
            <span>{showGrid ? 'Grid & Snap: On' : 'Grid & Snap: Off'}</span>
          </Button>
          {needsLines ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onChangeSegments(segments.slice(0, -1))}
              disabled={segments.length === 0}
            >
              <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Undo Line</span>
            </Button>
          ) : null}
          <Button variant="ghost" size="sm" onClick={onResetAll}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </Button>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-3">
        {/* Line Construction Tools */}
        {needsLines ? (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3">
            {task.allowedTools.length > 1 ? (
              <div className="space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                  Line Tool
                </p>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Select line tool">
                  {task.allowedTools.map((tool) => {
                    const active = draftSegment.tool === tool;
                    return (
                      <button
                        key={tool}
                        type="button"
                        onClick={() => onChangeDraft({ ...draftSegment, tool })}
                        className={`min-h-[36px] rounded-lg border px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                          active
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {TOOL_LABELS[tool]}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p className="text-xs font-semibold text-[var(--text-secondary)]">
                Line Tool:{' '}
                <span className="text-[var(--text-primary)]">{TOOL_LABELS[draftSegment.tool]}</span>
              </p>
            )}

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                <Layers className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>Placed Lines ({segments.length})</span>
              </span>
              <Button variant="primary" size="sm" onClick={addDraftToSegments}>
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Line</span>
              </Button>
            </div>

            {segments.length > 0 ? (
              <ul className="space-y-1 text-xs text-[var(--text-secondary)] font-mono-tabular">
                {segments.map((s, idx) => (
                  <li key={s.id}>
                    #{idx + 1} · {TOOL_LABELS[s.tool]} ({Math.round(s.p1.x)},{Math.round(s.p1.y)}) → (
                    {Math.round(s.p2.x)},{Math.round(s.p2.y)})
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-[var(--text-muted)]">
                Position P₁ and P₂, then click “Add Line” for each required construction line.
              </p>
            )}

            {showMeasurements ? (
              <div className="pt-2 border-t border-[var(--border-subtle)] space-y-1 font-mono-tabular text-xs text-[var(--text-secondary)]">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[var(--text-muted)]">Guide Metrics</span>
                  <div className="flex gap-1">
                    {(['AB', 'BC', 'CA'] as TriangleSideKey[]).map((sKey) => (
                      <button
                        key={sKey}
                        type="button"
                        onClick={() => setReferenceSide(sKey)}
                        className={`px-1.5 py-0.5 rounded border text-[10px] font-bold cursor-pointer ${
                          referenceSide === sKey
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)]'
                        }`}
                      >
                        {sKey}
                      </button>
                    ))}
                  </div>
                </div>
                <p>
                  Angle w/ {referenceSide}:{' '}
                  <strong className="text-[var(--text-primary)]">
                    {acuteAngleToSide !== null ? `${acuteAngleToSide.toFixed(1)}°` : '—'}
                  </strong>{' '}
                  · Split halves: {p2DistToP1.toFixed(2)} vs {p2DistToP2.toFixed(2)} u
                </p>
                <div className="flex items-center gap-1">
                  <span>∠{referenceVertex}:</span>
                  {(['A', 'B', 'C'] as TriangleVertexKey[]).map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setReferenceVertex(v)}
                      className={`px-1.5 py-0.5 rounded border text-[10px] font-bold cursor-pointer ${
                        referenceVertex === v
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)]'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                  <strong className="text-[var(--text-primary)]">
                    {splitDeg1 !== null && splitDeg2 !== null
                      ? `${splitDeg1.toFixed(1)}° | ${splitDeg2.toFixed(1)}°`
                      : '—'}
                  </strong>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Center Point & Circle Controls */}
        {needsPoint || needsCircle ? (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Center Marker &amp; Circle Tools
            </p>
            <div className="flex flex-wrap gap-2">
              {needsPoint ? (
                <Button
                  variant={placedPoint ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => {
                    if (!placedPoint) {
                      onChangePlacedPoint({ x: 170, y: 145 });
                    }
                    setAdjustTarget('center-point');
                  }}
                >
                  <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{placedPoint ? 'Center P Placed' : 'Place Center Marker P'}</span>
                </Button>
              ) : null}
              {needsCircle ? (
                <Button
                  variant={circle ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => {
                    if (!circle) {
                      onChangeCircle({
                        center: placedPoint ?? { x: 170, y: 145 },
                        radiusPx: 65,
                      });
                    }
                    setAdjustTarget('circle-center');
                  }}
                >
                  <Circle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{circle ? 'Circle Active' : 'Add Construction Circle'}</span>
                </Button>
              ) : null}
              {segments.length >= 2 && (needsPoint || needsCircle) ? (
                <Button variant="secondary" size="sm" onClick={snapToLineIntersection}>
                  <span>Snap to Line Crossing</span>
                </Button>
              ) : null}
            </div>

            {circle ? (
              <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[var(--text-secondary)]">
                    Circle Radius: <strong className="font-mono-tabular">{(circle.radiusPx / 25).toFixed(2)} u</strong>
                  </span>
                  <div className="flex gap-1.5">
                    {placedPoint ? (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => onChangeCircle({ ...circle, center: placedPoint })}
                      >
                        <span>Sync Center to P</span>
                      </Button>
                    ) : null}
                  </div>
                </div>
                <input
                  aria-label="Circle radius slider"
                  type="range"
                  min={10}
                  max={280}
                  value={Math.round(circle.radiusPx)}
                  onChange={(e) =>
                    onChangeCircle({ ...circle, radiusPx: Number(e.target.value) })
                  }
                  className="w-full accent-[var(--accent-primary)] min-h-[34px]"
                />
                <div className="flex flex-wrap gap-1.5">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      onChangeCircle({
                        ...circle,
                        radiusPx: vecDistance(circle.center, vertices.a),
                      })
                    }
                  >
                    <span>Radius to A</span>
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      onChangeCircle({
                        ...circle,
                        radiusPx: pointToSegmentDistance(circle.center, vertices.a, vertices.b),
                      })
                    }
                  >
                    <span>Radius ⊥ to AB</span>
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() =>
                      onChangeCircle({
                        ...circle,
                        radiusPx: pointToSegmentDistance(circle.center, vertices.b, vertices.c),
                      })
                    }
                  >
                    <span>Radius ⊥ to BC</span>
                  </Button>
                </div>
                <p className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
                  d(A)={(vecDistance(circle.center, vertices.a) / 25).toFixed(2)} · d(B)=
                  {(vecDistance(circle.center, vertices.b) / 25).toFixed(2)} · d(C)=
                  {(vecDistance(circle.center, vertices.c) / 25).toFixed(2)}
                </p>
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Accessible Fine Positioning & Snaps */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">Active Handle</span>
            <div className="flex flex-wrap gap-1">
              {needsLines ? (
                <>
                  <button
                    type="button"
                    onClick={() => setAdjustTarget('p1')}
                    className={`min-h-[32px] px-2.5 rounded-lg border text-xs font-bold cursor-pointer ${
                      adjustTarget === 'p1'
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                    }`}
                  >
                    P₁
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdjustTarget('p2')}
                    className={`min-h-[32px] px-2.5 rounded-lg border text-xs font-bold cursor-pointer ${
                      adjustTarget === 'p2'
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                    }`}
                  >
                    P₂
                  </button>
                </>
              ) : null}
              {needsPoint ? (
                <button
                  type="button"
                  onClick={() => {
                    if (!placedPoint) onChangePlacedPoint({ x: 170, y: 145 });
                    setAdjustTarget('center-point');
                  }}
                  className={`min-h-[32px] px-2.5 rounded-lg border text-xs font-bold cursor-pointer ${
                    adjustTarget === 'center-point'
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                  }`}
                >
                  Point P
                </button>
              ) : null}
              {needsCircle ? (
                <button
                  type="button"
                  onClick={() => {
                    if (!circle) onChangeCircle({ center: { x: 170, y: 145 }, radiusPx: 65 });
                    setAdjustTarget('circle-center');
                  }}
                  className={`min-h-[32px] px-2.5 rounded-lg border text-xs font-bold cursor-pointer ${
                    adjustTarget === 'circle-center'
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                  }`}
                >
                  Circle Center
                </button>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['A', 'B', 'C'] as TriangleVertexKey[]).map((vKey) => (
              <Button
                key={`csnap-${vKey}`}
                variant="secondary"
                size="sm"
                onClick={() => setTargetPoint(getTriangleVertexPoint(vertices, vKey))}
              >
                <span>Snap {vKey}</span>
              </Button>
            ))}
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setTargetPoint(computeMidpoint(refSide.p1, refSide.p2))}
            >
              <span>Mid {referenceSide}</span>
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                const proj = projectPointOntoLine(activePt, refSide.p1, refSide.p2);
                if (proj) setTargetPoint(proj.foot);
              }}
            >
              <span>Line {referenceSide}</span>
            </Button>
          </div>

          <div className="grid grid-cols-4 gap-2">
            <Button variant="secondary" size="sm" aria-label="Nudge left" onClick={() => nudgeTarget(-4, 0)}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button variant="secondary" size="sm" aria-label="Nudge up" onClick={() => nudgeTarget(0, -4)}>
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button variant="secondary" size="sm" aria-label="Nudge down" onClick={() => nudgeTarget(0, 4)}>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button variant="secondary" size="sm" aria-label="Nudge right" onClick={() => nudgeTarget(4, 0)}>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
          <p className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
            Active coordinates: ({Math.round(activePt.x)}, {Math.round(activePt.y)})
          </p>
        </div>
      </div>
    </div>
  );
};
