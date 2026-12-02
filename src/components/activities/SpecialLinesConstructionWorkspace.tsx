import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Layers,
  Plus,
  RotateCcw,
  Undo2,
} from 'lucide-react';
import {
  computeAngleBetweenVectorsDeg,
  getSideVertices,
  getTriangleVertexPoint,
  projectPointOntoLine,
  vecDistance,
  vecSub,
} from '../../algorithms/specialLinesMath';
import {
  ConstructionSegment,
  ConstructionTaskSpec,
  Point2D,
  SpecialLineKind,
  TriangleSideKey,
  TriangleVertexKey,
  TriangleVertices,
} from '../../types';
import { Button } from '../ui/Button';
import { SvgSpecialLinesDiagram } from './SvgSpecialLinesDiagram';

export interface SpecialLinesConstructionWorkspaceProps {
  task: ConstructionTaskSpec;
  vertices: TriangleVertices;
  segments: ConstructionSegment[];
  draftSegment: { p1: Point2D; p2: Point2D; tool: SpecialLineKind };
  onChangeSegments: (next: ConstructionSegment[]) => void;
  onChangeDraft: (next: { p1: Point2D; p2: Point2D; tool: SpecialLineKind }) => void;
  onChangeVertices?: (next: TriangleVertices) => void;
  allowVertexDrag?: boolean;
}

const TOOL_LABELS: Record<SpecialLineKind, string> = {
  altitude: 'Altitude',
  median: 'Median',
  'angle-bisector': 'Angle Bisector',
  'perpendicular-bisector': 'Perpendicular Bisector',
  'custom-segment': 'Segment',
};

export const SpecialLinesConstructionWorkspace: React.FC<
  SpecialLinesConstructionWorkspaceProps
> = ({
  task,
  vertices,
  segments,
  draftSegment,
  onChangeSegments,
  onChangeDraft,
  onChangeVertices,
  allowVertexDrag = false,
}) => {
  const [selectedEndpoint, setSelectedEndpoint] = useState<'p1' | 'p2'>('p1');
  const [referenceSide, setReferenceSide] = useState<TriangleSideKey>(
    task.requirements[0]?.side ??
      (task.requirements[0]?.vertex === 'A'
        ? 'BC'
        : task.requirements[0]?.vertex === 'B'
        ? 'CA'
        : task.requirements[0]?.vertex === 'C'
        ? 'AB'
        : 'BC')
  );
  const [referenceVertex, setReferenceVertex] = useState<TriangleVertexKey>(
    task.requirements[0]?.vertex ?? 'A'
  );
  const [showExtensions, setShowExtensions] = useState<boolean>(Boolean(task.allowSideExtensions));
  const [showMeasurements, setShowMeasurements] = useState<boolean>(true);
  const [showGrid, setShowGrid] = useState<boolean>(false);
  const [snapToGrid, setSnapToGrid] = useState<boolean>(false);

  const activePt = draftSegment[selectedEndpoint];
  const refSide = getSideVertices(vertices, referenceSide);
  const refVtx = getTriangleVertexPoint(vertices, referenceVertex);

  const updateEndpoint = (ep: 'p1' | 'p2', nextPt: Point2D) => {
    const clamped: Point2D = {
      x: Math.max(-14, Math.min(374, Math.round(nextPt.x * 10) / 10)),
      y: Math.max(-10, Math.min(270, Math.round(nextPt.y * 10) / 10)),
    };
    const updated = { ...draftSegment, [ep]: clamped };
    onChangeDraft(updated);
  };

  const nudgeEndpoint = (dx: number, dy: number) => {
    updateEndpoint(selectedEndpoint, { x: activePt.x + dx, y: activePt.y + dy });
  };

  const snapEndpointToVertex = (vKey: TriangleVertexKey) => {
    const pt = getTriangleVertexPoint(vertices, vKey);
    updateEndpoint(selectedEndpoint, { x: pt.x, y: pt.y });
  };

  const snapEndpointToSideLine = () => {
    const proj = projectPointOntoLine(activePt, refSide.p1, refSide.p2);
    if (!proj) return;
    updateEndpoint(selectedEndpoint, proj.foot);
  };

  const addDraftToSegments = () => {
    const nextSeg: ConstructionSegment = {
      id: `seg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      p1: draftSegment.p1,
      p2: draftSegment.p2,
      tool: draftSegment.tool,
    };
    onChangeSegments([...segments, nextSeg]);
  };

  const undoLastSegment = () => {
    if (segments.length === 0) return;
    onChangeSegments(segments.slice(0, -1));
  };

  const resetAll = () => {
    onChangeSegments([]);
    onChangeDraft({
      p1: { x: 110, y: 95 },
      p2: { x: 240, y: 175 },
      tool: task.allowedTools[0] ?? 'altitude',
    });
    if (onChangeVertices) {
      onChangeVertices(task.initialVertices);
    }
  };

  // Live geometric measurements for current draft line
  const segVec = vecSub(draftSegment.p2, draftSegment.p1);
  const sideVec = vecSub(refSide.p2, refSide.p1);
  const rawAngleToSide = computeAngleBetweenVectorsDeg(segVec, sideVec);
  const acuteAngleToSide =
    rawAngleToSide !== null ? Math.min(rawAngleToSide, 180 - rawAngleToSide) : null;

  const p2ProjOnSide = projectPointOntoLine(draftSegment.p2, refSide.p1, refSide.p2);
  const p2DistToP1 = p2ProjOnSide ? vecDistance(refSide.p1, p2ProjOnSide.foot) / 25 : 0;
  const p2DistToP2 = p2ProjOnSide ? vecDistance(p2ProjOnSide.foot, refSide.p2) / 25 : 0;

  // Angle split readout around selected reference vertex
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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-7 space-y-3">
        <div
          tabIndex={0}
          aria-label="Interactive special triangle lines construction canvas. Drag P1 or P2 handles, or use arrow keys to nudge the selected endpoint."
          onKeyDown={(e) => {
            const step = e.shiftKey ? 10 : 3;
            if (e.key === 'ArrowUp') {
              e.preventDefault();
              nudgeEndpoint(0, -step);
            } else if (e.key === 'ArrowDown') {
              e.preventDefault();
              nudgeEndpoint(0, step);
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault();
              nudgeEndpoint(-step, 0);
            } else if (e.key === 'ArrowRight') {
              e.preventDefault();
              nudgeEndpoint(step, 0);
            }
          }}
          className="focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] rounded-xl"
        >
          <SvgSpecialLinesDiagram
            spec={{
              vertices,
              showVertexLabels: true,
              showSideLengths: showMeasurements,
              showAngles: showMeasurements,
            }}
            interactiveVertices={allowVertexDrag}
            onMoveVertex={
              allowVertexDrag && onChangeVertices
                ? (k, next) => onChangeVertices({ ...vertices, [k]: next })
                : undefined
            }
            studentSegments={segments}
            draftSegment={draftSegment}
            selectedEndpoint={selectedEndpoint}
            onSelectEndpoint={setSelectedEndpoint}
            onMoveEndpoint={updateEndpoint}
            showAllSideExtensions={showExtensions}
            showGrid={showGrid}
            snapToGrid={snapToGrid}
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
            onClick={() => {
              const next = !showGrid;
              setShowGrid(next);
              setSnapToGrid(next);
            }}
          >
            <span>{showGrid ? 'Grid & Snap: On' : 'Grid & Snap: Off'}</span>
          </Button>
          {task.mode === 'multi' ? (
            <Button variant="secondary" size="sm" onClick={undoLastSegment} disabled={segments.length === 0}>
              <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Undo Line</span>
            </Button>
          ) : null}
          <Button variant="ghost" size="sm" onClick={resetAll}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </Button>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-3">
        {/* Tool & Required Lines Card */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3">
          {task.allowedTools.length > 1 ? (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                Active Construction Tool
              </p>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Select construction tool">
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
              Tool: <span className="text-[var(--text-primary)]">{TOOL_LABELS[draftSegment.tool]}</span>
            </p>
          )}

          {task.mode === 'multi' ? (
            <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                  <Layers className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                  <span>Placed Lines ({segments.length})</span>
                </span>
                <Button variant="primary" size="sm" onClick={addDraftToSegments}>
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Line to Construction</span>
                </Button>
              </div>
              {segments.length > 0 ? (
                <ul className="space-y-1 text-xs text-[var(--text-secondary)]">
                  {segments.map((s, idx) => (
                    <li key={s.id} className="font-mono-tabular">
                      #{idx + 1} · {TOOL_LABELS[s.tool]} ({Math.round(s.p1.x)},{Math.round(s.p1.y)}) → (
                      {Math.round(s.p2.x)},{Math.round(s.p2.y)})
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[var(--text-muted)]">
                  Position P₁ and P₂, then click “Add Line to Construction” for each required line.
                </p>
              )}
            </div>
          ) : null}

          {showMeasurements ? (
            <div className="pt-2 border-t border-[var(--border-subtle)] space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-muted)]">
                  Live Guide Metrics
                </span>
                <div className="flex gap-1">
                  {(['AB', 'BC', 'CA'] as TriangleSideKey[]).map((sKey) => (
                    <button
                      key={sKey}
                      type="button"
                      onClick={() => setReferenceSide(sKey)}
                      className={`px-2 py-0.5 rounded border text-[11px] font-bold cursor-pointer ${
                        referenceSide === sKey
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {sKey}
                    </button>
                  ))}
                </div>
              </div>
              <div className="font-mono-tabular text-xs text-[var(--text-secondary)] space-y-0.5">
                <p>
                  Angle with line {referenceSide}:{' '}
                  <strong className="text-[var(--text-primary)]">
                    {acuteAngleToSide !== null ? `${acuteAngleToSide.toFixed(1)}°` : '—'}
                  </strong>
                </p>
                <p>
                  P₂ projection on {referenceSide}: {p2DistToP1.toFixed(2)} u vs{' '}
                  {p2DistToP2.toFixed(2)} u
                </p>
                <div className="flex items-center gap-1.5 pt-0.5">
                  <span>Split ∠{referenceVertex}:</span>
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
            </div>
          ) : null}
        </div>

        {/* Accessible Endpoint Placement Controls */}
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              Adjust Endpoint
            </span>
            <div className="flex gap-1.5" role="group" aria-label="Choose construction endpoint">
              {(['p1', 'p2'] as const).map((ep) => (
                <button
                  key={ep}
                  type="button"
                  onClick={() => setSelectedEndpoint(ep)}
                  className={`min-h-[36px] px-3 rounded-lg border text-xs font-bold cursor-pointer ${
                    selectedEndpoint === ep
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                  }`}
                >
                  {ep === 'p1' ? 'P₁ Start' : 'P₂ End'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['A', 'B', 'C'] as TriangleVertexKey[]).map((vKey) => (
              <Button
                key={`snap-${vKey}`}
                variant="secondary"
                size="sm"
                onClick={() => snapEndpointToVertex(vKey)}
              >
                <span>Snap to {vKey}</span>
              </Button>
            ))}
            <Button variant="secondary" size="sm" onClick={snapEndpointToSideLine}>
              <span>Snap to Line {referenceSide}</span>
            </Button>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="sl-ep-x" className="block text-xs text-[var(--text-secondary)]">
              {selectedEndpoint === 'p1' ? 'P₁' : 'P₂'} Horizontal (X):{' '}
              <span className="font-mono-tabular font-semibold">{Math.round(activePt.x)}</span>
            </label>
            <input
              id="sl-ep-x"
              type="range"
              min={-14}
              max={374}
              value={Math.round(activePt.x)}
              onChange={(e) =>
                updateEndpoint(selectedEndpoint, { x: Number(e.target.value), y: activePt.y })
              }
              className="w-full accent-[var(--accent-primary)] min-h-[36px]"
            />

            <label htmlFor="sl-ep-y" className="block text-xs text-[var(--text-secondary)]">
              {selectedEndpoint === 'p1' ? 'P₁' : 'P₂'} Vertical (Y):{' '}
              <span className="font-mono-tabular font-semibold">{Math.round(activePt.y)}</span>
            </label>
            <input
              id="sl-ep-y"
              type="range"
              min={-10}
              max={270}
              value={Math.round(activePt.y)}
              onChange={(e) =>
                updateEndpoint(selectedEndpoint, { x: activePt.x, y: Number(e.target.value) })
              }
              className="w-full accent-[var(--accent-primary)] min-h-[36px]"
            />
          </div>

          <div className="grid grid-cols-4 gap-2">
            <Button
              variant="secondary"
              size="sm"
              aria-label="Nudge endpoint left"
              onClick={() => nudgeEndpoint(-4, 0)}
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              variant="secondary"
              size="sm"
              aria-label="Nudge endpoint up"
              onClick={() => nudgeEndpoint(0, -4)}
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              variant="secondary"
              size="sm"
              aria-label="Nudge endpoint down"
              onClick={() => nudgeEndpoint(0, 4)}
            >
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              variant="secondary"
              size="sm"
              aria-label="Nudge endpoint right"
              onClick={() => nudgeEndpoint(4, 0)}
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
