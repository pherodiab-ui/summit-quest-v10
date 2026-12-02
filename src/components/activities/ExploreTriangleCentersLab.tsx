import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Compass,
  RotateCcw,
} from 'lucide-react';
import { CompletionExecutionOptions } from '../../algorithms/rewardEngine';
import { computeTriangleCentersSummary } from '../../algorithms/triangleCentersMath';
import {
  applyConstrainedVertexMove,
  computeTriangleMeasurements,
  TRIANGLE_CANVAS_BOUNDS,
} from '../../algorithms/triangleMath';
import {
  CENTERS_EXPLORE_MISSIONS,
  CENTERS_PRESETS,
} from '../../constants/triangleCentersContent';
import {
  ActivityCompletionEvent,
  ActivityCompletionOutcome,
  ActivitySessionRecord,
  Point2D,
  TriangleCenterKind,
  TriangleCentersDiagramSpec,
  TriangleVertices,
  WorldId,
} from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ExpandableSection } from '../ui/ExpandableSection';
import { ReadAloudButton } from '../ui/ReadAloudButton';
import { DifficultySelectorBar } from './DifficultySelectorBar';
import { SvgTriangleCentersDiagram } from './SvgTriangleCentersDiagram';

export interface ExploreTriangleCentersLabProps {
  profileId: string;
  worldId: WorldId;
  levelId: string;
  existingSession?: ActivitySessionRecord;
  ttsEnabled: boolean;
  ttsRate: number;
  onSaveSession: (session: ActivitySessionRecord) => Promise<void>;
  onCompleteActivity: (
    event: ActivityCompletionEvent,
    options?: CompletionExecutionOptions
  ) => Promise<ActivityCompletionOutcome>;
  onGoToPractice: () => void;
  reducedMotion?: boolean;
  isFullAdventure?: boolean;
}

type CentersLabId =
  | 'centroid-lab'
  | 'orthocenter-lab'
  | 'circumcenter-lab'
  | 'incenter-lab'
  | 'centers-comparison-lab';

const ACTIVITY_ID = 'mm-06-explore-missions';

const LAB_TABS: { id: CentersLabId; label: string; sub: string }[] = [
  { id: 'centroid-lab', label: 'A. Centroid', sub: 'Medians, 2:1 & 6 Areas' },
  { id: 'orthocenter-lab', label: 'B. Orthocenter', sub: 'Altitudes & Extensions' },
  { id: 'circumcenter-lab', label: 'C. Circumcenter', sub: 'Perp. Bisectors & Circle' },
  { id: 'incenter-lab', label: 'D. Incenter', sub: 'Angle Bisectors & Tangency' },
  { id: 'centers-comparison-lab', label: 'E. Compare + Euler', sub: 'All 4 Centers & Symmetry' },
];

function makeEventId(profileId: string): string {
  return `evt-${profileId}-${ACTIVITY_ID}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function isValidStoredVertices(raw: unknown): raw is TriangleVertices {
  if (!raw || typeof raw !== 'object') return false;
  const v = raw as Record<string, unknown>;
  const ok = (p: unknown): p is Point2D =>
    Boolean(
      p &&
        typeof p === 'object' &&
        typeof (p as Point2D).x === 'number' &&
        typeof (p as Point2D).y === 'number'
    );
  return ok(v.a) && ok(v.b) && ok(v.c);
}

export const ExploreTriangleCentersLab: React.FC<ExploreTriangleCentersLabProps> = ({
  profileId,
  worldId,
  levelId,
  existingSession,
  ttsEnabled,
  ttsRate,
  onSaveSession,
  onCompleteActivity,
  onGoToPractice,
  reducedMotion = false,
  isFullAdventure = false,
}) => {
  const missions = CENTERS_EXPLORE_MISSIONS;
  const savedCustom = (existingSession?.customState ?? {}) as Record<string, unknown>;

  const [activeLab, setActiveLab] = useState<CentersLabId>(
    LAB_TABS.some((t) => t.id === savedCustom.activeLab)
      ? (savedCustom.activeLab as CentersLabId)
      : 'centroid-lab'
  );
  const [vertices, setVertices] = useState<TriangleVertices>(
    isValidStoredVertices(savedCustom.vertices)
      ? savedCustom.vertices
      : CENTERS_PRESETS['rotated-acute']
  );
  const [selectedVertex, setSelectedVertex] = useState<'a' | 'b' | 'c'>('a');

  // Lab-specific toggles
  const [showAllMedians, setShowAllMedians] = useState<boolean>(
    savedCustom.showAllMedians !== undefined ? Boolean(savedCustom.showAllMedians) : true
  );
  const [showSubdivisions, setShowSubdivisions] = useState<boolean>(
    Boolean(savedCustom.showSubdivisions ?? false)
  );
  const [showCentroidRatios, setShowCentroidRatios] = useState<boolean>(
    savedCustom.showCentroidRatios !== undefined ? Boolean(savedCustom.showCentroidRatios) : true
  );
  const [showSideExtensions, setShowSideExtensions] = useState<boolean>(
    savedCustom.showSideExtensions !== undefined ? Boolean(savedCustom.showSideExtensions) : true
  );
  const [showCircumcircle, setShowCircumcircle] = useState<boolean>(
    savedCustom.showCircumcircle !== undefined ? Boolean(savedCustom.showCircumcircle) : true
  );
  const [showIncircle, setShowIncircle] = useState<boolean>(
    savedCustom.showIncircle !== undefined ? Boolean(savedCustom.showIncircle) : true
  );
  const [showInradiiTangents, setShowInradiiTangents] = useState<boolean>(
    savedCustom.showInradiiTangents !== undefined ? Boolean(savedCustom.showInradiiTangents) : true
  );
  const [showEulerLine, setShowEulerLine] = useState<boolean>(
    Boolean(savedCustom.showEulerLine ?? false)
  );
  const [compareCenters, setCompareCenters] = useState<Record<TriangleCenterKind, boolean>>(
    (savedCustom.compareCenters as Record<TriangleCenterKind, boolean>) ?? {
      centroid: true,
      orthocenter: true,
      circumcenter: true,
      incenter: true,
    }
  );
  const [compareLines, setCompareLines] = useState<{
    medians: boolean;
    altitudes: boolean;
    perpendicularBisectors: boolean;
    angleBisectors: boolean;
  }>(
    (savedCustom.compareLines as {
      medians: boolean;
      altitudes: boolean;
      perpendicularBisectors: boolean;
      angleBisectors: boolean;
    }) ?? {
      medians: false,
      altitudes: false,
      perpendicularBisectors: false,
      angleBisectors: false,
    }
  );

  // Mission helpers
  const [movedCentroidVertex, setMovedCentroidVertex] = useState<boolean>(
    Boolean(savedCustom.movedCentroidVertex ?? false)
  );
  const [incenterShapesCount, setIncenterShapesCount] = useState<number>(
    typeof savedCustom.incenterShapesCount === 'number' ? savedCustom.incenterShapesCount : 1
  );
  const [sawEquilateralCompare, setSawEquilateralCompare] = useState<boolean>(
    Boolean(savedCustom.sawEquilateralCompare ?? false)
  );
  const [sawEulerNonEquilateral, setSawEulerNonEquilateral] = useState<boolean>(
    Boolean(savedCustom.sawEulerNonEquilateral ?? false)
  );

  const [completedMissions, setCompletedMissions] = useState<string[]>(
    existingSession?.completedMissionIds ?? []
  );
  const completedMissionsRef = useRef<string[]>(existingSession?.completedMissionIds ?? []);
  useEffect(() => {
    completedMissionsRef.current = completedMissions;
  }, [completedMissions]);

  const [completionEventId] = useState<string>(
    existingSession?.completionEventId ?? makeEventId(profileId)
  );
  const [sessionStatus, setSessionStatus] = useState<ActivitySessionRecord['status']>(
    existingSession?.status ?? 'in_progress'
  );
  const [startedAt] = useState<string>(existingSession?.startedAt ?? new Date().toISOString());
  const [pauseMessage, setPauseMessage] = useState<string | null>(null);
  const [boundaryNote, setBoundaryNote] = useState<string | null>(null);
  const [rewardClaimedBanner, setRewardClaimedBanner] = useState<boolean>(
    existingSession?.status === 'completed'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const summary = computeTriangleCentersSummary(vertices, 25);
  const measurements = computeTriangleMeasurements(vertices, 25);

  const buildCustomState = (extra?: Record<string, unknown>): Record<string, unknown> => ({
    activeLab,
    vertices,
    showAllMedians,
    showSubdivisions,
    showCentroidRatios,
    showSideExtensions,
    showCircumcircle,
    showIncircle,
    showInradiiTangents,
    showEulerLine,
    compareCenters,
    compareLines,
    movedCentroidVertex,
    incenterShapesCount,
    sawEquilateralCompare,
    sawEulerNonEquilateral,
    ...extra,
  });

  const persistSession = async (overrides?: {
    completedMissionIds?: string[];
    customState?: Record<string, unknown>;
    status?: ActivitySessionRecord['status'];
  }) => {
    await onSaveSession({
      compositeId: `${profileId}::${ACTIVITY_ID}`,
      profileId,
      activityId: ACTIVITY_ID,
      worldId,
      levelId,
      stageType: 'explore',
      currentStepIndex: 0,
      difficulty: 'beginner',
      questionIds: missions.map((m) => m.id),
      selectedAnswers: {},
      resultsByStep: {},
      hintTiersUsed: {},
      attemptsByStep: {},
      completedMissionIds: overrides?.completedMissionIds ?? completedMissionsRef.current,
      customState: overrides?.customState ?? buildCustomState(),
      completionEventId,
      activityType: 'geometric-construction',
      status: overrides?.status ?? sessionStatus,
      startedAt,
      updatedAt: new Date().toISOString(),
    });
  };

  const unlockMissions = (idsToAdd: string[], extraCustom?: Record<string, unknown>) => {
    const prev = completedMissionsRef.current;
    const merged = Array.from(new Set([...prev, ...idsToAdd]));
    if (merged.length > prev.length) {
      completedMissionsRef.current = merged;
      setCompletedMissions(merged);
      void persistSession({
        completedMissionIds: merged,
        customState: buildCustomState(extraCustom),
      });
    }
  };

  const evaluateMissionsForState = (
    nextVerts: TriangleVertices,
    flags: {
      lab: CentersLabId;
      allMedians: boolean;
      subdiv: boolean;
      movedCentroid: boolean;
      circumcircleOn: boolean;
      inradiiOn: boolean;
      incenterShapes: number;
      eulerOn: boolean;
      sawEquil: boolean;
      sawEuler: boolean;
    }
  ) => {
    const s = computeTriangleCentersSummary(nextVerts, 25);
    const toUnlock: string[] = [];
    let nextEquil = flags.sawEquil;
    let nextEuler = flags.sawEuler;

    if (flags.lab === 'centroid-lab' && flags.allMedians && flags.subdiv && flags.movedCentroid) {
      toUnlock.push('s6-exp-01-centroid-subdivision');
    }
    if (flags.lab === 'orthocenter-lab' && s.angleClass === 'obtuse') {
      toUnlock.push('s6-exp-02-orthocenter-obtuse');
    }
    if (flags.lab === 'circumcenter-lab' && s.angleClass === 'right' && flags.circumcircleOn) {
      toUnlock.push('s6-exp-03-circumcenter-right');
    }
    if (flags.lab === 'incenter-lab' && flags.inradiiOn && flags.incenterShapes >= 2) {
      toUnlock.push('s6-exp-04-incenter-tangency');
    }
    if (flags.lab === 'centers-comparison-lab') {
      if (s.isEquilateral) nextEquil = true;
      if (flags.eulerOn && !s.isEquilateral && s.eulerLine?.defined) nextEuler = true;
      if (nextEquil) setSawEquilateralCompare(true);
      if (nextEuler) setSawEulerNonEquilateral(true);
      if (nextEquil && nextEuler) {
        toUnlock.push('s6-exp-05-compare-equilateral-euler');
      }
    }

    if (toUnlock.length > 0) {
      unlockMissions(toUnlock, {
        vertices: nextVerts,
        sawEquilateralCompare: nextEquil,
        sawEulerNonEquilateral: nextEuler,
      });
    }
  };

  const handleMoveVertex = (key: 'a' | 'b' | 'c', rawNext: Point2D) => {
    const res = applyConstrainedVertexMove(vertices, key, rawNext, 'free');
    if (!res) {
      setBoundaryNote('Keep triangle vertices separated and non-collinear so all four centers remain well-defined.');
      return;
    }
    setBoundaryNote(null);
    setVertices(res);

    const nextMovedCentroid = activeLab === 'centroid-lab' ? true : movedCentroidVertex;
    if (activeLab === 'centroid-lab' && !movedCentroidVertex) {
      setMovedCentroidVertex(true);
    }

    evaluateMissionsForState(res, {
      lab: activeLab,
      allMedians: showAllMedians,
      subdiv: showSubdivisions,
      movedCentroid: nextMovedCentroid,
      circumcircleOn: showCircumcircle,
      inradiiOn: showInradiiTangents,
      incenterShapes: incenterShapesCount,
      eulerOn: showEulerLine,
      sawEquil: sawEquilateralCompare,
      sawEuler: sawEulerNonEquilateral,
    });
  };

  const applyPreset = (presetKey: keyof typeof CENTERS_PRESETS) => {
    const nextVerts = CENTERS_PRESETS[presetKey];
    setVertices(nextVerts);
    setBoundaryNote(null);

    const nextIncenterShapes =
      activeLab === 'incenter-lab' ? incenterShapesCount + 1 : incenterShapesCount;
    if (activeLab === 'incenter-lab') setIncenterShapesCount(nextIncenterShapes);

    const nextMovedCentroid = activeLab === 'centroid-lab' ? true : movedCentroidVertex;
    if (activeLab === 'centroid-lab' && !movedCentroidVertex) setMovedCentroidVertex(true);

    evaluateMissionsForState(nextVerts, {
      lab: activeLab,
      allMedians: showAllMedians,
      subdiv: showSubdivisions,
      movedCentroid: nextMovedCentroid,
      circumcircleOn: showCircumcircle,
      inradiiOn: showInradiiTangents,
      incenterShapes: nextIncenterShapes,
      eulerOn: showEulerLine,
      sawEquil: sawEquilateralCompare,
      sawEuler: sawEulerNonEquilateral,
    });
  };

  const buildDiagramSpec = (): TriangleCentersDiagramSpec => {
    if (activeLab === 'centroid-lab') {
      return {
        vertices,
        showCenters: ['centroid'],
        showConstructionLines: { medians: showAllMedians },
        showCentroidSubdivision: showSubdivisions,
        showCentroidRatios,
        showLaminaBalance: true,
        showVertexLabels: true,
        showSideLengths: true,
      };
    }
    if (activeLab === 'orthocenter-lab') {
      return {
        vertices,
        showCenters: ['orthocenter'],
        showConstructionLines: { altitudes: true },
        showExternalExtensions: showSideExtensions,
        showAngles: true,
        showVertexLabels: true,
      };
    }
    if (activeLab === 'circumcenter-lab') {
      return {
        vertices,
        showCenters: ['circumcenter'],
        showConstructionLines: { perpendicularBisectors: true },
        showCircumcircle,
        showCircumradiusSegments: showCircumcircle,
        showAngles: true,
        showVertexLabels: true,
      };
    }
    if (activeLab === 'incenter-lab') {
      return {
        vertices,
        showCenters: ['incenter'],
        showConstructionLines: { angleBisectors: true },
        showIncircle,
        showInradiusSegments: showInradiiTangents,
        showTangencyPoints: showInradiiTangents,
        showSideLengths: true,
        showVertexLabels: true,
      };
    }
    // Comparison Lab
    const activeCenterList = (Object.keys(compareCenters) as TriangleCenterKind[]).filter(
      (k) => compareCenters[k]
    );
    return {
      vertices,
      showCenters: activeCenterList,
      showConstructionLines: compareLines,
      showEulerLine,
      showExternalExtensions: compareCenters.orthocenter && summary.angleClass === 'obtuse',
      showVertexLabels: true,
      showAngles: true,
    };
  };

  const allMissionsCompleted = missions.every((m) => completedMissions.includes(m.id));
  const nextMission = missions.find((m) => !completedMissions.includes(m.id));

  const handlePause = async () => {
    setSessionStatus('paused');
    await persistSession({ status: 'paused' });
    setPauseMessage('Explore lab state saved locally. Resume anytime.');
  };

  const handleCompleteExplore = async () => {
    if (!allMissionsCompleted || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await onCompleteActivity({
        completionEventId,
        profileId,
        worldId,
        levelId,
        activityId: ACTIVITY_ID,
        conceptId: 'centroid',
        activityType: 'geometric-construction',
        difficulty: 2,
        correctAnswers: missions.length,
        incorrectAnswers: 0,
        attempts: 1,
        status: 'completed',
        completedAt: new Date().toISOString(),
      });
      setSessionStatus('completed');
      setRewardClaimedBanner(true);
      await persistSession({ status: 'completed' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <DifficultySelectorBar
        difficulty="beginner"
        stepLabel={`Triangle Centers Explore Labs (${completedMissions.length}/${missions.length} Missions)`}
        onPauseAndSave={handlePause}
        pauseStatusMessage={pauseMessage}
      />

      {/* Lab Selector Tabs */}
      <Card padding="md" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-[var(--text-primary)]">
            <Compass className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 className="text-base font-bold">Interactive Triangle Centers Laboratories</h2>
          </div>
          <ReadAloudButton
            text="Explore all four triangle centers across five interactive labs. Drag any triangle vertex or tap shape presets to watch the centroid, orthocenter, circumcenter, incenter, and Euler line respond."
            enabled={ttsEnabled}
            rate={ttsRate}
            label="Read Lab Guide"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
          {LAB_TABS.map((tab) => {
            const active = activeLab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveLab(tab.id);
                  evaluateMissionsForState(vertices, {
                    lab: tab.id,
                    allMedians: showAllMedians,
                    subdiv: showSubdivisions,
                    movedCentroid: movedCentroidVertex,
                    circumcircleOn: showCircumcircle,
                    inradiiOn: showInradiiTangents,
                    incenterShapes: incenterShapesCount,
                    eulerOn: showEulerLine,
                    sawEquil: sawEquilateralCompare,
                    sawEuler: sawEulerNonEquilateral,
                  });
                }}
                className={`min-h-[56px] rounded-xl border p-2.5 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                }`}
              >
                <p className="text-xs font-bold">{tab.label}</p>
                <p className="text-[11px] text-[var(--text-secondary)]">{tab.sub}</p>
              </button>
            );
          })}
        </div>
      </Card>

      <Card padding="lg" className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive SVG Canvas + Presets + Keyboard Vertex Controls */}
          <div className="lg:col-span-7 space-y-3">
            <SvgTriangleCentersDiagram
              spec={buildDiagramSpec()}
              interactiveVertices
              selectedVertex={selectedVertex}
              onSelectVertex={setSelectedVertex}
              onMoveVertex={handleMoveVertex}
            />

            {boundaryNote ? (
              <p className="text-xs font-medium text-amber-700 dark:text-amber-300">
                {boundaryNote}
              </p>
            ) : null}

            {/* Shape Presets */}
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'rotated-acute', label: 'Acute Scalene' },
                  { id: 'right-6-8-10', label: 'Right (6-8-10)' },
                  { id: 'obtuse-external', label: 'Obtuse' },
                  { id: 'isosceles', label: 'Isosceles' },
                  { id: 'equilateral', label: 'Equilateral' },
                ] as const
              ).map((preset) => (
                <Button
                  key={preset.id}
                  variant="secondary"
                  size="sm"
                  onClick={() => applyPreset(preset.id)}
                >
                  <span>{preset.label}</span>
                </Button>
              ))}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => applyPreset('rotated-acute')}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Shape</span>
              </Button>
            </div>

            {/* Accessible Keyboard & Slider Vertex Positioning */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  Accessible Vertex Control ({measurements.combinedLabel})
                </span>
                <div className="flex gap-1.5">
                  {(['a', 'b', 'c'] as const).map((vk) => (
                    <button
                      key={vk}
                      type="button"
                      onClick={() => setSelectedVertex(vk)}
                      className={`min-h-[34px] px-2.5 rounded-lg border text-xs font-bold cursor-pointer ${
                        selectedVertex === vk
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                      }`}
                    >
                      Vertex {vk.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-4 gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  aria-label={`Move vertex ${selectedVertex.toUpperCase()} left`}
                  onClick={() =>
                    handleMoveVertex(selectedVertex, {
                      x: vertices[selectedVertex].x - 10,
                      y: vertices[selectedVertex].y,
                    })
                  }
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  aria-label={`Move vertex ${selectedVertex.toUpperCase()} up`}
                  onClick={() =>
                    handleMoveVertex(selectedVertex, {
                      x: vertices[selectedVertex].x,
                      y: vertices[selectedVertex].y - 10,
                    })
                  }
                >
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  aria-label={`Move vertex ${selectedVertex.toUpperCase()} down`}
                  onClick={() =>
                    handleMoveVertex(selectedVertex, {
                      x: vertices[selectedVertex].x,
                      y: vertices[selectedVertex].y + 10,
                    })
                  }
                >
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  aria-label={`Move vertex ${selectedVertex.toUpperCase()} right`}
                  onClick={() =>
                    handleMoveVertex(selectedVertex, {
                      x: vertices[selectedVertex].x + 10,
                      y: vertices[selectedVertex].y,
                    })
                  }
                >
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs font-mono-tabular">
                <label className="block">
                  <span className="text-[var(--text-muted)]">
                    X ({Math.round(vertices[selectedVertex].x)})
                  </span>
                  <input
                    aria-label={`Vertex ${selectedVertex.toUpperCase()} X slider`}
                    type="range"
                    min={TRIANGLE_CANVAS_BOUNDS.padding}
                    max={TRIANGLE_CANVAS_BOUNDS.width - TRIANGLE_CANVAS_BOUNDS.padding}
                    value={Math.round(vertices[selectedVertex].x)}
                    onChange={(e) =>
                      handleMoveVertex(selectedVertex, {
                        x: Number(e.target.value),
                        y: vertices[selectedVertex].y,
                      })
                    }
                    className="w-full accent-[var(--accent-primary)] min-h-[34px]"
                  />
                </label>
                <label className="block">
                  <span className="text-[var(--text-muted)]">
                    Y ({Math.round(vertices[selectedVertex].y)})
                  </span>
                  <input
                    aria-label={`Vertex ${selectedVertex.toUpperCase()} Y slider`}
                    type="range"
                    min={TRIANGLE_CANVAS_BOUNDS.padding}
                    max={TRIANGLE_CANVAS_BOUNDS.height - TRIANGLE_CANVAS_BOUNDS.padding}
                    value={Math.round(vertices[selectedVertex].y)}
                    onChange={(e) =>
                      handleMoveVertex(selectedVertex, {
                        x: vertices[selectedVertex].x,
                        y: Number(e.target.value),
                      })
                    }
                    className="w-full accent-[var(--accent-primary)] min-h-[34px]"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Right Panel: Lab Readouts + Missions */}
          <div className="lg:col-span-5 space-y-4">
            {activeLab === 'centroid-lab' && summary.centroid ? (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                  Centroid (G) Controls &amp; Live Measurements
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant={showAllMedians ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => {
                      const next = !showAllMedians;
                      setShowAllMedians(next);
                      evaluateMissionsForState(vertices, {
                        lab: activeLab,
                        allMedians: next,
                        subdiv: showSubdivisions,
                        movedCentroid: movedCentroidVertex,
                        circumcircleOn: showCircumcircle,
                        inradiiOn: showInradiiTangents,
                        incenterShapes: incenterShapesCount,
                        eulerOn: showEulerLine,
                        sawEquil: sawEquilateralCompare,
                        sawEuler: sawEulerNonEquilateral,
                      });
                    }}
                  >
                    <span>{showAllMedians ? 'All 3 Medians: On' : 'Show All 3 Medians'}</span>
                  </Button>
                  <Button
                    variant={showSubdivisions ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => {
                      const next = !showSubdivisions;
                      setShowSubdivisions(next);
                      evaluateMissionsForState(vertices, {
                        lab: activeLab,
                        allMedians: showAllMedians,
                        subdiv: next,
                        movedCentroid: movedCentroidVertex,
                        circumcircleOn: showCircumcircle,
                        inradiiOn: showInradiiTangents,
                        incenterShapes: incenterShapesCount,
                        eulerOn: showEulerLine,
                        sawEquil: sawEquilateralCompare,
                        sawEuler: sawEulerNonEquilateral,
                      });
                    }}
                  >
                    <span>
                      {showSubdivisions ? '6 Equal-Area Regions: On' : 'Show 6 Equal-Area Regions'}
                    </span>
                  </Button>
                  <Button
                    variant={showCentroidRatios ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => setShowCentroidRatios((v) => !v)}
                  >
                    <span>{showCentroidRatios ? '2:1 Labels: On' : '2:1 Labels: Off'}</span>
                  </Button>
                </div>

                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 font-mono-tabular text-xs space-y-1.5">
                  <p className="font-bold text-emerald-700 dark:text-emerald-300">
                    Location: Strictly Inside ({measurements.angleClass}) · Total Area ={' '}
                    {summary.centroid.totalAreaUnits2.toFixed(2)} u²
                  </p>
                  {summary.centroid.segments.map((seg) => (
                    <p key={seg.vertexKey}>
                      Median from {seg.vertexKey}: {seg.vertexToCentroidUnits.toFixed(2)} u (2/3) +{' '}
                      {seg.centroidToMidpointUnits.toFixed(2)} u (1/3) · Ratio ={' '}
                      <strong>{seg.ratioVGtoGM.toFixed(2)} : 1</strong>
                    </p>
                  ))}
                  <p className="text-[var(--text-secondary)]">
                    Each of the 6 sub-triangles ={' '}
                    <strong>{(summary.centroid.totalAreaUnits2 / 6).toFixed(2)} u²</strong>
                  </p>
                </div>
              </div>
            ) : null}

            {activeLab === 'orthocenter-lab' && summary.orthocenter ? (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                  Orthocenter (H) Controls &amp; Live Measurements
                </p>
                <Button
                  variant={showSideExtensions ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => setShowSideExtensions((v) => !v)}
                >
                  <span>
                    {showSideExtensions ? 'External Extensions: On' : 'External Extensions: Off'}
                  </span>
                </Button>
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 font-mono-tabular text-xs space-y-1">
                  <p>
                    Triangle Angles: <strong>{measurements.angles.a}°</strong>,{' '}
                    <strong>{measurements.angles.b}°</strong>,{' '}
                    <strong>{measurements.angles.c}°</strong> ({summary.orthocenter.angleClass})
                  </p>
                  <p className="font-bold text-sky-700 dark:text-sky-300">
                    Orthocenter H Location:{' '}
                    {summary.orthocenter.locationClass === 'inside'
                      ? 'Inside acute triangle'
                      : summary.orthocenter.locationClass === 'on-vertex'
                      ? `On right-angle vertex ${summary.orthocenter.rightAngleVertex}`
                      : 'Outside obtuse triangle (altitude lines extended)'}
                  </p>
                  <p className="text-[var(--text-secondary)]">
                    External Altitudes: {summary.orthocenter.externalAltitudeCount} / 3
                  </p>
                </div>
              </div>
            ) : null}

            {activeLab === 'circumcenter-lab' && summary.circumcenter ? (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                  Circumcenter (O) Controls &amp; Live Measurements
                </p>
                <Button
                  variant={showCircumcircle ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => {
                    const next = !showCircumcircle;
                    setShowCircumcircle(next);
                    evaluateMissionsForState(vertices, {
                      lab: activeLab,
                      allMedians: showAllMedians,
                      subdiv: showSubdivisions,
                      movedCentroid: movedCentroidVertex,
                      circumcircleOn: next,
                      inradiiOn: showInradiiTangents,
                      incenterShapes: incenterShapesCount,
                      eulerOn: showEulerLine,
                      sawEquil: sawEquilateralCompare,
                      sawEuler: sawEulerNonEquilateral,
                    });
                  }}
                >
                  <span>{showCircumcircle ? 'Circumcircle: On' : 'Show Circumcircle'}</span>
                </Button>
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 font-mono-tabular text-xs space-y-1">
                  <p className="font-bold text-violet-700 dark:text-violet-300">
                    Location:{' '}
                    {summary.circumcenter.locationClass === 'inside'
                      ? 'Inside acute triangle'
                      : summary.circumcenter.locationClass === 'on-hypotenuse-midpoint'
                      ? `Hypotenuse (${summary.circumcenter.hypotenuseSideKey}) midpoint`
                      : 'Outside obtuse triangle'}
                  </p>
                  <p>
                    Circumradius R = <strong>{summary.circumcenter.radius.toFixed(2)} u</strong>
                  </p>
                  <p>
                    OA = {summary.circumcenter.vertexDistances.a.toFixed(2)} u · OB ={' '}
                    {summary.circumcenter.vertexDistances.b.toFixed(2)} u · OC ={' '}
                    {summary.circumcenter.vertexDistances.c.toFixed(2)} u
                  </p>
                  <p className="text-emerald-700 dark:text-emerald-300">
                    Verified: All 3 vertices sit directly on the circumcircle!
                  </p>
                </div>
              </div>
            ) : null}

            {activeLab === 'incenter-lab' && summary.incenter ? (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                  Incenter (I) Controls &amp; Live Tangency
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant={showIncircle ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => setShowIncircle((v) => !v)}
                  >
                    <span>{showIncircle ? 'Incircle: On' : 'Show Incircle'}</span>
                  </Button>
                  <Button
                    variant={showInradiiTangents ? 'primary' : 'secondary'}
                    size="sm"
                    onClick={() => {
                      const next = !showInradiiTangents;
                      setShowInradiiTangents(next);
                      evaluateMissionsForState(vertices, {
                        lab: activeLab,
                        allMedians: showAllMedians,
                        subdiv: showSubdivisions,
                        movedCentroid: movedCentroidVertex,
                        circumcircleOn: showCircumcircle,
                        inradiiOn: next,
                        incenterShapes: incenterShapesCount,
                        eulerOn: showEulerLine,
                        sawEquil: sawEquilateralCompare,
                        sawEuler: sawEulerNonEquilateral,
                      });
                    }}
                  >
                    <span>
                      {showInradiiTangents
                        ? 'Perpendicular Inradii & Tangency: On'
                        : 'Show 90° Tangency Points'}
                    </span>
                  </Button>
                </div>
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 font-mono-tabular text-xs space-y-1">
                  <p className="font-bold text-amber-700 dark:text-amber-300">
                    Inradius r = {summary.incenter.inradius.toFixed(2)} u · Area ={' '}
                    {summary.incenter.areaUnits2.toFixed(2)} u² · s ={' '}
                    {summary.incenter.semiperimeterUnits.toFixed(2)} u
                  </p>
                  <p>
                    ⊥ Distances: d(I,AB)={summary.incenter.sideDistances.ab.toFixed(2)} · d(I,BC)=
                    {summary.incenter.sideDistances.bc.toFixed(2)} · d(I,CA)=
                    {summary.incenter.sideDistances.ca.toFixed(2)} u
                  </p>
                  <p className="text-emerald-700 dark:text-emerald-300">
                    Verified: Tangent to all 3 side segments inside △ABC!
                  </p>
                </div>
              </div>
            ) : null}

            {activeLab === 'centers-comparison-lab' ? (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                  Toggle Centers &amp; Defining Lines
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { key: 'centroid', label: 'G · Centroid' },
                      { key: 'orthocenter', label: 'H · Orthocenter' },
                      { key: 'circumcenter', label: 'O · Circumcenter' },
                      { key: 'incenter', label: 'I · Incenter' },
                    ] as const
                  ).map((item) => {
                    const active = compareCenters[item.key];
                    return (
                      <button
                        key={item.key}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          setCompareCenters((prev) => ({ ...prev, [item.key]: !active }))
                        }
                        className={`min-h-[38px] rounded-lg border px-2.5 py-1 text-left text-xs font-semibold cursor-pointer ${
                          active
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {active ? '✓ ' : ''}
                        {item.label}
                      </button>
                    );
                  })}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { key: 'medians', label: 'Medians' },
                      { key: 'altitudes', label: 'Altitudes' },
                      { key: 'perpendicularBisectors', label: 'Perp. Bisectors' },
                      { key: 'angleBisectors', label: 'Angle Bisectors' },
                    ] as const
                  ).map((item) => {
                    const active = compareLines[item.key];
                    return (
                      <button
                        key={item.key}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          setCompareLines((prev) => ({ ...prev, [item.key]: !active }))
                        }
                        className={`min-h-[36px] rounded-lg border px-2.5 py-1 text-left text-xs font-medium cursor-pointer ${
                          active
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {active ? '✓ ' : ''}
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                <Button
                  variant={showEulerLine ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => {
                    const next = !showEulerLine;
                    setShowEulerLine(next);
                    evaluateMissionsForState(vertices, {
                      lab: activeLab,
                      allMedians: showAllMedians,
                      subdiv: showSubdivisions,
                      movedCentroid: movedCentroidVertex,
                      circumcircleOn: showCircumcircle,
                      inradiiOn: showInradiiTangents,
                      incenterShapes: incenterShapesCount,
                      eulerOn: next,
                      sawEquil: sawEquilateralCompare,
                      sawEuler: sawEulerNonEquilateral,
                    });
                  }}
                >
                  <span>
                    {showEulerLine
                      ? 'Optional Euler Line (H-G-O): On'
                      : 'Show Optional Euler Line (H-G-O)'}
                  </span>
                </Button>

                {summary.eulerLine ? (
                  <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 font-mono-tabular text-xs space-y-1">
                    {summary.eulerLine.defined ? (
                      <>
                        <p className="font-bold text-rose-700 dark:text-rose-300">
                          Euler Line: GH = {summary.eulerLine.distanceGH.toFixed(2)} u · GO ={' '}
                          {summary.eulerLine.distanceGO.toFixed(2)} u (GH = 2·GO)
                        </p>
                        <p className="text-[var(--text-secondary)]">
                          Incenter I distance off Euler line:{' '}
                          {summary.eulerLine.incenterDistanceToEulerLine.toFixed(2)} u (
                          {summary.isIsosceles
                            ? '0 along symmetry axis'
                            : 'generally off the line!'}
                          )
                        </p>
                      </>
                    ) : (
                      <p className="font-semibold text-emerald-700 dark:text-emerald-300">
                        {summary.eulerLine.reason}
                      </p>
                    )}
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* Next Mission Cue in Calm Adventure */}
            {!isFullAdventure && nextMission ? (
              <div className="rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-soft)] p-3.5 space-y-1">
                <p className="text-xs font-bold uppercase tracking-wide text-[var(--accent-primary)]">
                  Next Mission ({completedMissions.length}/{missions.length} done)
                </p>
                <p className="text-sm font-semibold text-[var(--text-primary)]">{nextMission.title}</p>
                <p className="text-xs text-[var(--text-secondary)]">{nextMission.instruction}</p>
              </div>
            ) : null}

            {/* Guided Explore Missions Checklist */}
            <ExpandableSection
              title="Centers Laboratory Missions Checklist"
              summary={`${completedMissions.length} / ${missions.length} complete`}
              defaultOpen={isFullAdventure}
              reducedMotion={reducedMotion}
            >
              <ul className="space-y-2">
                {missions.map((m) => {
                  const done = completedMissions.includes(m.id);
                  return (
                    <li
                      key={m.id}
                      className={`rounded-lg border px-3 py-2 text-xs space-y-0.5 ${
                        done
                          ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]'
                      }`}
                    >
                      <p className="font-semibold text-[var(--text-primary)]">
                        {done ? '✓ ' : '○ '}
                        {m.title}
                      </p>
                      <p className="text-[var(--text-secondary)]">{m.instruction}</p>
                    </li>
                  );
                })}
              </ul>
            </ExpandableSection>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
          <p className="text-xs text-[var(--text-muted)]">
            Complete all 5 interactive missions to earn the Explore construction badge.
          </p>
          <div className="flex flex-wrap gap-3">
            {allMissionsCompleted && !rewardClaimedBanner ? (
              <Button variant="primary" onClick={handleCompleteExplore} disabled={isSubmitting}>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{isSubmitting ? 'Saving...' : 'Complete Explore Stage (+75 XP)'}</span>
              </Button>
            ) : null}
            {rewardClaimedBanner ? (
              <Button variant="primary" onClick={onGoToPractice}>
                <span>Continue to Practice Mini-Games</span>
              </Button>
            ) : null}
          </div>
        </div>
      </Card>
    </div>
  );
};
