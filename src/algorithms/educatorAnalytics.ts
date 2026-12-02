import {
  buildManageableRevisionQueue,
  diffWholeDaysBetween,
  PrioritizedRevisionEntry,
} from './adaptiveDifficulty';
import {
  getMasteryBandMeta,
  resolveConceptStatusBand,
} from './conceptMasteryEngine';
import {
  getOverallCurriculumStats,
  getWorldCompletionStats,
  isNodeUnlocked,
} from './curriculum';
import { getActiveMisconceptions } from './misconceptionEngine';
import { buildPersonalizedRecommendations } from './recommendationEngine';
import { isStageRendererRegistered } from '../components/activities/stageRegistry';
import {
  ALL_UNIVERSE_CONCEPT_IDS,
  getConceptDefinition,
  getConceptsByLevelId,
  isRegisteredConceptId,
  MISCONCEPTION_DEFINITIONS,
} from '../constants/conceptRegistry';
import { getStagesForLevel } from '../constants/levelStages';
import { WORLDS } from '../constants/worlds';
import type { StudentWorkspaceSnapshot } from '../storage/studentRepository';
import type {
  ActivitySessionRecord,
  ConceptPerformanceRecord,
  DifficultyTier,
} from '../types/activity';
import type {
  LearningRecommendation,
  MasteryClassificationBand,
  MisconceptionId,
  PerformanceEvidenceEvent,
  RevisionSessionMode,
  RevisionSessionSize,
} from '../types/adaptive';
import type { LearningHistoryEntry, RevisionQueueItem } from '../types/progression';
import type { EducationalConceptId } from '../types/supportive';
import type { LearningStageType, LevelNodeDefinition, WorldId } from '../types/world';

export type EducatorTimeWindow = '7d' | '30d' | 'all';
export type EducatorWorldFilter = WorldId | 'all';

export interface AccuracyMetricSummary {
  correctCount: number;
  totalCount: number;
  accuracyPercent: number | null;
  denominatorLabel: string;
}

export interface EducatorEvidenceBreakdown {
  independentCorrectCount: number;
  assistedCorrectCount: number;
  incorrectCount: number;
  workedSolutionCount: number;
  isUnfinishedSession: boolean;
  accuracyPercent: number | null;
  summaryText: string;
}

export interface EducatorHistoryItem {
  id: string;
  source: 'learning-history' | 'performance-event' | 'activity-session';
  worldId: WorldId;
  worldName: string;
  levelId: string;
  stageTitle: string;
  activityTitle: string;
  dateIso: string;
  difficulty: DifficultyTier | 'mixed' | 'unspecified';
  completionStatus: 'completed' | 'paused' | 'in_progress' | 'submitted';
  concepts: { conceptId: EducationalConceptId; displayName: string }[];
  evidenceBreakdown: EducatorEvidenceBreakdown;
}

export interface StudentOverviewSummary {
  completedActivitiesCount: number;
  completedStagesCount: number;
  totalStagesCount: number;
  stageCompletionPercent: number;
  completedWorldsCount: number;
  totalWorldsCount: number;
  totalConceptsCount: number;
  conceptsPracticedCount: number;
  conceptsMasteredCount: number;
  conceptsProficientCount: number;
  conceptsDevelopingCount: number;
  conceptsNeedsPracticeCount: number;
  conceptsUnassessedCount: number;
  independentAccuracy: AccuracyMetricSummary;
  assistedAccuracy: AccuracyMetricSummary;
  workedSolutionCount: number;
  unfinishedSessionsCount: number;
  recentActivities: EducatorHistoryItem[];
  recommendedRevisionsCount: number;
  dueRevisionsCount: number;
}

export interface WorldProgressSummary {
  worldId: WorldId;
  worldName: string;
  category: string;
  focusDomain: string;
  isPrimaryWorld: boolean;
  completedStages: number;
  availableStages: number;
  inProgressStages: number;
  lockedStages: number;
  totalStages: number;
  curriculumCompletionPercent: number;
  practicedConceptsCount: number;
  totalConceptsCount: number;
  masteredConceptsCount: number;
  proficientConceptsCount: number;
  developingConceptsCount: number;
  needsPracticeConceptsCount: number;
  unassessedConceptsCount: number;
  starsEarned: number;
  maxStars: number;
  recommendations: LearningRecommendation[];
}

export interface ConceptMasterySummaryItem {
  conceptId: EducationalConceptId;
  displayName: string;
  shortDescription: string;
  worldId: WorldId;
  worldName: string;
  levelId: string;
  stageNumber: number;
  stageTitle: string;
  masteryBand: MasteryClassificationBand;
  masteryBandLabel: string;
  masteryPercent: number | null;
  confidencePercent: number | null;
  evidenceCount: number;
  independentSuccessCount: number;
  assistedSuccessCount: number;
  incorrectCount: number;
  lastPracticedAt: string | null;
  nextRecommendedReviewAt: string | null;
  revisionIntervalDays: number | null;
  isRevisionDue: boolean;
  activeMisconceptions: MisconceptionId[];
  recommendedDifficulty: DifficultyTier;
  availableActivities: {
    stageType: LearningStageType;
    label: string;
    isUnlocked: boolean;
    isImplemented: boolean;
  }[];
}

export interface PerformanceTrendsSummary {
  window: EducatorTimeWindow;
  worldFilter: EducatorWorldFilter;
  referenceDateIso: string;
  completedActivitiesSeries: { date: string; count: number }[];
  independentAccuracySeries: {
    date: string;
    correct: number;
    total: number;
    accuracyPercent: number | null;
  }[];
  assistedOutcomesSeries: {
    date: string;
    assistedCorrect: number;
    assistedTotal: number;
    workedSolutionCount: number;
    accuracyPercent: number | null;
  }[];
  revisionPerformance: {
    sampleCount: number;
    averagePercent: number | null;
    eventCorrect: number;
    eventTotal: number;
    eventAccuracyPercent: number | null;
    denominatorLabel: string;
  };
  difficultyProgression: {
    tier: DifficultyTier;
    sampleCount: number;
    independentSampleCount: number;
    independentAccuracyPercent: number | null;
    overallAccuracyPercent: number | null;
  }[];
  worldParticipation: {
    worldId: WorldId;
    worldName: string;
    completedActivities: number;
    evidenceEvents: number;
    independentTotal: number;
    independentAccuracyPercent: number | null;
    assistedTotal: number;
  }[];
  historicalMasteryChanges: {
    conceptId: EducationalConceptId;
    conceptName: string;
    worldId: WorldId;
    eventCount: number;
    earliestAt: string;
    latestAt: string;
    initialAccuracyPercent: number;
    latestMasteryPercent: number;
    deltaFromInitial: number;
    points: { date: string; cumulativeAccuracyPercent: number; sampleCount: number }[];
  }[];
  totalEvidenceSampleCount: number;
  denominators: {
    independent: string;
    assisted: string;
    revision: string;
    difficulty: string;
    historicalMastery: string;
  };
}

export interface RevisionInsightsSummary {
  dueItems: PrioritizedRevisionEntry[];
  upcomingItems: PrioritizedRevisionEntry[];
  recentlyReviewed: {
    item: RevisionQueueItem;
    worldName: string;
    conceptName: string;
    latestPerformancePercent: number | null;
  }[];
  revisionPerformanceSummary: {
    reviewedItemsCount: number;
    revisionEventsCount: number;
    revisionAccuracyPercent: number | null;
    recentAverageScore: number | null;
  };
  manageableSessions: {
    label: string;
    mode: RevisionSessionMode;
    size: RevisionSessionSize;
    worldFilter: WorldId | 'all';
    targetConceptId?: EducationalConceptId;
    itemCount: number;
    estimatedMinutes: number;
    description: string;
  }[];
}

export interface EducatorRecommendationItem {
  id: string;
  kind: LearningRecommendation['kind'];
  conceptId?: EducationalConceptId;
  conceptName: string;
  worldId: WorldId;
  worldName: string;
  levelId: string;
  stageType: LearningStageType | 'revision-camp';
  revisionMode?: RevisionSessionMode;
  title: string;
  reason: string;
  suggestedActivity: string;
  difficulty: DifficultyTier;
  teachingStrategy: string;
  available: boolean;
  estimatedMinutes: number;
}

export interface PrintableStudentReportData {
  studentNickname: string;
  gradeLevel: number;
  reportingPeriodLabel: string;
  generatedAtIso: string;
  overview: StudentOverviewSummary;
  worldProgress: WorldProgressSummary[];
  demonstratedStrengths: ConceptMasterySummaryItem[];
  conceptsRequiringPractice: ConceptMasterySummaryItem[];
  unassessedConceptsCount: number;
  revisionRecommendations: PrioritizedRevisionEntry[];
  accessibilityPreferences: { label: string; value: string }[];
  suggestedNextSteps: EducatorRecommendationItem[];
  nonDiagnosticNotice: string;
}

const WORLD_NAME_MAP: Record<WorldId, string> = Object.fromEntries(
  WORLDS.map((w) => [w.id, w.name])
) as Record<WorldId, string>;

const ALL_WORLD_NODES: LevelNodeDefinition[] = WORLDS.flatMap((w) => w.nodes);
const NODE_BY_ID: Record<string, LevelNodeDefinition> = Object.fromEntries(
  ALL_WORLD_NODES.map((n) => [n.id, n])
);

function getWorldName(worldId: WorldId): string {
  return WORLD_NAME_MAP[worldId] ?? worldId;
}

function getStageTitle(levelId: string): string {
  return NODE_BY_ID[levelId]?.title ?? levelId;
}

function toUtcDateKey(isoString: string): string | null {
  const ms = Date.parse(isoString);
  if (Number.isNaN(ms)) return null;
  return new Date(ms).toISOString().slice(0, 10);
}

export function isWithinTimeWindow(
  isoString: string,
  window: EducatorTimeWindow,
  referenceDateIso: string
): boolean {
  if (window === 'all') return true;
  const dateMs = Date.parse(isoString);
  const refMs = Date.parse(referenceDateIso);
  if (Number.isNaN(dateMs) || Number.isNaN(refMs)) return false;
  const daysBack = diffWholeDaysBetween(isoString, referenceDateIso);
  const maxSpan = window === '7d' ? 6 : 29;
  return daysBack >= 0 && daysBack <= maxSpan;
}

function filterEvents(
  events: PerformanceEvidenceEvent[] | undefined,
  window: EducatorTimeWindow,
  worldFilter: EducatorWorldFilter,
  referenceDateIso: string
): PerformanceEvidenceEvent[] {
  return (events ?? []).filter((e) => {
    if (e.isPausedOrAbandoned) return false;
    if (worldFilter !== 'all' && e.worldId !== worldFilter) return false;
    return isWithinTimeWindow(e.recordedAt, window, referenceDateIso);
  });
}

function isIndependentAttempt(event: PerformanceEvidenceEvent): boolean {
  return !event.isPausedOrAbandoned && event.hintsUsed === 0 && !event.viewedWorkedSolution;
}

function isAssistedAttempt(event: PerformanceEvidenceEvent): boolean {
  return !event.isPausedOrAbandoned && (event.hintsUsed > 0 || event.viewedWorkedSolution);
}

function computeAccuracyFromEvents(
  events: PerformanceEvidenceEvent[],
  conceptMastery?: Record<string, ConceptPerformanceRecord>
): {
  independent: AccuracyMetricSummary;
  assisted: AccuracyMetricSummary;
  workedSolutionCount: number;
} {
  const validEvents = events.filter((e) => !e.isPausedOrAbandoned);
  const indepEvents = validEvents.filter(isIndependentAttempt);
  const assistedEvents = validEvents.filter(isAssistedAttempt);
  const workedSolutionCount = validEvents.filter((e) => e.viewedWorkedSolution).length;

  if (validEvents.length > 0) {
    const indepCorrect = indepEvents.filter(
      (e) => e.isIndependentlyDemonstrated || e.finalCorrect
    ).length;
    const assistedCorrect = assistedEvents.filter(
      (e) => e.finalCorrect && !e.viewedWorkedSolution
    ).length;
    const assistedDenominator = assistedEvents.filter((e) => !e.viewedWorkedSolution).length;

    return {
      independent: {
        correctCount: indepCorrect,
        totalCount: indepEvents.length,
        accuracyPercent:
          indepEvents.length > 0 ? Math.round((indepCorrect / indepEvents.length) * 100) : null,
        denominatorLabel:
          indepEvents.length > 0
            ? `${indepCorrect} / ${indepEvents.length} unassisted submitted responses`
            : 'No independent question-level submissions recorded yet',
      },
      assisted: {
        correctCount: assistedCorrect,
        totalCount: assistedDenominator,
        accuracyPercent:
          assistedDenominator > 0
            ? Math.round((assistedCorrect / assistedDenominator) * 100)
            : null,
        denominatorLabel:
          assistedDenominator > 0
            ? `${assistedCorrect} / ${assistedDenominator} hint-assisted submissions (${workedSolutionCount} worked-solution views tracked separately)`
            : workedSolutionCount > 0
            ? `0 hint-assisted submissions (${workedSolutionCount} worked-solution views tracked separately)`
            : 'No assisted submissions recorded yet',
      },
      workedSolutionCount,
    };
  }

  // Fallback for legacy profiles that have ConceptPerformanceRecord counters without granular performanceEvents
  const records = Object.values(conceptMastery ?? {});
  const totalIndep = records.reduce((s, r) => s + (r.independentSuccessCount ?? 0), 0);
  const totalAssisted = records.reduce((s, r) => s + (r.assistedSuccessCount ?? 0), 0);
  const totalIncorrect = records.reduce((s, r) => s + r.incorrectCount, 0);

  if (totalIndep + totalAssisted + totalIncorrect > 0) {
    const indepDenom = totalIndep + totalIncorrect;
    return {
      independent: {
        correctCount: totalIndep,
        totalCount: indepDenom,
        accuracyPercent: indepDenom > 0 ? Math.round((totalIndep / indepDenom) * 100) : null,
        denominatorLabel: `${totalIndep} / ${indepDenom} concept-level independent vs incorrect records`,
      },
      assisted: {
        correctCount: totalAssisted,
        totalCount: totalAssisted,
        accuracyPercent: totalAssisted > 0 ? 100 : null,
        denominatorLabel:
          totalAssisted > 0
            ? `${totalAssisted} / ${totalAssisted} recorded assisted concept successes`
            : 'No assisted submissions recorded yet',
      },
      workedSolutionCount: 0,
    };
  }

  return {
    independent: {
      correctCount: 0,
      totalCount: 0,
      accuracyPercent: null,
      denominatorLabel: 'No independent evidence recorded yet',
    },
    assisted: {
      correctCount: 0,
      totalCount: 0,
      accuracyPercent: null,
      denominatorLabel: 'No assisted evidence recorded yet',
    },
    workedSolutionCount: 0,
  };
}

export function buildEducatorLearningHistory(
  workspace: StudentWorkspaceSnapshot,
  referenceDateIso: string = new Date().toISOString()
): EducatorHistoryItem[] {
  void referenceDateIso;
  const items: EducatorHistoryItem[] = [];
  const eventsByActivity = new Map<string, PerformanceEvidenceEvent[]>();

  for (const evt of workspace.performanceEvents ?? []) {
    const key = `${evt.worldId}::${evt.levelId}::${evt.activityId}`;
    const list = eventsByActivity.get(key) ?? [];
    list.push(evt);
    eventsByActivity.set(key, list);
  }

  // 1. Completed activities from learningHistory
  for (const entry of workspace.learningHistory ?? []) {
    const node = NODE_BY_ID[entry.nodeId];
    const matchingEvents = (workspace.performanceEvents ?? []).filter(
      (e) =>
        e.levelId === entry.nodeId &&
        Math.abs(Date.parse(e.recordedAt) - Date.parse(entry.recordedAt)) <= 3_600_000
    );
    const indep = matchingEvents.filter(
      (e) => !e.isPausedOrAbandoned && isIndependentAttempt(e) && e.finalCorrect
    ).length;
    const assisted = matchingEvents.filter(
      (e) =>
        !e.isPausedOrAbandoned &&
        e.hintsUsed > 0 &&
        !e.viewedWorkedSolution &&
        e.finalCorrect
    ).length;
    const incorrect = matchingEvents.filter((e) => !e.isPausedOrAbandoned && !e.finalCorrect).length;
    const worked = matchingEvents.filter((e) => e.viewedWorkedSolution).length;

    const conceptIds = Array.from(
      new Set([
        ...matchingEvents.flatMap((e) => e.conceptIds),
        ...getConceptsByLevelId(entry.nodeId).map((c) => c.conceptId),
      ])
    ).slice(0, 4);

    const difficulties = new Set(matchingEvents.map((e) => e.difficulty));
    const difficulty: EducatorHistoryItem['difficulty'] =
      difficulties.size === 1 ? Array.from(difficulties)[0] : difficulties.size > 1 ? 'mixed' : 'unspecified';

    const activityTitle =
      entry.activityType === 'boss'
        ? `${node?.title ?? entry.nodeId} (Boss / Capstone)`
        : entry.activityType === 'revision'
        ? `${node?.title ?? entry.nodeId} (Targeted Revision)`
        : `${node?.title ?? entry.nodeId} (Curriculum Activity)`;

    items.push({
      id: `lh-${entry.id}`,
      source: 'learning-history',
      worldId: entry.worldId,
      worldName: getWorldName(entry.worldId),
      levelId: entry.nodeId,
      stageTitle: getStageTitle(entry.nodeId),
      activityTitle,
      dateIso: entry.recordedAt,
      difficulty,
      completionStatus: 'completed',
      concepts: conceptIds.map((cid) => ({
        conceptId: cid,
        displayName: isRegisteredConceptId(cid) ? getConceptDefinition(cid).displayName : cid,
      })),
      evidenceBreakdown: {
        independentCorrectCount: indep,
        assistedCorrectCount: assisted,
        incorrectCount: incorrect,
        workedSolutionCount: worked,
        isUnfinishedSession: false,
        accuracyPercent: entry.accuracyPercent,
        summaryText:
          matchingEvents.length > 0
            ? `${entry.accuracyPercent}% activity accuracy (${indep} independent, ${assisted} hint-assisted, ${incorrect} incorrect, ${worked} worked-solution views)`
            : `${entry.accuracyPercent}% recorded activity accuracy`,
      },
    });
  }

  // 2. Unfinished sessions from activitySessions (paused or in_progress)
  for (const session of Object.values(workspace.activitySessions ?? {})) {
    if (session.status !== 'paused' && session.status !== 'in_progress') continue;
    const results = Object.values(session.resultsByStep ?? {});
    const stepCorrect = results.filter(Boolean).length;
    const stepIncorrect = results.filter((r) => !r).length;
    const hintedSteps = Object.values(session.hintTiersUsed ?? {}).filter((h) => h > 0).length;
    const stageConcepts = getConceptsByLevelId(session.levelId).slice(0, 3);
    const totalSteps = session.totalSteps ?? session.questionIds.length;
    const progressLabel =
      totalSteps > 0
        ? `Step ${Math.min(session.currentStepIndex + 1, totalSteps)} of ${totalSteps}`
        : `Step ${session.currentStepIndex + 1}`;

    items.push({
      id: `sess-${session.activityId}`,
      source: 'activity-session',
      worldId: session.worldId,
      worldName: getWorldName(session.worldId),
      levelId: session.levelId,
      stageTitle: getStageTitle(session.levelId),
      activityTitle: `${getStageTitle(session.levelId)} · ${session.stageType} (${session.activityId})`,
      dateIso: session.updatedAt,
      difficulty: session.difficulty,
      completionStatus: session.status,
      concepts: stageConcepts.map((c) => ({
        conceptId: c.conceptId,
        displayName: c.displayName,
      })),
      evidenceBreakdown: {
        independentCorrectCount: Math.max(0, stepCorrect - hintedSteps),
        assistedCorrectCount: Math.min(stepCorrect, hintedSteps),
        incorrectCount: stepIncorrect,
        workedSolutionCount: 0,
        isUnfinishedSession: true,
        accuracyPercent:
          results.length > 0 ? Math.round((stepCorrect / results.length) * 100) : null,
        summaryText: `Unfinished (${session.status === 'paused' ? 'Paused' : 'In Progress'} at ${progressLabel}; zero penalty)`,
      },
    });
  }

  // 3. Granular question-level evidence events not already covered by a close learningHistory entry
  const coveredEventIds = new Set<string>();
  for (const lh of workspace.learningHistory ?? []) {
    for (const evt of workspace.performanceEvents ?? []) {
      if (
        evt.levelId === lh.nodeId &&
        Math.abs(Date.parse(evt.recordedAt) - Date.parse(lh.recordedAt)) <= 3_600_000
      ) {
        coveredEventIds.add(evt.eventId);
      }
    }
  }

  for (const evt of workspace.performanceEvents ?? []) {
    if (coveredEventIds.has(evt.eventId)) continue;
    const indep = !evt.isPausedOrAbandoned && isIndependentAttempt(evt) && evt.finalCorrect ? 1 : 0;
    const assisted =
      !evt.isPausedOrAbandoned && evt.hintsUsed > 0 && !evt.viewedWorkedSolution && evt.finalCorrect
        ? 1
        : 0;
    const incorrect = !evt.isPausedOrAbandoned && !evt.finalCorrect ? 1 : 0;
    const worked = evt.viewedWorkedSolution ? 1 : 0;
    const label = evt.isPausedOrAbandoned
      ? 'Paused / abandoned item (excluded from mastery penalty)'
      : evt.viewedWorkedSolution
      ? 'Worked solution viewed (learning exposure)'
      : indep === 1
      ? 'Independent correct response'
      : assisted === 1
      ? `Hint-assisted correct (${evt.hintsUsed} hint${evt.hintsUsed === 1 ? '' : 's'})`
      : 'Incorrect submission (diagnostic evidence)';

    items.push({
      id: `pe-${evt.eventId}`,
      source: 'performance-event',
      worldId: evt.worldId,
      worldName: getWorldName(evt.worldId),
      levelId: evt.levelId,
      stageTitle: getStageTitle(evt.levelId),
      activityTitle: `${getStageTitle(evt.levelId)} · ${evt.activityType.replace(/-/g, ' ')}`,
      dateIso: evt.recordedAt,
      difficulty: evt.difficulty,
      completionStatus: evt.isPausedOrAbandoned ? 'paused' : 'submitted',
      concepts: evt.conceptIds.map((cid) => ({
        conceptId: cid,
        displayName: isRegisteredConceptId(cid) ? getConceptDefinition(cid).displayName : cid,
      })),
      evidenceBreakdown: {
        independentCorrectCount: indep,
        assistedCorrectCount: assisted,
        incorrectCount: incorrect,
        workedSolutionCount: worked,
        isUnfinishedSession: evt.isPausedOrAbandoned,
        accuracyPercent: evt.isPausedOrAbandoned || evt.viewedWorkedSolution ? null : evt.finalCorrect ? 100 : 0,
        summaryText: label,
      },
    });
  }

  return items.sort((a, b) => b.dateIso.localeCompare(a.dateIso));
}

export function computeStudentOverview(
  workspace: StudentWorkspaceSnapshot,
  referenceDateIso: string = new Date().toISOString()
): StudentOverviewSummary {
  const overallCurriculum = getOverallCurriculumStats(workspace.nodeProgress);
  const completedWorldsCount = WORLDS.filter((w) =>
    w.nodes.every((n) => workspace.nodeProgress[n.id]?.status === 'completed')
  ).length;

  let conceptsPracticedCount = 0;
  let conceptsMasteredCount = 0;
  let conceptsProficientCount = 0;
  let conceptsDevelopingCount = 0;
  let conceptsNeedsPracticeCount = 0;
  let conceptsUnassessedCount = 0;

  for (const cid of ALL_UNIVERSE_CONCEPT_IDS) {
    const rec = workspace.conceptMastery?.[cid];
    const band = resolveConceptStatusBand(rec);
    if (band === 'unassessed') {
      conceptsUnassessedCount += 1;
    } else {
      conceptsPracticedCount += 1;
      if (band === 'mastered') conceptsMasteredCount += 1;
      else if (band === 'proficient') conceptsProficientCount += 1;
      else if (band === 'developing') conceptsDevelopingCount += 1;
      else if (band === 'needs-practice') conceptsNeedsPracticeCount += 1;
    }
  }

  const acc = computeAccuracyFromEvents(
    workspace.performanceEvents ?? [],
    workspace.conceptMastery
  );

  const historyItems = buildEducatorLearningHistory(workspace, referenceDateIso);
  const unfinishedSessionsCount = Object.values(workspace.activitySessions ?? {}).filter(
    (s) => s.status === 'paused' || s.status === 'in_progress'
  ).length;

  const prioritizedRevisions = buildManageableRevisionQueue(
    workspace.revisionQueue,
    workspace.conceptMastery,
    workspace.nodeProgress,
    referenceDateIso
  );

  return {
    completedActivitiesCount: workspace.learningHistory.length,
    completedStagesCount: overallCurriculum.completed,
    totalStagesCount: overallCurriculum.total,
    stageCompletionPercent: overallCurriculum.percent,
    completedWorldsCount,
    totalWorldsCount: WORLDS.length,
    totalConceptsCount: ALL_UNIVERSE_CONCEPT_IDS.length,
    conceptsPracticedCount,
    conceptsMasteredCount,
    conceptsProficientCount,
    conceptsDevelopingCount,
    conceptsNeedsPracticeCount,
    conceptsUnassessedCount,
    independentAccuracy: acc.independent,
    assistedAccuracy: acc.assisted,
    workedSolutionCount: acc.workedSolutionCount,
    unfinishedSessionsCount,
    recentActivities: historyItems.slice(0, 5),
    recommendedRevisionsCount: prioritizedRevisions.length,
    dueRevisionsCount: prioritizedRevisions.filter((r) => r.isDue).length,
  };
}

export function computeWorldProgressSummaries(
  workspace: StudentWorkspaceSnapshot,
  referenceDateIso: string = new Date().toISOString()
): WorldProgressSummary[] {
  const allRecommendations = buildPersonalizedRecommendations({
    workspace,
    referenceDateIso,
  });

  return WORLDS.map((world) => {
    const stats = getWorldCompletionStats(world.id, workspace.nodeProgress);
    let availableStages = 0;
    let inProgressStages = 0;
    let lockedStages = 0;

    for (const node of world.nodes) {
      const status = workspace.nodeProgress[node.id]?.status;
      if (status === 'completed') continue;
      if (status === 'in_progress') {
        inProgressStages += 1;
      } else if (status === 'available' || isNodeUnlocked(node, workspace.nodeProgress)) {
        availableStages += 1;
      } else {
        lockedStages += 1;
      }
    }

    const worldConcepts = ALL_UNIVERSE_CONCEPT_IDS.filter(
      (cid) => getConceptDefinition(cid).worldId === world.id
    );

    let practicedConceptsCount = 0;
    let masteredConceptsCount = 0;
    let proficientConceptsCount = 0;
    let developingConceptsCount = 0;
    let needsPracticeConceptsCount = 0;
    let unassessedConceptsCount = 0;

    for (const cid of worldConcepts) {
      const band = resolveConceptStatusBand(workspace.conceptMastery?.[cid]);
      if (band === 'unassessed') {
        unassessedConceptsCount += 1;
      } else {
        practicedConceptsCount += 1;
        if (band === 'mastered') masteredConceptsCount += 1;
        else if (band === 'proficient') proficientConceptsCount += 1;
        else if (band === 'developing') developingConceptsCount += 1;
        else needsPracticeConceptsCount += 1;
      }
    }

    return {
      worldId: world.id,
      worldName: world.name,
      category: world.category,
      focusDomain: world.focusDomain,
      isPrimaryWorld: world.isPrimaryWorld,
      completedStages: stats.completed,
      availableStages,
      inProgressStages,
      lockedStages,
      totalStages: stats.total,
      curriculumCompletionPercent: stats.percent,
      practicedConceptsCount,
      totalConceptsCount: worldConcepts.length,
      masteredConceptsCount,
      proficientConceptsCount,
      developingConceptsCount,
      needsPracticeConceptsCount,
      unassessedConceptsCount,
      starsEarned: stats.starsEarned,
      maxStars: stats.maxStars,
      recommendations: allRecommendations.filter((r) => r.worldId === world.id),
    };
  });
}

export function buildConceptMasterySummaries(
  workspace: StudentWorkspaceSnapshot,
  referenceDateIso: string = new Date().toISOString()
): ConceptMasterySummaryItem[] {
  const revByConcept = new Map<string, RevisionQueueItem>();
  const revByNode = new Map<string, RevisionQueueItem>();

  for (const item of workspace.revisionQueue) {
    if (item.conceptId) {
      revByConcept.set(item.conceptId, item);
    } else {
      revByNode.set(item.nodeId, item);
    }
  }

  return ALL_UNIVERSE_CONCEPT_IDS.map((cid) => {
    const def = getConceptDefinition(cid);
    const rec = workspace.conceptMastery?.[cid];
    const band = resolveConceptStatusBand(rec);
    const bandMeta = getMasteryBandMeta(band);
    const evidenceCount = rec ? rec.evidenceCount ?? rec.correctCount + rec.incorrectCount : 0;
    const indep = rec ? rec.independentSuccessCount ?? rec.correctCount : 0;
    const assisted = rec ? rec.assistedSuccessCount ?? 0 : 0;
    const incorrect = rec ? rec.incorrectCount : 0;
    const node = NODE_BY_ID[def.levelId];
    const unlocked = node ? isNodeUnlocked(node, workspace.nodeProgress) : false;
    const implemented = isStageRendererRegistered(def.levelId);
    const stageSlots = node ? getStagesForLevel(node) : [];
    const revItem = revByConcept.get(cid) ?? revByNode.get(def.levelId);
    const isDue = revItem ? diffWholeDaysBetween(revItem.dueDate, referenceDateIso) >= 0 : false;
    const activeMisc = rec
      ? getActiveMisconceptions(rec.activeMisconceptions).map((m) => m.misconceptionId)
      : [];

    return {
      conceptId: cid,
      displayName: def.displayName,
      shortDescription: def.shortDescription,
      worldId: def.worldId,
      worldName: getWorldName(def.worldId),
      levelId: def.levelId,
      stageNumber: def.stageNumber,
      stageTitle: getStageTitle(def.levelId),
      masteryBand: band,
      masteryBandLabel: bandMeta.studentLabel,
      masteryPercent: band === 'unassessed' ? null : rec?.masteryPercent ?? null,
      confidencePercent: band === 'unassessed' ? null : rec?.confidencePercent ?? null,
      evidenceCount,
      independentSuccessCount: indep,
      assistedSuccessCount: assisted,
      incorrectCount: incorrect,
      lastPracticedAt: rec?.lastPracticedAt ?? null,
      nextRecommendedReviewAt: revItem?.dueDate ?? null,
      revisionIntervalDays: revItem?.intervalDays ?? null,
      isRevisionDue: isDue,
      activeMisconceptions: activeMisc,
      recommendedDifficulty: rec?.recommendedDifficulty ?? 'beginner',
      availableActivities: def.availableActivities.map((act) => {
        const slot = stageSlots.find((s) => s.stageType === act.stageType);
        return {
          stageType: act.stageType,
          label: act.label,
          isUnlocked: unlocked,
          isImplemented: implemented && (slot ? slot.isImplemented : true),
        };
      }),
    };
  });
}

export function computePerformanceTrends(
  workspace: StudentWorkspaceSnapshot,
  options?: {
    window?: EducatorTimeWindow;
    worldFilter?: EducatorWorldFilter;
    referenceDateIso?: string;
  }
): PerformanceTrendsSummary {
  const window = options?.window ?? '30d';
  const worldFilter = options?.worldFilter ?? 'all';
  const referenceDateIso = options?.referenceDateIso ?? new Date().toISOString();

  const events = filterEvents(
    workspace.performanceEvents,
    window,
    worldFilter,
    referenceDateIso
  );

  const historyEntries = (workspace.learningHistory ?? []).filter((h) => {
    if (worldFilter !== 'all' && h.worldId !== worldFilter) return false;
    return isWithinTimeWindow(h.recordedAt, window, referenceDateIso);
  });

  // 1. Completed activities over time
  const completedByDate = new Map<string, number>();
  for (const h of historyEntries) {
    const dk = toUtcDateKey(h.recordedAt);
    if (!dk) continue;
    completedByDate.set(dk, (completedByDate.get(dk) ?? 0) + 1);
  }
  const completedActivitiesSeries = Array.from(completedByDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, count]) => ({ date, count }));

  // 2 & 3. Independent accuracy & assisted outcomes by date
  const indepByDate = new Map<string, { correct: number; total: number }>();
  const assistedByDate = new Map<
    string,
    { assistedCorrect: number; assistedTotal: number; workedSolutionCount: number }
  >();

  for (const evt of events) {
    const dk = toUtcDateKey(evt.recordedAt);
    if (!dk) continue;
    if (isIndependentAttempt(evt)) {
      const cur = indepByDate.get(dk) ?? { correct: 0, total: 0 };
      cur.total += 1;
      if (evt.isIndependentlyDemonstrated || evt.finalCorrect) cur.correct += 1;
      indepByDate.set(dk, cur);
    } else if (isAssistedAttempt(evt)) {
      const cur = assistedByDate.get(dk) ?? {
        assistedCorrect: 0,
        assistedTotal: 0,
        workedSolutionCount: 0,
      };
      if (evt.viewedWorkedSolution) {
        cur.workedSolutionCount += 1;
      } else {
        cur.assistedTotal += 1;
        if (evt.finalCorrect) cur.assistedCorrect += 1;
      }
      assistedByDate.set(dk, cur);
    }
  }

  const independentAccuracySeries = Array.from(indepByDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, v]) => ({
      date,
      correct: v.correct,
      total: v.total,
      accuracyPercent: v.total > 0 ? Math.round((v.correct / v.total) * 100) : null,
    }));

  const assistedOutcomesSeries = Array.from(assistedByDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, v]) => ({
      date,
      assistedCorrect: v.assistedCorrect,
      assistedTotal: v.assistedTotal,
      workedSolutionCount: v.workedSolutionCount,
      accuracyPercent:
        v.assistedTotal > 0 ? Math.round((v.assistedCorrect / v.assistedTotal) * 100) : null,
    }));

  // 4. Revision performance
  const revisionEvents = events.filter((e) => e.activityType === 'targeted-revision');
  const revisionHistory = historyEntries.filter((h) => h.activityType === 'revision');
  const revEventCorrect = revisionEvents.filter((e) => e.finalCorrect).length;
  const revEventTotal = revisionEvents.length;
  const revSampleCount = revEventTotal > 0 ? revEventTotal : revisionHistory.length;
  const revAvg =
    revEventTotal > 0
      ? Math.round((revEventCorrect / revEventTotal) * 100)
      : revisionHistory.length > 0
      ? Math.round(
          revisionHistory.reduce((s, h) => s + h.accuracyPercent, 0) / revisionHistory.length
        )
      : null;

  // 5. Difficulty progression
  const tiers: DifficultyTier[] = ['beginner', 'intermediate', 'advanced'];
  const difficultyProgression = tiers.map((tier) => {
    const tierEvents = events.filter((e) => e.difficulty === tier);
    const tierIndep = tierEvents.filter(isIndependentAttempt);
    const indepCorrect = tierIndep.filter((e) => e.finalCorrect).length;
    const nonWorked = tierEvents.filter((e) => !e.viewedWorkedSolution);
    const nonWorkedCorrect = nonWorked.filter((e) => e.finalCorrect).length;

    return {
      tier,
      sampleCount: tierEvents.length,
      independentSampleCount: tierIndep.length,
      independentAccuracyPercent:
        tierIndep.length > 0 ? Math.round((indepCorrect / tierIndep.length) * 100) : null,
      overallAccuracyPercent:
        nonWorked.length > 0 ? Math.round((nonWorkedCorrect / nonWorked.length) * 100) : null,
    };
  });

  // 6. World-specific participation
  const worldParticipation = WORLDS.filter(
    (w) => worldFilter === 'all' || w.id === worldFilter
  ).map((w) => {
    const wHist = historyEntries.filter((h) => h.worldId === w.id);
    const wEvents = events.filter((e) => e.worldId === w.id);
    const wIndep = wEvents.filter(isIndependentAttempt);
    const wIndepCorrect = wIndep.filter((e) => e.finalCorrect).length;
    const wAssisted = wEvents.filter(isAssistedAttempt);

    return {
      worldId: w.id,
      worldName: w.name,
      completedActivities: wHist.length,
      evidenceEvents: wEvents.length,
      independentTotal: wIndep.length,
      independentAccuracyPercent:
        wIndep.length > 0 ? Math.round((wIndepCorrect / wIndep.length) * 100) : null,
      assistedTotal: wAssisted.length,
    };
  });

  // 7. Historical mastery changes where actual evidence exists
  const eventsByConcept = new Map<EducationalConceptId, PerformanceEvidenceEvent[]>();
  for (const evt of events) {
    for (const cid of evt.conceptIds) {
      if (!isRegisteredConceptId(cid)) continue;
      const list = eventsByConcept.get(cid) ?? [];
      list.push(evt);
      eventsByConcept.set(cid, list);
    }
  }

  const historicalMasteryChanges = Array.from(eventsByConcept.entries())
    .map(([cid, cEvents]) => {
      const sorted = [...cEvents].sort((a, b) => a.recordedAt.localeCompare(b.recordedAt));
      const def = getConceptDefinition(cid);
      const rec = workspace.conceptMastery?.[cid];
      let runningCorrect = 0;
      let runningTotal = 0;
      const points: { date: string; cumulativeAccuracyPercent: number; sampleCount: number }[] = [];

      for (const evt of sorted) {
        if (evt.viewedWorkedSolution) continue;
        runningTotal += 1;
        if (evt.finalCorrect) runningCorrect += 1;
        const dk = toUtcDateKey(evt.recordedAt) ?? evt.recordedAt.slice(0, 10);
        const pct = Math.round((runningCorrect / runningTotal) * 100);
        const lastPt = points[points.length - 1];
        if (lastPt && lastPt.date === dk) {
          lastPt.cumulativeAccuracyPercent = pct;
          lastPt.sampleCount = runningTotal;
        } else {
          points.push({ date: dk, cumulativeAccuracyPercent: pct, sampleCount: runningTotal });
        }
      }

      if (points.length === 0) return null;
      const initialAccuracyPercent = points[0].cumulativeAccuracyPercent;
      const latestMasteryPercent =
        rec?.masteryPercent ?? points[points.length - 1].cumulativeAccuracyPercent;

      return {
        conceptId: cid,
        conceptName: def.displayName,
        worldId: def.worldId,
        eventCount: sorted.length,
        earliestAt: sorted[0].recordedAt,
        latestAt: sorted[sorted.length - 1].recordedAt,
        initialAccuracyPercent,
        latestMasteryPercent,
        deltaFromInitial: latestMasteryPercent - initialAccuracyPercent,
        points,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .sort((a, b) => b.eventCount - a.eventCount);

  return {
    window,
    worldFilter,
    referenceDateIso,
    completedActivitiesSeries,
    independentAccuracySeries,
    assistedOutcomesSeries,
    revisionPerformance: {
      sampleCount: revSampleCount,
      averagePercent: revAvg,
      eventCorrect: revEventCorrect,
      eventTotal: revEventTotal,
      eventAccuracyPercent:
        revEventTotal > 0 ? Math.round((revEventCorrect / revEventTotal) * 100) : null,
      denominatorLabel:
        revEventTotal > 0
          ? `${revEventCorrect} / ${revEventTotal} submitted Revision Camp responses`
          : revisionHistory.length > 0
          ? `${revisionHistory.length} recorded revision activities`
          : 'No revision sessions recorded in this window',
    },
    difficultyProgression,
    worldParticipation,
    historicalMasteryChanges,
    totalEvidenceSampleCount: events.length,
    denominators: {
      independent:
        'Independent accuracy = unassisted correct submissions (0 hints, no worked solution) / total unassisted submissions.',
      assisted:
        'Assisted outcomes = hint-assisted correct submissions / total hint-assisted submissions (worked-solution views counted separately).',
      revision:
        'Revision performance = correct Revision Camp submissions / total submitted Revision Camp items.',
      difficulty:
        'Difficulty progression = submitted evidence events grouped by Beginner, Intermediate, and Advanced tiers.',
      historicalMastery:
        'Historical mastery changes reflect cumulative submitted accuracy across dated evidence events (only shown where actual evidence exists).',
    },
  };
}

export function buildRevisionInsights(
  workspace: StudentWorkspaceSnapshot,
  referenceDateIso: string = new Date().toISOString()
): RevisionInsightsSummary {
  const prioritized = buildManageableRevisionQueue(
    workspace.revisionQueue,
    workspace.conceptMastery,
    workspace.nodeProgress,
    referenceDateIso
  );

  const dueItems = prioritized.filter((e) => e.isDue);
  const upcomingItems = prioritized
    .filter((e) => !e.isDue)
    .sort((a, b) => a.item.dueDate.localeCompare(b.item.dueDate));

  const recentlyReviewed = workspace.revisionQueue
    .filter((item) => Boolean(item.lastReviewedAt))
    .sort((a, b) => (b.lastReviewedAt ?? '').localeCompare(a.lastReviewedAt ?? ''))
    .map((item) => {
      const conceptName =
        item.conceptId && isRegisteredConceptId(item.conceptId)
          ? getConceptDefinition(item.conceptId).displayName
          : item.topicTitle;
      const perf = item.recentPerformance ?? [];
      return {
        item,
        worldName: getWorldName(item.worldId),
        conceptName,
        latestPerformancePercent: perf.length > 0 ? perf[perf.length - 1] : null,
      };
    });

  const revEvents = (workspace.performanceEvents ?? []).filter(
    (e) => !e.isPausedOrAbandoned && e.activityType === 'targeted-revision' && !e.viewedWorkedSolution
  );
  const revCorrect = revEvents.filter((e) => e.finalCorrect).length;
  const allRecentScores = workspace.revisionQueue.flatMap((q) => q.recentPerformance ?? []);
  const recentAverageScore =
    allRecentScores.length > 0
      ? Math.round(allRecentScores.reduce((s, n) => s + n, 0) / allRecentScores.length)
      : null;

  const manageableSessions: RevisionInsightsSummary['manageableSessions'] = [];
  if (dueItems.length > 0) {
    const topDue = dueItems[0];
    const quickCount = Math.min(3, Math.max(1, dueItems.length));
    manageableSessions.push({
      label: `Quick ${quickCount}-Item Due Review`,
      mode: 'recommended',
      size: 'quick',
      worldFilter: topDue.item.worldId,
      targetConceptId: topDue.item.conceptId,
      itemCount: quickCount,
      estimatedMinutes: Math.max(3, quickCount * 2),
      description: `Calm ${quickCount}-question spaced check starting with ${topDue.item.topicTitle}.`,
    });
  }

  const weakConcepts = Object.values(workspace.conceptMastery ?? {})
    .filter((rec) => resolveConceptStatusBand(rec) === 'needs-practice')
    .filter((rec) => {
      const node = NODE_BY_ID[rec.levelId];
      return node ? isNodeUnlocked(node, workspace.nodeProgress) : false;
    })
    .sort((a, b) => a.masteryPercent - b.masteryPercent);

  if (weakConcepts.length > 0) {
    const target = weakConcepts[0];
    const def = getConceptDefinition(target.conceptId);
    manageableSessions.push({
      label: `Focused Support: ${def.displayName}`,
      mode: 'concept',
      size: 'quick',
      worldFilter: def.worldId,
      targetConceptId: def.conceptId,
      itemCount: 3,
      estimatedMinutes: 4,
      description: `Low-pressure 3-item scaffolded review on ${def.displayName} (${target.masteryPercent}% current mastery).`,
    });
  }

  const activeMiscConcepts = Object.values(workspace.conceptMastery ?? {}).filter(
    (rec) => getActiveMisconceptions(rec.activeMisconceptions).length > 0
  );
  if (activeMiscConcepts.length > 0) {
    const target = activeMiscConcepts[0];
    const def = getConceptDefinition(target.conceptId);
    manageableSessions.push({
      label: `Targeted Clarification: ${def.displayName}`,
      mode: 'misconception',
      size: 'quick',
      worldFilter: def.worldId,
      targetConceptId: def.conceptId,
      itemCount: 3,
      estimatedMinutes: 4,
      description: `Guided examples addressing a recurring pattern observed in ${def.displayName}.`,
    });
  }

  if (manageableSessions.length === 0) {
    manageableSessions.push({
      label: 'Calm Mixed Refresher (3 items)',
      mode: 'mixed',
      size: 'quick',
      worldFilter: 'all',
      itemCount: 3,
      estimatedMinutes: 4,
      description: 'Light multi-world warm-up across unlocked stages without timed pressure.',
    });
  }

  return {
    dueItems,
    upcomingItems,
    recentlyReviewed,
    revisionPerformanceSummary: {
      reviewedItemsCount: recentlyReviewed.length,
      revisionEventsCount: revEvents.length,
      revisionAccuracyPercent:
        revEvents.length > 0 ? Math.round((revCorrect / revEvents.length) * 100) : null,
      recentAverageScore,
    },
    manageableSessions,
  };
}

function selectPedagogicalStrategy(
  rec: LearningRecommendation,
  conceptRecord: ConceptPerformanceRecord | undefined
): string {
  if (rec.kind === 'resume-unfinished') {
    return 'Chunk work gently: encourage resuming the saved checkpoint for 3–5 minutes rather than restarting from scratch.';
  }
  if (rec.kind === 'misconception-practice') {
    const active = getActiveMisconceptions(conceptRecord?.activeMisconceptions);
    const miscId = active[0]?.misconceptionId;
    if (miscId && MISCONCEPTION_DEFINITIONS[miscId]) {
      return `Use worked examples and ask the student to verbalize why the alternative rule applies (${MISCONCEPTION_DEFINITIONS[miscId].label}).`;
    }
    return 'Model one side-by-side worked example, then invite an independent check without time pressure.';
  }
  if (rec.kind === 'prerequisite-support') {
    return 'Revisit concrete visual models or foundational vocabulary in short 3-item sets before advancing to the next stage.';
  }
  if (rec.kind === 'due-revision') {
    return 'Use brief spaced retrieval (attempt before revealing hints) to strengthen long-term recall.';
  }
  if (rec.kind === 'stretch-challenge') {
    return 'Invite explanation of reasoning steps or multi-step variations to deepen fluency.';
  }
  switch (rec.worldId) {
    case 'sound-island':
      return 'Pair read-aloud audio with visual syllable/phoneme tiles so decoding relies on spoken sound patterns.';
    case 'word-forest':
      return 'Break unfamiliar terms into prefix, root, and suffix parts before checking meaning in context.';
    case 'memory-valley':
      return 'Encourage grouping items into 2–3 meaningful chunks rather than memorizing isolated symbols.';
    case 'story-kingdom':
      return 'Use Line Focus mode and locate the exact sentence evidence in the passage before selecting an answer.';
    case 'focus-city':
      return 'Identify prerequisite steps and filter out extra details using a clear 3-step checklist.';
    default:
      return 'Focus on marked geometric properties (ticks, right-angle symbols, parallel chevrons) before calculating.';
  }
}

export function buildEducatorRecommendations(
  workspace: StudentWorkspaceSnapshot,
  referenceDateIso: string = new Date().toISOString()
): EducatorRecommendationItem[] {
  const recs = buildPersonalizedRecommendations({
    workspace,
    referenceDateIso,
  });

  return recs.map((r) => {
    const cDef = r.conceptId && isRegisteredConceptId(r.conceptId) ? getConceptDefinition(r.conceptId) : null;
    const cRec = r.conceptId ? workspace.conceptMastery?.[r.conceptId] : undefined;
    const suggestedActivity =
      r.stageType === 'revision-camp'
        ? `Revision Camp (${r.revisionMode ?? 'recommended'} mode)`
        : `${getStageTitle(r.levelId)} · ${r.stageType.charAt(0).toUpperCase() + r.stageType.slice(1)}`;

    return {
      id: r.id,
      kind: r.kind,
      conceptId: r.conceptId,
      conceptName: cDef?.displayName ?? getStageTitle(r.levelId),
      worldId: r.worldId,
      worldName: getWorldName(r.worldId),
      levelId: r.levelId,
      stageType: r.stageType,
      revisionMode: r.revisionMode,
      title: r.title,
      reason: `${r.reason} ${r.details}`.trim(),
      suggestedActivity,
      difficulty: r.suggestedDifficulty,
      teachingStrategy: selectPedagogicalStrategy(r, cRec),
      available: r.available,
      estimatedMinutes: r.estimatedMinutes,
    };
  });
}

export function buildPrintableStudentReport(
  workspace: StudentWorkspaceSnapshot,
  options?: {
    window?: EducatorTimeWindow;
    referenceDateIso?: string;
  }
): PrintableStudentReportData {
  const window = options?.window ?? 'all';
  const referenceDateIso = options?.referenceDateIso ?? new Date().toISOString();
  const overview = computeStudentOverview(workspace, referenceDateIso);
  const worldProgress = computeWorldProgressSummaries(workspace, referenceDateIso);
  const concepts = buildConceptMasterySummaries(workspace, referenceDateIso);

  const demonstratedStrengths = concepts
    .filter((c) => c.masteryBand === 'mastered' || c.masteryBand === 'proficient')
    .sort((a, b) => (b.masteryPercent ?? 0) - (a.masteryPercent ?? 0));

  const conceptsRequiringPractice = concepts
    .filter((c) => c.masteryBand === 'needs-practice' || c.masteryBand === 'developing')
    .sort((a, b) => (a.masteryPercent ?? 0) - (b.masteryPercent ?? 0));

  const unassessedConceptsCount = concepts.filter((c) => c.masteryBand === 'unassessed').length;

  const revisionRecommendations = buildManageableRevisionQueue(
    workspace.revisionQueue,
    workspace.conceptMastery,
    workspace.nodeProgress,
    referenceDateIso
  );

  const suggestedNextSteps = buildEducatorRecommendations(workspace, referenceDateIso).slice(0, 6);

  const s = workspace.profile.settings;
  const accessibilityPreferences = [
    {
      label: 'Comfort Preset',
      value: workspace.profile.learningPreference.replace('-', ' '),
    },
    {
      label: 'Reading Font & Size',
      value: `${s.dyslexiaFont ? 'Atkinson Hyperlegible' : 'Lexend'} (${s.fontSizePx}px, line-height ${s.lineHeight})`,
    },
    { label: 'Theme', value: s.theme.replace('-', ' ') },
    { label: 'Focus Mode', value: s.calmFocusMode ? 'Calm Focus Enabled' : 'Standard' },
    { label: 'Reduced Motion', value: s.reducedMotion ? 'Enabled' : 'Standard' },
    { label: 'Read Aloud (TTS)', value: s.ttsEnabled ? `Enabled (${s.ttsRate}x)` : 'Off' },
    {
      label: 'Movement Breaks',
      value: s.movementBreakEnabled ? `Every ${s.movementBreakMinutes} min` : 'Off',
    },
  ];

  const reportingPeriodLabel =
    window === '7d'
      ? 'Last 7 Days'
      : window === '30d'
      ? 'Last 30 Days'
      : 'All Recorded History';

  return {
    studentNickname: workspace.profile.displayName,
    gradeLevel: workspace.profile.gradeLevel,
    reportingPeriodLabel,
    generatedAtIso: referenceDateIso,
    overview,
    worldProgress,
    demonstratedStrengths,
    conceptsRequiringPractice,
    unassessedConceptsCount,
    revisionRecommendations,
    accessibilityPreferences,
    suggestedNextSteps,
    nonDiagnosticNotice:
      'Educational summary only: reflects recorded local practice and curriculum progress in SummitQuest. Does not measure intelligence or infer clinical/medical diagnoses.',
  };
}

/**
 * RFC-4180 CSV escaping with OWASP spreadsheet formula-injection neutralization.
 * Any value starting (even after leading whitespace) with =, +, -, @, \t, or \r
 * is prefixed with a single quote (') before CSV quoting.
 */
export function sanitizeCsvCell(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) return '';
  let str = String(value);
  // Neutralize spreadsheet formula triggers (=, +, -, @, tab, carriage return)
  if (/^[\s]*[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function toCsvLines(headers: string[], rows: Array<Array<string | number | boolean | null | undefined>>): string {
  const headerLine = headers.map((h) => sanitizeCsvCell(h)).join(',');
  const dataLines = rows.map((row) => row.map((cell) => sanitizeCsvCell(cell)).join(','));
  return [headerLine, ...dataLines].join('\r\n');
}

export function buildActivityHistoryCsv(items: EducatorHistoryItem[]): string {
  return toCsvLines(
    [
      'Date (ISO)',
      'World',
      'Stage',
      'Activity',
      'Difficulty',
      'Completion Status',
      'Concepts',
      'Independent Correct',
      'Assisted Correct',
      'Incorrect',
      'Worked Solutions',
      'Unfinished Session',
      'Accuracy (%)',
      'Evidence Summary',
    ],
    items.map((item) => [
      item.dateIso,
      item.worldName,
      item.stageTitle,
      item.activityTitle,
      item.difficulty,
      item.completionStatus,
      item.concepts.map((c) => c.displayName).join('; '),
      item.evidenceBreakdown.independentCorrectCount,
      item.evidenceBreakdown.assistedCorrectCount,
      item.evidenceBreakdown.incorrectCount,
      item.evidenceBreakdown.workedSolutionCount,
      item.evidenceBreakdown.isUnfinishedSession ? 'Yes' : 'No',
      item.evidenceBreakdown.accuracyPercent === null ? 'N/A' : item.evidenceBreakdown.accuracyPercent,
      item.evidenceBreakdown.summaryText,
    ])
  );
}

export function buildConceptMasteryCsv(items: ConceptMasterySummaryItem[]): string {
  return toCsvLines(
    [
      'World',
      'Stage',
      'Concept',
      'Mastery Band',
      'Mastery (%)',
      'Confidence (%)',
      'Evidence Count',
      'Independent Successes',
      'Assisted Successes',
      'Incorrect Count',
      'Last Practiced (ISO)',
      'Next Review (ISO)',
      'Interval (Days)',
    ],
    items.map((c) => [
      c.worldName,
      c.stageTitle,
      c.displayName,
      c.masteryBandLabel,
      c.masteryPercent === null ? 'Unassessed' : c.masteryPercent,
      c.confidencePercent === null ? 'Unassessed' : c.confidencePercent,
      c.evidenceCount,
      c.independentSuccessCount,
      c.assistedSuccessCount,
      c.incorrectCount,
      c.lastPracticedAt ?? 'Not practiced yet',
      c.nextRecommendedReviewAt ?? 'Not scheduled',
      c.revisionIntervalDays ?? 'N/A',
    ])
  );
}

export function buildWorldProgressCsv(items: WorldProgressSummary[]): string {
  return toCsvLines(
    [
      'World',
      'Category',
      'Focus Domain',
      'Completed Stages',
      'Available Stages',
      'In Progress Stages',
      'Total Stages',
      'Curriculum Completion (%)',
      'Practiced Concepts',
      'Mastered Concepts',
      'Total Concepts',
      'Stars Earned',
      'Max Stars',
    ],
    items.map((w) => [
      w.worldName,
      w.category,
      w.focusDomain,
      w.completedStages,
      w.availableStages,
      w.inProgressStages,
      w.totalStages,
      w.curriculumCompletionPercent,
      w.practicedConceptsCount,
      w.masteredConceptsCount,
      w.totalConceptsCount,
      w.starsEarned,
      w.maxStars,
    ])
  );
}

export function buildRevisionRecommendationsCsv(entries: PrioritizedRevisionEntry[]): string {
  return toCsvLines(
    [
      'Topic',
      'World',
      'Stage ID',
      'Due Status',
      'Days Overdue',
      'Due Date (ISO)',
      'Interval (Days)',
      'Last Mastery (%)',
      'Priority Score',
      'Reason',
    ],
    entries.map((entry) => [
      entry.item.topicTitle,
      getWorldName(entry.item.worldId),
      entry.item.nodeId,
      entry.isDue ? 'Due now' : 'Upcoming',
      entry.daysOverdue,
      entry.item.dueDate,
      entry.item.intervalDays,
      entry.item.lastMasteryScore,
      entry.priorityScore,
      entry.reason,
    ])
  );
}
