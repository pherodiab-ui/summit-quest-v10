import React, { useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw } from 'lucide-react';
import {
  applyConstrainedVertexMove,
  computeTriangleMeasurements,
  getMissionLabel,
  TRIANGLE_CANVAS_BOUNDS,
} from '../../algorithms/triangleMath';
import { Point2D, TriangleConstructionMissionId, TriangleVertices } from '../../types';
import { Button } from '../ui/Button';
import { SvgTriangleDiagram } from './SvgTriangleDiagram';

export interface TriangleConstructionWorkbenchProps {
  vertices: TriangleVertices;
  initialVertices: TriangleVertices;
  targetMission: TriangleConstructionMissionId;
  onChangeVertices: (next: TriangleVertices) => void;
}

export const TriangleConstructionWorkbench: React.FC<TriangleConstructionWorkbenchProps> = ({
  vertices,
  initialVertices,
  targetMission,
  onChangeVertices,
}) => {
  const [selectedVertex, setSelectedVertex] = useState<'a' | 'b' | 'c'>('a');
  const [snapToGrid, setSnapToGrid] = useState<boolean>(false);
  const [showAngles, setShowAngles] = useState<boolean>(true);
  const [showLengths, setShowLengths] = useState<boolean>(true);
  const [boundaryNote, setBoundaryNote] = useState<string | null>(null);

  const measurements = computeTriangleMeasurements(vertices);
  const activePt = vertices[selectedVertex];

  const handleMove = (key: 'a' | 'b' | 'c', nextPt: Point2D) => {
    const moved = applyConstrainedVertexMove(vertices, key, nextPt, 'free');
    if (!moved) {
      setBoundaryNote('Keep vertices separated so the triangle stays non-flat.');
      return;
    }
    setBoundaryNote(null);
    onChangeVertices(moved);
  };

  const nudge = (dx: number, dy: number) => {
    handleMove(selectedVertex, { x: activePt.x + dx, y: activePt.y + dy });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-7 space-y-3">
        <div
          tabIndex={0}
          aria-label="Triangle construction canvas. Drag vertices or use arrow keys to nudge the selected vertex."
          onKeyDown={(e) => {
            const step = e.shiftKey ? 12 : 4;
            if (e.key === 'ArrowUp') {
              e.preventDefault();
              nudge(0, -step);
            } else if (e.key === 'ArrowDown') {
              e.preventDefault();
              nudge(0, step);
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault();
              nudge(-step, 0);
            } else if (e.key === 'ArrowRight') {
              e.preventDefault();
              nudge(step, 0);
            }
          }}
          className="focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] rounded-xl"
        >
          <SvgTriangleDiagram
            vertices={vertices}
            interactive
            selectedVertex={selectedVertex}
            snapToGrid={snapToGrid}
            onSelectVertex={setSelectedVertex}
            onMoveVertex={handleMove}
            options={{
              showVertices: true,
              showSideLengths: showLengths,
              showAngles,
              showSideTicks: true,
              showRightAngleBox: true,
            }}
          />
        </div>

        {boundaryNote ? (
          <p role="status" className="text-xs font-medium text-amber-700 dark:text-amber-300">
            {boundaryNote}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={snapToGrid ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setSnapToGrid((v) => !v)}
          >
            <span>{snapToGrid ? 'Grid Snap: On (10px)' : 'Grid Snap: Off'}</span>
          </Button>
          <Button
            variant={showLengths ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setShowLengths((v) => !v)}
          >
            <span>{showLengths ? 'Side Lengths: On' : 'Side Lengths: Off'}</span>
          </Button>
          <Button
            variant={showAngles ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setShowAngles((v) => !v)}
          >
            <span>{showAngles ? 'Angles: On' : 'Angles: Off'}</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setBoundaryNote(null);
              onChangeVertices(initialVertices);
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Shape</span>
          </Button>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-2.5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Construction Goal
            </p>
            <p className="text-sm font-bold text-[var(--text-primary)]">
              {getMissionLabel(targetMission)}
            </p>
          </div>

          <div className="pt-2 border-t border-[var(--border-subtle)]">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Live Shape Readout
            </p>
            <p className="text-base font-bold text-[var(--accent-primary)]">
              {measurements.combinedLabel}
            </p>
            <div className="grid grid-cols-2 gap-2 pt-1 font-mono-tabular text-xs text-[var(--text-secondary)]">
              <div>
                <p>AB = {measurements.formattedSides.ab} u</p>
                <p>BC = {measurements.formattedSides.bc} u</p>
                <p>CA = {measurements.formattedSides.ca} u</p>
              </div>
              <div>
                <p>∠A = {measurements.angles.a}°</p>
                <p>∠B = {measurements.angles.b}°</p>
                <p>∠C = {measurements.angles.c}°</p>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">
              Fine-Tune Vertex
            </span>
            <div className="flex gap-1.5" role="group" aria-label="Choose vertex to adjust">
              {(['a', 'b', 'c'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setSelectedVertex(k)}
                  className={`min-h-[36px] min-w-[36px] rounded-lg border text-xs font-bold cursor-pointer ${
                    selectedVertex === k
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                  }`}
                >
                  {k.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="construct-x-slider" className="block text-xs text-[var(--text-secondary)]">
              Vertex {selectedVertex.toUpperCase()} Horizontal (X):{' '}
              <span className="font-mono-tabular font-semibold">{Math.round(activePt.x)} px</span>
            </label>
            <input
              id="construct-x-slider"
              type="range"
              min={TRIANGLE_CANVAS_BOUNDS.padding}
              max={TRIANGLE_CANVAS_BOUNDS.width - TRIANGLE_CANVAS_BOUNDS.padding}
              value={Math.round(activePt.x)}
              onChange={(e) =>
                handleMove(selectedVertex, { x: Number(e.target.value), y: activePt.y })
              }
              className="w-full accent-[var(--accent-primary)] min-h-[36px]"
            />

            <label htmlFor="construct-y-slider" className="block text-xs text-[var(--text-secondary)]">
              Vertex {selectedVertex.toUpperCase()} Vertical (Y):{' '}
              <span className="font-mono-tabular font-semibold">{Math.round(activePt.y)} px</span>
            </label>
            <input
              id="construct-y-slider"
              type="range"
              min={TRIANGLE_CANVAS_BOUNDS.padding}
              max={TRIANGLE_CANVAS_BOUNDS.height - TRIANGLE_CANVAS_BOUNDS.padding}
              value={Math.round(activePt.y)}
              onChange={(e) =>
                handleMove(selectedVertex, { x: activePt.x, y: Number(e.target.value) })
              }
              className="w-full accent-[var(--accent-primary)] min-h-[36px]"
            />
          </div>

          <div className="grid grid-cols-4 gap-2">
            <Button variant="secondary" size="sm" aria-label="Move vertex left" onClick={() => nudge(-5, 0)}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button variant="secondary" size="sm" aria-label="Move vertex up" onClick={() => nudge(0, -5)}>
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button variant="secondary" size="sm" aria-label="Move vertex down" onClick={() => nudge(0, 5)}>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button variant="secondary" size="sm" aria-label="Move vertex right" onClick={() => nudge(5, 0)}>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
