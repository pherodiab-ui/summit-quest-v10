import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Compass,
  RotateCcw,
  Sliders,
} from 'lucide-react';
import { CompletionExecutionOptions } from '../../algorithms/rewardEngine';
import {
  computeAngleBisectorTheoremSplit,
  computeInternalAngleBisector,
  computeTriangleAltitude,
  computeTriangleAreaFromCoordinates,
  computeTriangleMedian,
  computeTrianglePerpendicularBisector,
  pointToLineDistance,
  vecAdd,
  vecDistance,
  vecScale,
  vecSub,
} from '../../algorithms/specialLinesMath';
import {
  applyConstrainedVertexMove,
  computeTriangleMeasurements,
  TRIANGLE_CANVAS_BOUNDS,
} from '../../algorithms/triangleMath';
import {
  SPECIAL_LINES_PRESETS,
  STAGE4_EXPLORE_MISSIONS,
  STAGE5_EXPLORE_MISSIONS,
} from '../../constants/specialLinesContent';
import {
  ActivityCompletionEvent,
  ActivityCompletionOutcome,
  ActivitySessionRecord,
  Point2D,
  SpecialLineOverlaySpec,
  TriangleSideKey,
  TriangleVertexKey,
  TriangleVertices,
  WorldId,
} from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ExpandableSection } from '../ui/ExpandableSection';
import { ReadAloudButton } from '../ui/ReadAloudButton';
import { DifficultySelectorBar } from './DifficultySelectorBar';
import { SvgSpecialLinesDiagram } from './SvgSpecialLinesDiagram';

export interface ExploreSpecialLinesLabProps {
  profileId: string;
  worldId: WorldId;
  levelId: 'mm-04-altitudes-medians' | 'mm-05-bisectors';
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

type LabTabId =
  | 'altitude-lab'
  | 'median-lab'
  | 'angle-bisector-lab'
  | 'perp-bisector-lab'
  | 'comparison-lab';

function makeExploreId(levelId: 'mm-04-altitudes-medians' | 'mm-05-bisectors'): string {
  return levelId === 'mm-04-altitudes-medians'
    ? 'mm-04-explore-missions'
    : 'mm-05-explore-missions';
}

function makeEventId(profileId: string, activityId: string): string {
  return `evt-${profileId}-${activityId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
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

export const ExploreSpecialLinesLab: React.FC<ExploreSpecialLinesLabProps> = ({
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
  const activityId = makeExploreId(levelId);
  const missions = useMemo(
    () => (levelId === 'mm-04-altitudes-medians' ? STAGE4_EXPLORE_MISSIONS : STAGE5_EXPLORE_MISSIONS),
    [levelId]
  );

  const labTabs: { id: LabTabId; label: string; sub: string }[] =
    levelId === 'mm-04-altitudes-medians'
      ? [
          { id: 'altitude-lab', label: 'A. Altitude Lab', sub: 'Heights, External & Area' },
          { id: 'median-lab', label: 'B. Median Lab', sub: 'Midpoints & Equal Area' },
        ]
      : [
          { id: 'angle-bisector-lab', label: 'C. Angle Bisector Lab', sub: 'Equal ∠ & Distances' },
          { id: 'perp-bisector-lab', label: 'D. Perp. Bisector Lab', sub: 'Midpoint + Equidistance' },
          { id: 'comparison-lab', label: 'E. Comparison Lab', sub: 'Scalene vs Iso vs Equil' },
        ];

  const savedCustom = (existingSession?.customState ?? {}) as Record<string, unknown>;
  const defaultLab: LabTabId = labTabs[0].id;

  const [activeLab, setActiveLab] = useState<LabTabId>(
    labTabs.some((t) => t.id === savedCustom.activeLab)
      ? (savedCustom.activeLab as LabTabId)
      : defaultLab
  );
  const [vertices, setVertices] = useState<TriangleVertices>(
    isValidStoredVertices(savedCustom.vertices)
      ? savedCustom.vertices
      : levelId === 'mm-04-altitudes-medians'
      ? SPECIAL_LINES_PRESETS['rotated-acute']
      : SPECIAL_LINES_PRESETS['rotated-acute']
  );
  const [selectedVertex, setSelectedVertex] = useState<'a' | 'b' | 'c'>('a');
  const [activeLineVertex, setActiveLineVertex] = useState<TriangleVertexKey>(
    (savedCustom.activeLineVertex as TriangleVertexKey) ?? 'A'
  );
  const [activeSide, setActiveSide] = useState<TriangleSideKey>(
    (savedCustom.activeSide as TriangleSideKey) ?? 'BC'
  );

  // Lab-specific controls
  const [showAllAltitudes, setShowAllAltitudes] = useState<boolean>(
    Boolean(savedCustom.showAllAltitudes ?? false)
  );
  const [showAllMedians, setShowAllMedians] = useState<boolean>(
    Boolean(savedCustom.showAllMedians ?? false)
  );
  const [showAngleBisectorTheorem, setShowAngleBisectorTheorem] = useState<boolean>(
    Boolean(savedCustom.showAngleBisectorTheorem ?? false)
  );
  const [bisectorPointT, setBisectorPointT] = useState<number>(
    typeof savedCustom.bisectorPointT === 'number' ? savedCustom.bisectorPointT : 0.55
  );
  const [perpPointT, setPerpPointT] = useState<number>(
    typeof savedCustom.perpPointT === 'number' ? savedCustom.perpPointT : 0.72
  );
  const [comparePreset, setComparePreset] = useState<'scalene' | 'isosceles' | 'equilateral'>(
    (savedCustom.comparePreset as 'scalene' | 'isosceles' | 'equilateral') ?? 'scalene'
  );
  const [compareToggles, setCompareToggles] = useState<{
    altitude: boolean;
    median: boolean;
    angleBisector: boolean;
    perpBisector: boolean;
  }>(
    (savedCustom.compareToggles as {
      altitude: boolean;
      median: boolean;
      angleBisector: boolean;
      perpBisector: boolean;
    }) ?? {
      altitude: true,
      median: true,
      angleBisector: false,
      perpBisector: false,
    }
  );

  // Mission tracking helpers
  const [visitedAltVertices, setVisitedAltVertices] = useState<TriangleVertexKey[]>(
    Array.isArray(savedCustom.visitedAltVertices)
      ? (savedCustom.visitedAltVertices as TriangleVertexKey[])
      : [activeLineVertex]
  );
  const [visitedAngleVertices, setVisitedAngleVertices] = useState<TriangleVertexKey[]>(
    Array.isArray(savedCustom.visitedAngleVertices)
      ? (savedCustom.visitedAngleVertices as TriangleVertexKey[])
      : [activeLineVertex]
  );
  const [visitedCompareShapes, setVisitedCompareShapes] = useState<string[]>(
    Array.isArray(savedCustom.visitedCompareShapes)
      ? (savedCustom.visitedCompareShapes as string[])
      : [comparePreset]
  );
  const [slidBisectorP, setSlidBisectorP] = useState<boolean>(
    Boolean(savedCustom.slidBisectorP ?? false)
  );
  const [slidPerpP, setSlidPerpP] = useState<boolean>(Boolean(savedCustom.slidPerpP ?? false));
  const [movedMedianVertex, setMovedMedianVertex] = useState<boolean>(
    Boolean(savedCustom.movedMedianVertex ?? false)
  );

  const [completedMissions, setCompletedMissions] = useState<string[]>(
    existingSession?.completedMissionIds ?? []
  );
  const completedMissionsRef = useRef<string[]>(existingSession?.completedMissionIds ?? []);

  const [completionEventId] = useState<string>(
    existingSession?.completionEventId ?? makeEventId(profileId, activityId)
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

  useEffect(() => {
    completedMissionsRef.current = completedMissions;
  }, [completedMissions]);

  const buildCustomState = (): Record<string, unknown> => ({
    activeLab,
    vertices,
    activeLineVertex,
    activeSide,
    showAllAltitudes,
    showAllMedians,
    showAngleBisectorTheorem,
    bisectorPointT,
    perpPointT,
    comparePreset,
    compareToggles,
    visitedAltVertices,
    visitedAngleVertices,
    visitedCompareShapes,
    slidBisectorP,
    slidPerpP,
    movedMedianVertex,
  });

  const persistSession = async (
    nextCompleted: string[] = completedMissionsRef.current,
    nextStatus: ActivitySessionRecord['status'] = sessionStatus,
    customOverride?: Record<string, unknown>
  ) => {
    const record: ActivitySessionRecord = {
      compositeId: `${profileId}::${activityId}`,
      profileId,
      activityId,
      worldId,
      levelId,
      stageType: 'explore',
      currentStepIndex: nextCompleted.length,
      difficulty: 'beginner',
      questionIds: missions.map((m) => m.id),
      selectedAnswers: {},
      resultsByStep: Object.fromEntries(nextCompleted.map((id) => [id, true])),
      hintTiersUsed: {},
      attemptsByStep: {},
      completedMissionIds: nextCompleted,
      customState: customOverride ?? buildCustomState(),
      completionEventId,
      activityType: 'geometric-construction',
      status: nextStatus,
      startedAt,
      updatedAt: new Date().toISOString(),
    };
    await onSaveSession(record);
  };

  const unlockMissions = (ids: string[], customOverride?: Record<string, unknown>) => {
    const prev = completedMissionsRef.current;
    const next = Array.from(new Set([...prev, ...ids]));
    if (next.length !== prev.length) {
      completedMissionsRef.current = next;
      setCompletedMissions(next);
      void persistSession(next, sessionStatus, customOverride);
    }
  };

  const handleMoveVertex = (key: 'a' | 'b' | 'c', rawTarget: Point2D) => {
    const moved = applyConstrainedVertexMove(vertices, key, rawTarget, 'free');
    if (!moved) {
      setBoundaryNote('Keep vertices separated so the triangle stays non-flat.');
      return;
    }
    setBoundaryNote(null);
    setVertices(moved);

    if (levelId === 'mm-04-altitudes-medians') {
      const alt = computeTriangleAltitude(moved, activeLineVertex);
      const newly: string[] = [];
      if (activeLab === 'altitude-lab' && alt?.isExternal) {
        newly.push('s4-exp-01-obtuse-altitude');
      }
      if (activeLab === 'median-lab') {
        setMovedMedianVertex(true);
        newly.push('s4-exp-03-median-equal-area');
      }
      if (newly.length > 0) unlockMissions(newly);
    }
  };

  const nudgeVertex = (dx: number, dy: number) => {
    const pt = vertices[selectedVertex];
    handleMoveVertex(selectedVertex, { x: pt.x + dx, y: pt.y + dy });
  };

  // Compute active lab measurements
  const measurements = computeTriangleMeasurements(vertices);
  const coordArea = computeTriangleAreaFromCoordinates(vertices);
  const activeAlt = computeTriangleAltitude(vertices, activeLineVertex);
  const allAlts = (['A', 'B', 'C'] as TriangleVertexKey[]).map((vk) => ({
    vk,
    alt: computeTriangleAltitude(vertices, vk),
  }));
  const activeMed = computeTriangleMedian(vertices, activeLineVertex);
  const activeBis = computeInternalAngleBisector(vertices, activeLineVertex);
  const activePerp = computeTrianglePerpendicularBisector(vertices, activeSide);

  // Angle bisector equidistance point coordinates
  const bisTestPoint = activeBis
    ? vecAdd(
        activeBis.vertex,
        vecScale(vecSub(activeBis.intersectionPoint, activeBis.vertex), bisectorPointT)
      )
    : null;
  const bisDist1 =
    activeBis && bisTestPoint
      ? pointToLineDistance(bisTestPoint, activeBis.vertex, activeBis.adj1) / 25
      : 0;
  const bisDist2 =
    activeBis && bisTestPoint
      ? pointToLineDistance(bisTestPoint, activeBis.vertex, activeBis.adj2) / 25
      : 0;
  const bisTheoremSplit = activeBis
    ? computeAngleBisectorTheoremSplit(
        activeBis.adj1Units,
        activeBis.adj2Units,
        activeBis.oppSeg1Units + activeBis.oppSeg2Units
      )
    : null;

  // Perp bisector equidistance point coordinates
  const perpTestPoint = activePerp
    ? vecAdd(
        activePerp.lineStart,
        vecScale(vecSub(activePerp.lineEnd, activePerp.lineStart), perpPointT)
      )
    : null;
  const perpDist1 = activePerp && perpTestPoint ? vecDistance(perpTestPoint, activePerp.p1) / 25 : 0;
  const perpDist2 = activePerp && perpTestPoint ? vecDistance(perpTestPoint, activePerp.p2) / 25 : 0;

  // Build overlays for active diagram
  const overlays: SpecialLineOverlaySpec[] = useMemo(() => {
    if (activeLab === 'altitude-lab') {
      if (showAllAltitudes) {
        return (['A', 'B', 'C'] as TriangleVertexKey[]).map((vk) => ({
          id: `exp-alt-${vk}`,
          kind: 'altitude',
          vertexKey: vk,
          label: vk === activeLineVertex ? `h(${vk})` : undefined,
          showRightAngleBox: true,
          showExtensionLine: true,
        }));
      }
      return [
        {
          id: `exp-alt-single-${activeLineVertex}`,
          kind: 'altitude',
          vertexKey: activeLineVertex,
          label: `Altitude from ${activeLineVertex}`,
          showRightAngleBox: true,
          showExtensionLine: true,
          showDistanceLabel: true,
        },
      ];
    }

    if (activeLab === 'median-lab') {
      if (showAllMedians) {
        return (['A', 'B', 'C'] as TriangleVertexKey[]).map((vk) => ({
          id: `exp-med-${vk}`,
          kind: 'median',
          vertexKey: vk,
          showMidpointTicks: vk === activeLineVertex,
        }));
      }
      return [
        {
          id: `exp-med-single-${activeLineVertex}`,
          kind: 'median',
          vertexKey: activeLineVertex,
          label: `Median from ${activeLineVertex}`,
          showMidpointTicks: true,
        },
      ];
    }

    if (activeLab === 'angle-bisector-lab') {
      return [
        {
          id: `exp-ab-${activeLineVertex}`,
          kind: 'angle-bisector',
          vertexKey: activeLineVertex,
          label: `Bisector of ∠${activeLineVertex}`,
          showAngleArcs: true,
          testPointT: bisectorPointT,
          showEquidistantSegments: true,
        },
      ];
    }

    if (activeLab === 'perp-bisector-lab') {
      return [
        {
          id: `exp-pb-${activeSide}`,
          kind: 'perpendicular-bisector',
          sideKey: activeSide,
          label: `Perp. Bisector of ${activeSide}`,
          showMidpointTicks: true,
          showRightAngleBox: true,
          testPointT: perpPointT,
          showEquidistantSegments: true,
        },
      ];
    }

    // comparison-lab
    const list: SpecialLineOverlaySpec[] = [];
    if (compareToggles.altitude) {
      list.push({
        id: 'cmp-alt',
        kind: 'altitude',
        vertexKey: 'A',
        label: 'Alt',
        showRightAngleBox: true,
        showExtensionLine: true,
      });
    }
    if (compareToggles.median) {
      list.push({
        id: 'cmp-med',
        kind: 'median',
        vertexKey: 'A',
        label: 'Med',
        showMidpointTicks: true,
      });
    }
    if (compareToggles.angleBisector) {
      list.push({
        id: 'cmp-ab',
        kind: 'angle-bisector',
        vertexKey: 'A',
        label: 'AngBis',
        showAngleArcs: true,
      });
    }
    if (compareToggles.perpBisector) {
      list.push({
        id: 'cmp-pb',
        kind: 'perpendicular-bisector',
        sideKey: 'BC',
        label: 'PerpBis',
        showRightAngleBox: true,
        showMidpointTicks: true,
      });
    }
    return list;
  }, [
    activeLab,
    activeLineVertex,
    activeSide,
    bisectorPointT,
    perpPointT,
    showAllAltitudes,
    showAllMedians,
    compareToggles,
  ]);

  const allMissionsCompleted = completedMissions.length >= missions.length;
  const nextMission = missions.find((m) => !completedMissions.includes(m.id));

  const handleCompleteExplore = async () => {
    if (!allMissionsCompleted || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await onCompleteActivity({
        completionEventId,
        profileId,
        worldId,
        levelId,
        activityId,
        conceptId:
          levelId === 'mm-04-altitudes-medians' ? 'altitudes' : 'special-lines-comparison',
        activityType: 'geometric-construction',
        difficulty: 1,
        correctAnswers: missions.length,
        incorrectAnswers: 0,
        attempts: 1,
        status: 'completed',
        completedAt: new Date().toISOString(),
      });
      setSessionStatus('completed');
      setRewardClaimedBanner(true);
      await persistSession(completedMissionsRef.current, 'completed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <DifficultySelectorBar
        difficulty="beginner"
        stepLabel={`Interactive Labs · ${completedMissions.length} / ${missions.length} Missions Verified`}
        onPauseAndSave={async () => {
          setSessionStatus('paused');
          await persistSession(completedMissionsRef.current, 'paused');
          setPauseMessage('Explore lab vertices and missions saved.');
        }}
        pauseStatusMessage={pauseMessage}
      />

      {/* Lab Switcher */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {labTabs.map((tab) => {
          const active = tab.id === activeLab;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveLab(tab.id);
                setPauseMessage(null);
              }}
              className={`min-h-[54px] rounded-xl border px-4 py-2 text-left transition-colors cursor-pointer ${
                active
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
              }`}
            >
              <p className="text-sm font-bold">{tab.label}</p>
              <p className="text-xs text-[var(--text-secondary)]">{tab.sub}</p>
            </button>
          );
        })}
      </div>

      <Card padding="lg" className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Compass className="h-5 w-5 text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 className="text-xl font-bold text-[var(--text-primary)]">
              {labTabs.find((t) => t.id === activeLab)?.label}
            </h2>
          </div>

          <ReadAloudButton
            text={`Interactive ${labTabs.find((t) => t.id === activeLab)?.label}. Drag vertices A, B, or C or use the coordinate controls below to explore special triangle lines.`}
            enabled={ttsEnabled}
            rate={ttsRate}
            label="Read Lab Guide"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive SVG + Vertex Accessibility Controls */}
          <div className="lg:col-span-7 space-y-3">
            <div
              tabIndex={0}
              aria-label="Explore special triangle lines SVG canvas. Drag vertices A, B, or C or use arrow keys to nudge."
              onKeyDown={(e) => {
                const step = e.shiftKey ? 12 : 4;
                if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  nudgeVertex(0, -step);
                } else if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  nudgeVertex(0, step);
                } else if (e.key === 'ArrowLeft') {
                  e.preventDefault();
                  nudgeVertex(-step, 0);
                } else if (e.key === 'ArrowRight') {
                  e.preventDefault();
                  nudgeVertex(step, 0);
                }
              }}
              className="focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] rounded-xl"
            >
              <SvgSpecialLinesDiagram
                spec={{
                  vertices,
                  overlays,
                  showVertexLabels: true,
                  showSideLengths: activeLab === 'altitude-lab' || activeLab === 'median-lab',
                  showAngles: activeLab === 'angle-bisector-lab' || activeLab === 'altitude-lab',
                  showEqualSideTicks:
                    activeLab === 'comparison-lab' && comparePreset === 'isosceles'
                      ? ['ab', 'ca']
                      : activeLab === 'comparison-lab' && comparePreset === 'equilateral'
                      ? ['ab', 'bc', 'ca']
                      : undefined,
                }}
                interactiveVertices
                selectedVertex={selectedVertex}
                onSelectVertex={setSelectedVertex}
                onMoveVertex={handleMoveVertex}
              />
            </div>

            {boundaryNote ? (
              <p role="status" className="text-xs font-medium text-amber-700 dark:text-amber-300">
                {boundaryNote}
              </p>
            ) : null}

            {/* Presets & Keyboard/Slider Nudge */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  Triangle Presets &amp; Keyboard Nudge
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setVertices(SPECIAL_LINES_PRESETS['rotated-acute']);
                      setBoundaryNote(null);
                    }}
                  >
                    <span>Acute</span>
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setVertices(SPECIAL_LINES_PRESETS['right-6-8-10']);
                      setBoundaryNote(null);
                    }}
                  >
                    <span>Right</span>
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setVertices(SPECIAL_LINES_PRESETS['obtuse-external']);
                      setBoundaryNote(null);
                      if (activeLab === 'altitude-lab' && activeLineVertex === 'A') {
                        unlockMissions(['s4-exp-01-obtuse-altitude']);
                      }
                    }}
                  >
                    <span>Obtuse</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setVertices(SPECIAL_LINES_PRESETS['rotated-acute']);
                      setBoundaryNote(null);
                    }}
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </Button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-1.5" role="group" aria-label="Select vertex to move">
                  {(['a', 'b', 'c'] as const).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setSelectedVertex(k)}
                      className={`min-h-[34px] min-w-[36px] rounded-lg border text-xs font-bold cursor-pointer ${
                        selectedVertex === k
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                      }`}
                    >
                      {k.toUpperCase()}
                    </button>
                  ))}
                </div>
                <div className="flex gap-1.5">
                  <Button variant="secondary" size="sm" aria-label="Nudge left" onClick={() => nudgeVertex(-6, 0)}>
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                  <Button variant="secondary" size="sm" aria-label="Nudge up" onClick={() => nudgeVertex(0, -6)}>
                    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                  <Button variant="secondary" size="sm" aria-label="Nudge down" onClick={() => nudgeVertex(0, 6)}>
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                  <Button variant="secondary" size="sm" aria-label="Nudge right" onClick={() => nudgeVertex(6, 0)}>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="exp-sl-vx" className="block text-[11px] text-[var(--text-muted)]">
                    Vertex {selectedVertex.toUpperCase()} X ({Math.round(vertices[selectedVertex].x)})
                  </label>
                  <input
                    id="exp-sl-vx"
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
                </div>
                <div>
                  <label htmlFor="exp-sl-vy" className="block text-[11px] text-[var(--text-muted)]">
                    Vertex {selectedVertex.toUpperCase()} Y ({Math.round(vertices[selectedVertex].y)})
                  </label>
                  <input
                    id="exp-sl-vy"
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
                </div>
              </div>
            </div>
          </div>

          {/* Lab-Specific Controls & Live Readouts */}
          <div className="lg:col-span-5 space-y-4">
            {activeLab === 'altitude-lab' && activeAlt ? (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                    Switch Altitude Vertex
                  </span>
                  <div className="flex gap-1.5">
                    {(['A', 'B', 'C'] as TriangleVertexKey[]).map((vk) => (
                      <button
                        key={vk}
                        type="button"
                        onClick={() => {
                          setActiveLineVertex(vk);
                          const nextVisited = Array.from(new Set([...visitedAltVertices, vk]));
                          setVisitedAltVertices(nextVisited);
                          const alt = computeTriangleAltitude(vertices, vk);
                          const toUnlock: string[] = [];
                          if (nextVisited.length >= 2) toUnlock.push('s4-exp-02-switch-bases-area');
                          if (alt?.isExternal) toUnlock.push('s4-exp-01-obtuse-altitude');
                          if (toUnlock.length > 0) unlockMissions(toUnlock);
                        }}
                        className={`min-h-[36px] px-3 rounded-lg border text-xs font-bold cursor-pointer ${
                          activeLineVertex === vk
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                        }`}
                      >
                        From {vk}
                      </button>
                    ))}
                  </div>
                </div>

                <Button
                  variant={showAllAltitudes ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => setShowAllAltitudes((v) => !v)}
                >
                  <span>{showAllAltitudes ? 'Showing All 3 Altitudes' : 'Show All 3 Altitudes'}</span>
                </Button>

                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 font-mono-tabular text-xs space-y-1">
                  <p>
                    Status:{' '}
                    <strong className="text-[var(--accent-primary)]">
                      {activeAlt.isExternal
                        ? 'External Altitude (dashed extension)'
                        : activeAlt.coincidesWithSide
                        ? `Coincides with right-triangle leg (${activeLineVertex}${activeAlt.coincidingVertex})`
                        : 'Internal Altitude'}
                    </strong>
                  </p>
                  <p>
                    Active Base {activeAlt.oppositeSideKey} = {activeAlt.baseUnits.toFixed(2)} u · Height h ={' '}
                    {activeAlt.heightUnits.toFixed(2)} u
                  </p>
                  <p className="text-emerald-700 dark:text-emerald-300 font-bold">
                    Area = ({activeAlt.baseUnits.toFixed(2)} × {activeAlt.heightUnits.toFixed(2)}) / 2 ={' '}
                    {activeAlt.areaUnits2.toFixed(2)} u²
                  </p>
                </div>

                <div className="space-y-1 text-xs font-mono-tabular text-[var(--text-secondary)]">
                  <p className="font-semibold text-[var(--text-primary)]">All 3 Base × Height Checks:</p>
                  {allAlts.map(({ vk, alt }) =>
                    alt ? (
                      <p key={vk}>
                        Base {alt.oppositeSideKey} ({alt.baseUnits.toFixed(2)}) × h({vk}) (
                        {alt.heightUnits.toFixed(2)}) / 2 ={' '}
                        <strong className="text-[var(--text-primary)]">
                          {alt.areaUnits2.toFixed(2)} u²
                        </strong>
                      </p>
                    ) : null
                  )}
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Coordinate Area: {coordArea.areaUnits2.toFixed(2)} u² ({measurements.combinedLabel})
                  </p>
                </div>
              </div>
            ) : null}

            {activeLab === 'median-lab' && activeMed ? (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                    Select Median Vertex
                  </span>
                  <div className="flex gap-1.5">
                    {(['A', 'B', 'C'] as TriangleVertexKey[]).map((vk) => (
                      <button
                        key={vk}
                        type="button"
                        onClick={() => setActiveLineVertex(vk)}
                        className={`min-h-[36px] px-3 rounded-lg border text-xs font-bold cursor-pointer ${
                          activeLineVertex === vk
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                        }`}
                      >
                        From {vk}
                      </button>
                    ))}
                  </div>
                </div>

                <Button
                  variant={showAllMedians ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => {
                    const next = !showAllMedians;
                    setShowAllMedians(next);
                    if (next) unlockMissions(['s4-exp-04-toggle-three-medians']);
                  }}
                >
                  <span>{showAllMedians ? 'Showing All 3 Medians' : 'Show All 3 Medians'}</span>
                </Button>

                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 font-mono-tabular text-xs space-y-1">
                  <p>
                    Opposite Side {activeMed.oppositeSideKey} Midpoint M splits side into:
                  </p>
                  <p className="font-bold text-[var(--accent-primary)]">
                    Half 1 = {activeMed.halfSide1Units.toFixed(2)} u · Half 2 ={' '}
                    {activeMed.halfSide2Units.toFixed(2)} u (Equal!)
                  </p>
                  <p>
                    Sub-Triangle 1 Area = {activeMed.subTriangle1AreaUnits2.toFixed(2)} u²
                  </p>
                  <p>
                    Sub-Triangle 2 Area = {activeMed.subTriangle2AreaUnits2.toFixed(2)} u²
                  </p>
                  <p className="text-emerald-700 dark:text-emerald-300 font-bold">
                    Both Equal Half Total Area ({activeMed.totalAreaUnits2.toFixed(2)} u² ÷ 2)!
                  </p>
                </div>
              </div>
            ) : null}

            {activeLab === 'angle-bisector-lab' && activeBis ? (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                    Bisect Angle
                  </span>
                  <div className="flex gap-1.5">
                    {(['A', 'B', 'C'] as TriangleVertexKey[]).map((vk) => (
                      <button
                        key={vk}
                        type="button"
                        onClick={() => {
                          setActiveLineVertex(vk);
                          const nextV = Array.from(new Set([...visitedAngleVertices, vk]));
                          setVisitedAngleVertices(nextV);
                          if (nextV.length >= 2 && showAngleBisectorTheorem) {
                            unlockMissions(['s5-exp-02-angle-bisector-theorem']);
                          }
                        }}
                        className={`min-h-[36px] px-3 rounded-lg border text-xs font-bold cursor-pointer ${
                          activeLineVertex === vk
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                        }`}
                      >
                        ∠{vk}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="bis-point-slider" className="block text-xs text-[var(--text-secondary)]">
                    Slide Point P along Bisector ({Math.round(bisectorPointT * 100)}%)
                  </label>
                  <input
                    id="bis-point-slider"
                    type="range"
                    min={20}
                    max={85}
                    value={Math.round(bisectorPointT * 100)}
                    onChange={(e) => {
                      setBisectorPointT(Number(e.target.value) / 100);
                      setSlidBisectorP(true);
                      unlockMissions(['s5-exp-01-angle-bisector-dist']);
                    }}
                    className="w-full accent-[var(--accent-primary)] min-h-[36px]"
                  />
                </div>

                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 font-mono-tabular text-xs space-y-1">
                  <p>
                    ∠{activeLineVertex} = {activeBis.totalAngleDeg.toFixed(1)}° → Split into{' '}
                    <strong className="text-[var(--accent-primary)]">
                      {activeBis.halfAngleDeg.toFixed(1)}° + {activeBis.halfAngleDeg.toFixed(1)}°
                    </strong>
                  </p>
                  <p className="text-emerald-700 dark:text-emerald-300 font-bold">
                    90° Distances from P: {bisDist1.toFixed(2)} u and {bisDist2.toFixed(2)} u (Equal!)
                  </p>
                </div>

                <Button
                  variant={showAngleBisectorTheorem ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => {
                    const next = !showAngleBisectorTheorem;
                    setShowAngleBisectorTheorem(next);
                    if (next && visitedAngleVertices.length >= 2) {
                      unlockMissions(['s5-exp-02-angle-bisector-theorem']);
                    }
                  }}
                >
                  <Sliders className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {showAngleBisectorTheorem
                      ? 'Hide Angle Bisector Theorem'
                      : 'Show Angle Bisector Theorem (Extension)'}
                  </span>
                </Button>

                {showAngleBisectorTheorem && bisTheoremSplit ? (
                  <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 font-mono-tabular text-xs space-y-1">
                    <p className="font-semibold text-[var(--text-primary)]">
                      Angle Bisector Theorem Ratio:
                    </p>
                    <p>
                      Adj Sides: {activeBis.adj1Units.toFixed(2)} / {activeBis.adj2Units.toFixed(2)} ={' '}
                      {(activeBis.adj1Units / Math.max(0.01, activeBis.adj2Units)).toFixed(2)}
                    </p>
                    <p>
                      Opp Segments: {bisTheoremSplit.segNearSide1.toFixed(2)} /{' '}
                      {bisTheoremSplit.segNearSide2.toFixed(2)} ={' '}
                      {(
                        bisTheoremSplit.segNearSide1 /
                        Math.max(0.01, bisTheoremSplit.segNearSide2)
                      ).toFixed(2)}
                    </p>
                  </div>
                ) : null}
              </div>
            ) : null}

            {activeLab === 'perp-bisector-lab' && activePerp ? (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                    Select Triangle Side
                  </span>
                  <div className="flex gap-1.5">
                    {(['AB', 'BC', 'CA'] as TriangleSideKey[]).map((sk) => (
                      <button
                        key={sk}
                        type="button"
                        onClick={() => setActiveSide(sk)}
                        className={`min-h-[36px] px-3 rounded-lg border text-xs font-bold cursor-pointer ${
                          activeSide === sk
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                        }`}
                      >
                        Side {sk}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="pb-point-slider" className="block text-xs text-[var(--text-secondary)]">
                    Move Point P along Perpendicular Bisector ({Math.round(perpPointT * 100)}%)
                  </label>
                  <input
                    id="pb-point-slider"
                    type="range"
                    min={15}
                    max={85}
                    value={Math.round(perpPointT * 100)}
                    onChange={(e) => {
                      setPerpPointT(Number(e.target.value) / 100);
                      setSlidPerpP(true);
                      if (!activePerp.passesThroughOppositeVertex) {
                        unlockMissions(['s5-exp-03-perp-bisector-miss']);
                      }
                    }}
                    className="w-full accent-[var(--accent-primary)] min-h-[36px]"
                  />
                </div>

                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 font-mono-tabular text-xs space-y-1">
                  <p>
                    Side {activeSide} = {activePerp.sideLengthUnits.toFixed(2)} u (Halves:{' '}
                    {activePerp.halfSideUnits.toFixed(2)} u + {activePerp.halfSideUnits.toFixed(2)} u)
                  </p>
                  <p className="text-emerald-700 dark:text-emerald-300 font-bold">
                    d(P, {activeSide[0]}) = {perpDist1.toFixed(2)} u · d(P, {activeSide[1]}) ={' '}
                    {perpDist2.toFixed(2)} u (Equal!)
                  </p>
                  <p className="text-[var(--text-secondary)]">
                    {activePerp.passesThroughOppositeVertex
                      ? 'Passes through the opposite vertex because both adjacent sides are equal.'
                      : 'Notice: It does NOT pass through the opposite vertex in this triangle!'}
                  </p>
                </div>
              </div>
            ) : null}

            {activeLab === 'comparison-lab' ? (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                  Compare Triangle Type
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'scalene', label: 'Scalene', v: SPECIAL_LINES_PRESETS['rotated-acute'] },
                      { id: 'isosceles', label: 'Isosceles (AB=AC)', v: SPECIAL_LINES_PRESETS.isosceles },
                      { id: 'equilateral', label: 'Equilateral', v: SPECIAL_LINES_PRESETS.equilateral },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setComparePreset(item.id);
                        setVertices(item.v);
                        const nextShapes = Array.from(new Set([...visitedCompareShapes, item.id]));
                        setVisitedCompareShapes(nextShapes);
                        const toUnlock: string[] = [];
                        if (nextShapes.includes('scalene') && nextShapes.includes('isosceles')) {
                          toUnlock.push('s5-exp-04-compare-scalene-iso');
                        }
                        const toggleCount = Object.values(compareToggles).filter(Boolean).length;
                        if (item.id === 'equilateral' && toggleCount >= 2) {
                          toUnlock.push('s5-exp-05-compare-equilateral');
                        }
                        if (toUnlock.length > 0) unlockMissions(toUnlock);
                      }}
                      className={`min-h-[36px] px-3 rounded-lg border text-xs font-bold cursor-pointer ${
                        comparePreset === item.id
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] pt-1">
                  Toggle Constructions (Vertex A / Base BC)
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { key: 'altitude', label: 'Altitude (solid, 90°)' },
                      { key: 'median', label: 'Median (dashed, |)' },
                      { key: 'angleBisector', label: 'Angle Bisector (dotted)' },
                      { key: 'perpBisector', label: 'Perp. Bisector (|| + ∟)' },
                    ] as const
                  ).map((item) => {
                    const active = compareToggles[item.key];
                    return (
                      <button
                        key={item.key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          const next = { ...compareToggles, [item.key]: !active };
                          setCompareToggles(next);
                          const count = Object.values(next).filter(Boolean).length;
                          if (comparePreset === 'equilateral' && count >= 2) {
                            unlockMissions(['s5-exp-05-compare-equilateral']);
                          }
                        }}
                        className={`min-h-[38px] rounded-lg border px-2.5 py-1.5 text-left text-xs font-semibold cursor-pointer ${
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
                <p className="text-xs text-[var(--text-secondary)]">
                  {comparePreset === 'scalene'
                    ? 'Scalene: All four special lines are completely distinct.'
                    : comparePreset === 'isosceles'
                    ? 'Isosceles (AB = AC): All 4 lines from A / BC coincide along one symmetry line!'
                    : 'Equilateral: All 4 lines coincide from EVERY vertex and side.'}
                </p>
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

            {/* Guided Missions Checklist */}
            <ExpandableSection
              title="Special Lines Missions Checklist"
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

        {/* Completion Action */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
          <p className="text-xs text-[var(--text-muted)]">
            Explore missions build intuition with live measurements—no XP deductions ever apply.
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
