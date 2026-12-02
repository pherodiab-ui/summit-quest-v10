import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Compass,
  Move,
  RotateCcw,
  Sliders,
} from 'lucide-react';
import { CompletionExecutionOptions } from '../../algorithms/rewardEngine';
import {
  applyConstrainedVertexMove,
  clampPointToCanvas,
  computeTriangleMeasurements,
  rotateTriangleAroundCentroid,
  scaleTriangleAroundCentroid,
  TRIANGLE_CANVAS_BOUNDS,
} from '../../algorithms/triangleMath';
import {
  buildEquilateralVertices,
  buildRightTriangleVertices,
  EXPLORE_DEFAULT_TRIANGLE,
  TRIANGLE_EXPLORE_MISSIONS,
} from '../../constants/triangleClassificationContent';
import {
  ActivityCompletionEvent,
  ActivityCompletionOutcome,
  ActivitySessionRecord,
  Point2D,
  TriangleVertices,
  WorldId,
} from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ExpandableSection } from '../ui/ExpandableSection';
import { ReadAloudButton } from '../ui/ReadAloudButton';
import { DifficultySelectorBar } from './DifficultySelectorBar';
import { SvgTriangleDiagram } from './SvgTriangleDiagram';

export interface ExploreTriangleLabProps {
  profileId: string;
  worldId: WorldId;
  levelId: string;
  existingSession?: ActivitySessionRecord;
  ttsEnabled: boolean;
  ttsRate: number;
  reducedMotion?: boolean;
  isFullAdventure?: boolean;
  onSaveSession: (session: ActivitySessionRecord) => Promise<void>;
  onCompleteActivity: (
    event: ActivityCompletionEvent,
    options?: CompletionExecutionOptions
  ) => Promise<ActivityCompletionOutcome>;
  onGoToPractice: () => void;
}

const EXPLORE_ACTIVITY_ID = 'mm-02-explore-missions';

type LabMode = 'free' | 'preserve-isosceles' | 'preserve-right' | 'rotate' | 'scale';

function makeExploreEventId(profileId: string): string {
  return `evt-${profileId}-${EXPLORE_ACTIVITY_ID}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function isValidStoredVertices(raw: unknown): raw is TriangleVertices {
  if (!raw || typeof raw !== 'object') return false;
  const v = raw as Record<string, unknown>;
  const okPoint = (p: unknown): p is Point2D =>
    Boolean(p && typeof p === 'object' && typeof (p as Point2D).x === 'number' && typeof (p as Point2D).y === 'number');
  return okPoint(v.a) && okPoint(v.b) && okPoint(v.c);
}

export const ExploreTriangleLab: React.FC<ExploreTriangleLabProps> = ({
  profileId,
  worldId,
  levelId,
  existingSession,
  ttsEnabled,
  ttsRate,
  reducedMotion = false,
  isFullAdventure = false,
  onSaveSession,
  onCompleteActivity,
  onGoToPractice,
}) => {
  const initialCustom = existingSession?.customState;
  const restoredVertices = isValidStoredVertices(initialCustom?.vertices)
    ? initialCustom.vertices
    : EXPLORE_DEFAULT_TRIANGLE;

  const [vertices, setVertices] = useState<TriangleVertices>(restoredVertices);
  const [transformBase, setTransformBase] = useState<TriangleVertices>(restoredVertices);
  const [labMode, setLabMode] = useState<LabMode>(
    (initialCustom?.labMode as LabMode) ?? 'free'
  );
  const [selectedVertex, setSelectedVertex] = useState<'a' | 'b' | 'c'>('a');
  const [rotationDeg, setRotationDeg] = useState<number>(0);
  const [scaleFactor, setScaleFactor] = useState<number>(1);
  const [showSideLengths, setShowSideLengths] = useState<boolean>(true);
  const [showAngles, setShowAngles] = useState<boolean>(true);
  const [showMarkings, setShowMarkings] = useState<boolean>(true);
  const [snapToGrid, setSnapToGrid] = useState<boolean>(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const [completedMissions, setCompletedMissions] = useState<string[]>(
    existingSession?.completedMissionIds ?? []
  );
  const completedMissionsRef = useRef<string[]>(completedMissions);
  completedMissionsRef.current = completedMissions;

  const [sessionStatus, setSessionStatus] = useState<ActivitySessionRecord['status']>(
    existingSession?.status ?? 'in_progress'
  );
  const [completionEventId] = useState<string>(
    existingSession?.completionEventId ?? makeExploreEventId(profileId)
  );
  const [startedAt] = useState<string>(existingSession?.startedAt ?? new Date().toISOString());
  const [pauseMessage, setPauseMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const measurements = computeTriangleMeasurements(vertices);

  const persistSession = async (
    missions: string[],
    nextVertices: TriangleVertices = vertices,
    nextMode: LabMode = labMode,
    statusOverride?: ActivitySessionRecord['status']
  ) => {
    const record: ActivitySessionRecord = {
      compositeId: `${profileId}::${EXPLORE_ACTIVITY_ID}`,
      profileId,
      activityId: EXPLORE_ACTIVITY_ID,
      worldId,
      levelId,
      stageType: 'explore',
      currentStepIndex: missions.length,
      difficulty: 'beginner',
      questionIds: TRIANGLE_EXPLORE_MISSIONS.map((m) => m.id),
      selectedAnswers: {},
      resultsByStep: Object.fromEntries(missions.map((id) => [id, true])),
      hintTiersUsed: {},
      attemptsByStep: {},
      completedMissionIds: missions,
      customState: {
        vertices: nextVertices,
        labMode: nextMode,
      },
      completionEventId,
      activityType: 'geometric-construction',
      status: statusOverride ?? sessionStatus,
      startedAt,
      updatedAt: new Date().toISOString(),
    };
    await onSaveSession(record);
  };

  const unlockMissions = (
    missionIds: string[],
    nextVertices: TriangleVertices = vertices,
    nextMode: LabMode = labMode
  ) => {
    const missing = missionIds.filter((id) => !completedMissionsRef.current.includes(id));
    if (missing.length === 0) return;
    const next = [...completedMissionsRef.current, ...missing];
    completedMissionsRef.current = next;
    setCompletedMissions(next);
    void persistSession(next, nextVertices, nextMode);
  };

  // Detect mission completions deterministically from real measurements & mode
  useEffect(() => {
    if (!measurements.isValid) return;
    const matched: string[] = [];
    if (measurements.isEquilateral) matched.push('exp-tri-equilateral');
    if (measurements.combinedClass === 'right-isosceles') matched.push('exp-tri-right-iso');
    if (measurements.combinedClass === 'obtuse-scalene') matched.push('exp-tri-obtuse-scalene');
    if (labMode === 'rotate' && Math.abs(rotationDeg) >= 90) {
      matched.push('exp-tri-rotate-invariant');
    }
    if (labMode === 'scale' && Math.abs(scaleFactor - 1) >= 0.15) {
      matched.push('exp-tri-scale-invariant');
    }
    if (matched.length > 0) {
      unlockMissions(matched);
    }
  }, [measurements.isValid, measurements.combinedClass, measurements.isEquilateral, labMode, rotationDeg, scaleFactor]);

  const handleModeSwitch = (nextMode: LabMode) => {
    setLabMode(nextMode);
    setStatusNotice(null);
    if (nextMode === 'preserve-isosceles') {
      const iso = EXPLORE_DEFAULT_TRIANGLE;
      setVertices(iso);
      setTransformBase(iso);
      setRotationDeg(0);
      setScaleFactor(1);
    } else if (nextMode === 'preserve-right') {
      const right = buildRightTriangleVertices(180, 140, 120, 140, 0);
      setVertices(right);
      setTransformBase(right);
      setRotationDeg(0);
      setScaleFactor(1);
    } else if (nextMode === 'rotate' || nextMode === 'scale') {
      setTransformBase(vertices);
      setRotationDeg(0);
      setScaleFactor(1);
    }
  };

  const handleMoveVertex = (vertexKey: 'a' | 'b' | 'c', nextPoint: Point2D) => {
    const activeConstraint: 'free' | 'preserve-isosceles' | 'preserve-right' =
      labMode === 'preserve-isosceles' || labMode === 'preserve-right' ? labMode : 'free';

    const updated = applyConstrainedVertexMove(vertices, vertexKey, nextPoint, activeConstraint);
    if (!updated) {
      setStatusNotice('Vertices cannot be collinear or collapsed onto each other.');
      return;
    }
    setStatusNotice(null);
    setVertices(updated);
    if (labMode === 'preserve-isosceles' && vertexKey === 'a') {
      unlockMissions(['exp-tri-constrained-iso'], updated, labMode);
    }
    if (labMode === 'rotate' || labMode === 'scale') {
      setTransformBase(updated);
      setRotationDeg(0);
      setScaleFactor(1);
    }
  };

  const nudgeSelectedVertex = (dx: number, dy: number) => {
    const currentPt = vertices[selectedVertex];
    handleMoveVertex(selectedVertex, { x: currentPt.x + dx, y: currentPt.y + dy });
  };

  const handleRotationChange = (deg: number) => {
    setRotationDeg(deg);
    const rotated = rotateTriangleAroundCentroid(transformBase, deg);
    const clamped: TriangleVertices = {
      a: clampPointToCanvas(rotated.a),
      b: clampPointToCanvas(rotated.b),
      c: clampPointToCanvas(rotated.c),
    };
    const m = computeTriangleMeasurements(clamped);
    if (m.isValid) {
      setVertices(clamped);
      setStatusNotice(null);
    }
  };

  const handleScaleChange = (factor: number) => {
    setScaleFactor(factor);
    const scaled = scaleTriangleAroundCentroid(transformBase, factor);
    const allInside = [scaled.a, scaled.b, scaled.c].every(
      (p) =>
        p.x >= TRIANGLE_CANVAS_BOUNDS.padding &&
        p.x <= TRIANGLE_CANVAS_BOUNDS.width - TRIANGLE_CANVAS_BOUNDS.padding &&
        p.y >= TRIANGLE_CANVAS_BOUNDS.padding &&
        p.y <= TRIANGLE_CANVAS_BOUNDS.height - TRIANGLE_CANVAS_BOUNDS.padding
    );
    if (!allInside) {
      setStatusNotice('Scale limit reached near canvas boundary.');
      return;
    }
    const m = computeTriangleMeasurements(scaled);
    if (m.isValid) {
      setVertices(scaled);
      setStatusNotice(null);
    }
  };

  const applyPreset = (preset: 'equilateral' | 'right-iso' | 'obtuse-scalene' | 'reset') => {
    setLabMode('free');
    setRotationDeg(0);
    setScaleFactor(1);
    setStatusNotice(null);
    let next = EXPLORE_DEFAULT_TRIANGLE;
    if (preset === 'equilateral') {
      next = buildEquilateralVertices(180, 140, 150, 14);
    } else if (preset === 'right-iso') {
      next = buildRightTriangleVertices(180, 140, 125, 125, -24);
    } else if (preset === 'obtuse-scalene') {
      next = {
        a: { x: 162, y: 122 },
        b: { x: 64, y: 204 },
        c: { x: 294, y: 184 },
      };
    }
    setVertices(next);
    setTransformBase(next);
  };

  const handlePauseAndSave = async () => {
    const nextStatus = sessionStatus === 'completed' ? 'completed' : 'paused';
    setSessionStatus(nextStatus);
    await persistSession(completedMissions, vertices, labMode, nextStatus);
    setPauseMessage('Triangle Laboratory state saved locally.');
  };

  const allMissionsDone = completedMissions.length >= TRIANGLE_EXPLORE_MISSIONS.length;

  const handleCompleteExplore = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      await onCompleteActivity({
        completionEventId,
        profileId,
        worldId,
        levelId,
        activityId: EXPLORE_ACTIVITY_ID,
        conceptId: 'triangle-constructions',
        activityType: 'geometric-construction',
        difficulty: 2,
        correctAnswers: completedMissions.length,
        incorrectAnswers: 0,
        attempts: 1,
        status: 'completed',
        completedAt: new Date().toISOString(),
      });
      setSessionStatus('completed');
      await persistSession(completedMissions, vertices, labMode, 'completed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const activePoint = vertices[selectedVertex];

  return (
    <div className="space-y-6">
      <DifficultySelectorBar
        difficulty="beginner"
        stepLabel={`Triangle Lab Missions: ${completedMissions.length} / ${TRIANGLE_EXPLORE_MISSIONS.length} Complete`}
        onPauseAndSave={handlePauseAndSave}
        pauseStatusMessage={pauseMessage}
      />

      <Card padding="lg" className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-[var(--text-primary)]">
              Interactive Triangle Laboratory
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Drag vertices A, B, and C or use keyboard steppers and constraint modes to watch lengths, angles, and classifications update live.
            </p>
          </div>
          <ReadAloudButton
            text={`Interactive Triangle Laboratory. Current triangle is ${measurements.combinedLabel}. Side AB is ${measurements.formattedSides.ab}, BC is ${measurements.formattedSides.bc}, CA is ${measurements.formattedSides.ca}. Angles are ${measurements.angles.a}, ${measurements.angles.b}, and ${measurements.angles.c} degrees.`}
            enabled={ttsEnabled}
            rate={ttsRate}
            label="Read Live Triangle"
          />
        </div>

        {/* Mode Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2" role="tablist" aria-label="Laboratory constraint modes">
          {[
            { id: 'free' as const, label: 'Free Drag' },
            { id: 'preserve-isosceles' as const, label: 'Keep AB = AC' },
            { id: 'preserve-right' as const, label: 'Keep ∠B = 90°' },
            { id: 'rotate' as const, label: 'Rotate Triangle' },
            { id: 'scale' as const, label: 'Uniform Scale' },
          ].map((mode) => (
            <button
              key={mode.id}
              type="button"
              role="tab"
              aria-selected={labMode === mode.id}
              onClick={() => handleModeSwitch(mode.id)}
              className={`min-h-[44px] rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                labMode === mode.id
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        {/* Two-Zone Simulation Layout: Interactive Stage (7 cols) + Control & Readout Deck (5 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-3">
            <div
              tabIndex={0}
              aria-label="Interactive triangle canvas. Use arrow keys to nudge the selected vertex."
              onKeyDown={(e) => {
                const step = e.shiftKey ? 12 : 4;
                if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  nudgeSelectedVertex(0, -step);
                } else if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  nudgeSelectedVertex(0, step);
                } else if (e.key === 'ArrowLeft') {
                  e.preventDefault();
                  nudgeSelectedVertex(-step, 0);
                } else if (e.key === 'ArrowRight') {
                  e.preventDefault();
                  nudgeSelectedVertex(step, 0);
                }
              }}
              className="focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] rounded-xl"
            >
              <SvgTriangleDiagram
                vertices={vertices}
                interactive={labMode !== 'rotate' && labMode !== 'scale'}
                selectedVertex={selectedVertex}
                snapToGrid={snapToGrid}
                onSelectVertex={setSelectedVertex}
                onMoveVertex={handleMoveVertex}
                options={{
                  showVertices: true,
                  showSideLengths,
                  showAngles,
                  showSideTicks: showMarkings,
                  showRightAngleBox: showMarkings,
                }}
              />
            </div>

            {statusNotice ? (
              <p role="status" className="text-xs font-medium text-amber-700 dark:text-amber-300">
                {statusNotice}
              </p>
            ) : null}

            {/* Display Toggles & Quick Presets */}
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant={showSideLengths ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setShowSideLengths((v) => !v)}
              >
                <span>{showSideLengths ? 'Lengths: On' : 'Lengths: Off'}</span>
              </Button>
              <Button
                variant={showAngles ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setShowAngles((v) => !v)}
              >
                <span>{showAngles ? 'Angles: On' : 'Angles: Off'}</span>
              </Button>
              <Button
                variant={showMarkings ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setShowMarkings((v) => !v)}
              >
                <span>{showMarkings ? 'Ticks & ∟: On' : 'Ticks & ∟: Off'}</span>
              </Button>
              <Button
                variant={snapToGrid ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setSnapToGrid((v) => !v)}
              >
                <span>{snapToGrid ? 'Grid Snap: On' : 'Grid Snap: Off'}</span>
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => applyPreset('equilateral')}>
                Preset: Equilateral
              </Button>
              <Button variant="ghost" size="sm" onClick={() => applyPreset('right-iso')}>
                Preset: Right Isosceles
              </Button>
              <Button variant="ghost" size="sm" onClick={() => applyPreset('obtuse-scalene')}>
                Preset: Obtuse Scalene
              </Button>
              <Button variant="ghost" size="sm" onClick={() => applyPreset('reset')}>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            {/* Live Classification & Measurement Readout */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                  Live Classification
                </p>
                <p className="text-2xl font-bold text-[var(--accent-primary)]">
                  {measurements.combinedLabel}
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Sides: {measurements.sideLabel} · Angles: {measurements.angleLabel}
                  {measurements.isEquilateral ? ' (special case of isosceles)' : ''}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[var(--border-subtle)] font-mono-tabular text-xs">
                <div className="space-y-1">
                  <p className="font-sans font-semibold text-[var(--text-muted)]">Side Lengths</p>
                  <p className="text-[var(--text-primary)]">AB = {measurements.formattedSides.ab} u</p>
                  <p className="text-[var(--text-primary)]">BC = {measurements.formattedSides.bc} u</p>
                  <p className="text-[var(--text-primary)]">CA = {measurements.formattedSides.ca} u</p>
                </div>
                <div className="space-y-1">
                  <p className="font-sans font-semibold text-[var(--text-muted)]">Interior Angles</p>
                  <p className="text-[var(--text-primary)]">∠A = {measurements.angles.a}°</p>
                  <p className="text-[var(--text-primary)]">∠B = {measurements.angles.b}°</p>
                  <p className="text-[var(--text-primary)]">∠C = {measurements.angles.c}°</p>
                </div>
              </div>
            </div>

            {/* Mode-Specific Controls: Rotation / Scale Sliders OR Vertex Precision Controls */}
            {labMode === 'rotate' ? (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
                <label htmlFor="lab-rotate-slider" className="block text-xs font-semibold text-[var(--text-secondary)]">
                  Rotate Whole Triangle: <span className="font-mono-tabular text-[var(--accent-primary)]">{rotationDeg}°</span>
                </label>
                <input
                  id="lab-rotate-slider"
                  type="range"
                  min={0}
                  max={360}
                  value={rotationDeg}
                  onChange={(e) => handleRotationChange(Number(e.target.value))}
                  className="w-full accent-[var(--accent-primary)] min-h-[40px]"
                />
                <div className="grid grid-cols-4 gap-2">
                  {[0, 90, 135, 225].map((deg) => (
                    <Button key={deg} variant="secondary" size="sm" onClick={() => handleRotationChange(deg)}>
                      {deg}°
                    </Button>
                  ))}
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  Notice how side lengths, angles, and classification never change while rotating!
                </p>
              </div>
            ) : labMode === 'scale' ? (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
                <label htmlFor="lab-scale-slider" className="block text-xs font-semibold text-[var(--text-secondary)]">
                  Uniform Scale Factor: <span className="font-mono-tabular text-[var(--accent-primary)]">{scaleFactor.toFixed(2)}x</span>
                </label>
                <input
                  id="lab-scale-slider"
                  type="range"
                  min={0.65}
                  max={1.35}
                  step={0.05}
                  value={scaleFactor}
                  onChange={(e) => handleScaleChange(Number(e.target.value))}
                  className="w-full accent-[var(--accent-primary)] min-h-[40px]"
                />
                <div className="grid grid-cols-3 gap-2">
                  {[0.75, 1.0, 1.25].map((f) => (
                    <Button key={f} variant="secondary" size="sm" onClick={() => handleScaleChange(f)}>
                      {f.toFixed(2)}x
                    </Button>
                  ))}
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  Uniform scaling resizes all three sides together while interior angles stay locked.
                </p>
              </div>
            ) : (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--text-secondary)]">
                    Selected Vertex Precision Control
                  </span>
                  <div className="flex gap-1.5" role="group" aria-label="Select vertex">
                    {(['a', 'b', 'c'] as const).map((k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setSelectedVertex(k)}
                        className={`min-h-[36px] min-w-[36px] rounded-lg border font-bold text-xs cursor-pointer ${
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
                  <label htmlFor="vertex-x-slider" className="block text-xs text-[var(--text-secondary)]">
                    Vertex {selectedVertex.toUpperCase()} Horizontal (X):{' '}
                    <span className="font-mono-tabular font-semibold">{Math.round(activePoint.x)} px</span>
                  </label>
                  <input
                    id="vertex-x-slider"
                    type="range"
                    min={TRIANGLE_CANVAS_BOUNDS.padding}
                    max={TRIANGLE_CANVAS_BOUNDS.width - TRIANGLE_CANVAS_BOUNDS.padding}
                    value={Math.round(activePoint.x)}
                    onChange={(e) =>
                      handleMoveVertex(selectedVertex, {
                        x: Number(e.target.value),
                        y: activePoint.y,
                      })
                    }
                    className="w-full accent-[var(--accent-primary)] min-h-[36px]"
                  />

                  <label htmlFor="vertex-y-slider" className="block text-xs text-[var(--text-secondary)]">
                    Vertex {selectedVertex.toUpperCase()} Vertical (Y):{' '}
                    <span className="font-mono-tabular font-semibold">{Math.round(activePoint.y)} px</span>
                  </label>
                  <input
                    id="vertex-y-slider"
                    type="range"
                    min={TRIANGLE_CANVAS_BOUNDS.padding}
                    max={TRIANGLE_CANVAS_BOUNDS.height - TRIANGLE_CANVAS_BOUNDS.padding}
                    value={Math.round(activePoint.y)}
                    onChange={(e) =>
                      handleMoveVertex(selectedVertex, {
                        x: activePoint.x,
                        y: Number(e.target.value),
                      })
                    }
                    className="w-full accent-[var(--accent-primary)] min-h-[36px]"
                  />
                </div>

                <div className="grid grid-cols-4 gap-2 pt-1">
                  <Button
                    variant="secondary"
                    size="sm"
                    aria-label="Move vertex left"
                    onClick={() => nudgeSelectedVertex(-8, 0)}
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    aria-label="Move vertex up"
                    onClick={() => nudgeSelectedVertex(0, -8)}
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    aria-label="Move vertex down"
                    onClick={() => nudgeSelectedVertex(0, 8)}
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    aria-label="Move vertex right"
                    onClick={() => nudgeSelectedVertex(8, 0)}
                  >
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Interactive Missions Checklist */}
      <Card padding="md" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-[var(--text-primary)]">
            <Compass className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <h3 className="text-base font-bold">Triangle Laboratory Missions</h3>
          </div>
          <span className="text-xs font-mono-tabular text-[var(--text-secondary)]">
            {completedMissions.length} / {TRIANGLE_EXPLORE_MISSIONS.length} achieved
          </span>
        </div>

        {!isFullAdventure ? (() => {
          const nextMission = TRIANGLE_EXPLORE_MISSIONS.find((m) => !completedMissions.includes(m.id));
          return nextMission ? (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2">
              <span className="text-[var(--text-primary)]">
                <strong>Next Mission:</strong> {nextMission.title} — {nextMission.targetDescription}
              </span>
              {nextMission.modeRequired ? (
                <button
                  type="button"
                  onClick={() => handleModeSwitch(nextMission.modeRequired!)}
                  className="font-semibold text-[var(--accent-primary)] hover:underline cursor-pointer"
                >
                  Open Mode
                </button>
              ) : null}
            </div>
          ) : null;
        })() : null}

        <ExpandableSection
          title="Triangle Laboratory Missions Checklist"
          summary={`${completedMissions.length} / ${TRIANGLE_EXPLORE_MISSIONS.length} achieved`}
          defaultOpen={isFullAdventure}
          reducedMotion={reducedMotion}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {TRIANGLE_EXPLORE_MISSIONS.map((mission) => {
              const done = completedMissions.includes(mission.id);
              return (
                <div
                  key={mission.id}
                  className={`rounded-xl border p-3.5 space-y-1.5 ${
                    done
                      ? 'border-emerald-400 dark:border-emerald-700 bg-emerald-50/60 dark:bg-emerald-950/30'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (mission.modeRequired) handleModeSwitch(mission.modeRequired);
                      }}
                      className="text-left text-sm font-semibold text-[var(--text-primary)] hover:underline cursor-pointer"
                    >
                      {mission.title}
                    </button>
                    {done ? (
                      <CheckCircle2
                        className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <Move className="h-4 w-4 text-[var(--text-muted)] shrink-0" aria-hidden="true" />
                    )}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">{mission.instruction}</p>
                  <p className="font-mono-tabular text-xs text-[var(--accent-primary)]">
                    {mission.targetDescription}
                  </p>
                </div>
              );
            })}
          </div>
        </ExpandableSection>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
          <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
            <Sliders className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>Completing missions awards Geometric Construction XP &amp; Coins.</span>
          </span>

          {sessionStatus === 'completed' ? (
            <Button variant="primary" onClick={onGoToPractice}>
              <span>Continue to Triangle Practice Mini-Games</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          ) : (
            <Button
              variant="primary"
              disabled={!allMissionsDone || isSubmitting}
              onClick={handleCompleteExplore}
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>
                {isSubmitting
                  ? 'Saving...'
                  : allMissionsDone
                  ? 'Complete Explore Stage & Claim Rewards'
                  : `Complete ${TRIANGLE_EXPLORE_MISSIONS.length - completedMissions.length} more mission(s)`}
              </span>
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
};
