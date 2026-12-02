import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { updateConceptMasteryRecord } from '../algorithms/conceptMasteryEngine';
import {
  buildActivityHistoryCsv,
  buildConceptMasteryCsv,
  buildConceptMasterySummaries,
  buildEducatorLearningHistory,
  buildEducatorRecommendations,
  buildPrintableStudentReport,
  buildRevisionInsights,
  buildRevisionRecommendationsCsv,
  buildWorldProgressCsv,
  computePerformanceTrends,
  computeStudentOverview,
  computeWorldProgressSummaries,
  sanitizeCsvCell,
} from '../algorithms/educatorAnalytics';
import { WORLDS } from '../constants/worlds';
import { serializeSingleProfileBackup } from '../storage/exportImport';
import {
  createDefaultNodeProgress,
  createDefaultProfile,
  StudentWorkspaceSnapshot,
} from '../storage/studentRepository';
import {
  ActivitySessionRecord,
  ConceptPerformanceRecord,
  LearningHistoryEntry,
  PerformanceEvidenceEvent,
  RevisionQueueItem,
  WorldId,
} from '../types';
import { EducationalConceptId } from '../types/supportive';

function makeEmptySnapshot(profileId: string, displayName: string): StudentWorkspaceSnapshot {
  const profile = createDefaultProfile({ id: profileId, displayName });
  const nodeProgressList = createDefaultNodeProgress(profileId);
  return {
    profile,
    nodeProgress: Object.fromEntries(nodeProgressList.map((n) => [n.nodeId, n])),
    achievements: {},
    revisionQueue: [],
    skillMastery: [],
    quests: [],
    learningHistory: [],
    activitySessions: {},
    conceptMastery: {},
    performanceEvents: [],
  };
}

function makeEvidenceEvent(
  profileId: string,
  eventId: string,
  overrides: Partial<PerformanceEvidenceEvent> & {
    worldId: WorldId;
    levelId: string;
    conceptIds: EducationalConceptId[];
    recordedAt: string;
  }
): PerformanceEvidenceEvent {
  const hintsUsed = overrides.hintsUsed ?? 0;
  const viewedWorkedSolution = overrides.viewedWorkedSolution ?? false;
  const finalCorrect = overrides.finalCorrect ?? true;
  const isPausedOrAbandoned = overrides.isPausedOrAbandoned ?? false;
  return {
    compositeId: `${profileId}::${eventId}`,
    eventId,
    profileId,
    activityId: overrides.activityId ?? `act-${eventId}`,
    questionId: overrides.questionId ?? `q-${eventId}`,
    difficulty: overrides.difficulty ?? 'beginner',
    activityType: overrides.activityType ?? 'supportive-exercise',
    firstAttemptCorrect: overrides.firstAttemptCorrect ?? (finalCorrect && hintsUsed === 0),
    finalCorrect,
    attempts: overrides.attempts ?? 1,
    hintsUsed,
    viewedWorkedSolution,
    isIndependentlyDemonstrated:
      overrides.isIndependentlyDemonstrated ??
      (!isPausedOrAbandoned && finalCorrect && hintsUsed === 0 && !viewedWorkedSolution),
    isPausedOrAbandoned,
    evidenceTier: overrides.evidenceTier ?? (hintsUsed === 0 ? 'strong' : 'moderate'),
    detectedMisconceptionIds: overrides.detectedMisconceptionIds ?? [],
    recordedAt: overrides.recordedAt,
    worldId: overrides.worldId,
    levelId: overrides.levelId,
    conceptIds: overrides.conceptIds,
  };
}

describe('Phase 12 — Expanded Educator Dashboard Analytics & Exports', () => {
  const REF_NOW = '2026-11-30T12:00:00.000Z';

  it('never fabricates statistics or treats unassessed evidence as 0% accuracy on empty profiles', () => {
    const empty = makeEmptySnapshot('student-empty', 'Empty Learner');

    const overview = computeStudentOverview(empty, REF_NOW);
    assert.equal(overview.completedActivitiesCount, 0);
    assert.equal(overview.completedStagesCount, 0);
    assert.equal(overview.completedWorldsCount, 0);
    assert.equal(overview.conceptsPracticedCount, 0);
    assert.equal(overview.conceptsMasteredCount, 0);
    assert.equal(overview.conceptsNeedsPracticeCount, 0);
    assert.equal(overview.conceptsUnassessedCount, overview.totalConceptsCount);
    assert.equal(overview.independentAccuracy.totalCount, 0);
    assert.equal(overview.independentAccuracy.accuracyPercent, null);
    assert.equal(overview.assistedAccuracy.totalCount, 0);
    assert.equal(overview.assistedAccuracy.accuracyPercent, null);

    const trends = computePerformanceTrends(empty, {
      window: '30d',
      worldFilter: 'all',
      referenceDateIso: REF_NOW,
    });
    assert.equal(trends.completedActivitiesSeries.length, 0);
    assert.equal(trends.independentAccuracySeries.length, 0);
    assert.equal(trends.assistedOutcomesSeries.length, 0);
    assert.equal(trends.historicalMasteryChanges.length, 0);
    assert.equal(trends.revisionPerformance.averagePercent, null);
    assert.equal(trends.totalEvidenceSampleCount, 0);
    for (const tier of trends.difficultyProgression) {
      assert.equal(tier.sampleCount, 0);
      assert.equal(tier.independentAccuracyPercent, null);
    }
  });

  it('tracks all six educational worlds and distinguishes curriculum stage completion from concept mastery', () => {
    const ws = makeEmptySnapshot('student-six-worlds', 'Maya Lin');
    // Complete Math Mountain Stage 1 (curriculum completion > 0) while leaving Math concepts unassessed
    ws.nodeProgress['mm-01-angles'] = {
      ...ws.nodeProgress['mm-01-angles'],
      status: 'completed',
      starsEarned: 2,
      masteryScore: 60,
      attempts: 1,
    };

    // Demonstrate strong concept mastery in Sound Island and weak concept performance in Word Forest
    let syllableRec: ConceptPerformanceRecord | undefined;
    for (let i = 0; i < 4; i++) {
      syllableRec = updateConceptMasteryRecord({
        profileId: ws.profile.id,
        conceptId: 'syllable-segmentation',
        worldId: 'sound-island',
        levelId: 'si-01-syllables',
        difficulty: 'intermediate',
        isCorrect: true,
        existingRecord: syllableRec,
        meta: { eventId: `si-ev-${i}`, timestampIso: '2026-11-29T10:00:00.000Z', hintsUsed: 0 },
      }).record;
    }

    let rootRec: ConceptPerformanceRecord | undefined;
    for (let i = 0; i < 3; i++) {
      rootRec = updateConceptMasteryRecord({
        profileId: ws.profile.id,
        conceptId: 'affixes-prefixes-suffixes',
        worldId: 'word-forest',
        levelId: 'wf-01-geometry-roots',
        difficulty: 'beginner',
        isCorrect: false,
        existingRecord: rootRec,
        meta: {
          eventId: `wf-ev-${i}`,
          timestampIso: '2026-11-28T10:00:00.000Z',
          hintsUsed: 0,
          detectedMisconceptionIds: ['affix-root-meaning-mixup'],
        },
      }).record;
    }

    ws.conceptMastery = {
      ...(syllableRec ? { 'syllable-segmentation': syllableRec } : {}),
      ...(rootRec ? { 'affixes-prefixes-suffixes': rootRec } : {}),
    };

    const worlds = computeWorldProgressSummaries(ws, REF_NOW);
    assert.equal(worlds.length, WORLDS.length);
    assert.deepEqual(
      worlds.map((w) => w.worldId),
      ['math-mountain', 'sound-island', 'word-forest', 'memory-valley', 'story-kingdom', 'focus-city']
    );

    const mathSummary = worlds.find((w) => w.worldId === 'math-mountain')!;
    assert.equal(mathSummary.completedStages, 1);
    assert.ok(mathSummary.curriculumCompletionPercent > 0);
    assert.equal(mathSummary.practicedConceptsCount, 0);
    assert.equal(mathSummary.masteredConceptsCount, 0);

    const soundSummary = worlds.find((w) => w.worldId === 'sound-island')!;
    assert.equal(soundSummary.completedStages, 0);
    assert.equal(soundSummary.curriculumCompletionPercent, 0);
    assert.equal(soundSummary.practicedConceptsCount, 1);
    assert.equal(soundSummary.masteredConceptsCount + soundSummary.proficientConceptsCount, 1);

    const wordSummary = worlds.find((w) => w.worldId === 'word-forest')!;
    assert.equal(wordSummary.practicedConceptsCount, 1);
    assert.equal(wordSummary.needsPracticeConceptsCount, 1);
  });

  it('distinguishes independent answers, assisted answers, worked solutions, and unfinished sessions accurately', () => {
    const ws = makeEmptySnapshot('student-evidence', 'Jordan Patel');

    const ev1 = makeEvidenceEvent(ws.profile.id, 'e1', {
      worldId: 'math-mountain',
      levelId: 'mm-01-angles',
      conceptIds: ['angle-types'],
      finalCorrect: true,
      hintsUsed: 0,
      viewedWorkedSolution: false,
      recordedAt: '2026-11-29T09:00:00.000Z',
    });
    const ev2 = makeEvidenceEvent(ws.profile.id, 'e2', {
      worldId: 'math-mountain',
      levelId: 'mm-01-angles',
      conceptIds: ['angle-types'],
      finalCorrect: false,
      hintsUsed: 0,
      viewedWorkedSolution: false,
      recordedAt: '2026-11-29T09:05:00.000Z',
    });
    const ev3 = makeEvidenceEvent(ws.profile.id, 'e3', {
      worldId: 'sound-island',
      levelId: 'si-01-syllables',
      conceptIds: ['syllable-segmentation'],
      finalCorrect: true,
      hintsUsed: 2,
      viewedWorkedSolution: false,
      recordedAt: '2026-11-29T10:00:00.000Z',
    });
    const ev4 = makeEvidenceEvent(ws.profile.id, 'e4', {
      worldId: 'story-kingdom',
      levelId: 'sk-01-word-problem-map',
      conceptIds: ['literal-detail-location'],
      finalCorrect: false,
      hintsUsed: 1,
      viewedWorkedSolution: true,
      recordedAt: '2026-11-29T11:00:00.000Z',
    });
    const evPaused = makeEvidenceEvent(ws.profile.id, 'e5', {
      worldId: 'focus-city',
      levelId: 'fc-01-impulse-gate',
      conceptIds: ['rule-switching-flexibility'],
      finalCorrect: false,
      isPausedOrAbandoned: true,
      recordedAt: '2026-11-29T11:30:00.000Z',
    });

    ws.performanceEvents = [ev1, ev2, ev3, ev4, evPaused];

    const pausedSession: ActivitySessionRecord = {
      compositeId: `${ws.profile.id}::fc-practice`,
      profileId: ws.profile.id,
      activityId: 'fc-practice',
      worldId: 'focus-city',
      levelId: 'fc-01-impulse-gate',
      stageType: 'practice',
      currentStepIndex: 1,
      totalSteps: 4,
      difficulty: 'beginner',
      questionIds: ['q1', 'q2', 'q3', 'q4'],
      selectedAnswers: { q1: 'a' },
      resultsByStep: { q1: true },
      hintTiersUsed: { q1: 0 },
      attemptsByStep: { q1: 1 },
      completionEventId: 'comp-fc-1',
      activityType: 'supportive-exercise',
      status: 'paused',
      startedAt: '2026-11-29T11:25:00.000Z',
      updatedAt: '2026-11-29T11:30:00.000Z',
    };
    ws.activitySessions = { [pausedSession.activityId]: pausedSession };

    const overview = computeStudentOverview(ws, REF_NOW);
    assert.equal(overview.independentAccuracy.correctCount, 1);
    assert.equal(overview.independentAccuracy.totalCount, 2);
    assert.equal(overview.independentAccuracy.accuracyPercent, 50);

    assert.equal(overview.assistedAccuracy.correctCount, 1);
    assert.equal(overview.assistedAccuracy.totalCount, 1);
    assert.equal(overview.assistedAccuracy.accuracyPercent, 100);
    assert.equal(overview.workedSolutionCount, 1);
    assert.equal(overview.unfinishedSessionsCount, 1);

    const history = buildEducatorLearningHistory(ws, REF_NOW);
    const unfinishedRow = history.find((h) => h.source === 'activity-session');
    assert.ok(unfinishedRow);
    assert.equal(unfinishedRow.evidenceBreakdown.isUnfinishedSession, true);
    assert.equal(unfinishedRow.completionStatus, 'paused');

    const workedRow = history.find((h) => h.id === 'pe-e4');
    assert.ok(workedRow);
    assert.equal(workedRow.evidenceBreakdown.workedSolutionCount, 1);
    assert.equal(workedRow.evidenceBreakdown.accuracyPercent, null);
  });

  it('filters performance trends accurately by 7d, 30d, all history, and world filter', () => {
    const ws = makeEmptySnapshot('student-trends', 'Samir Ortiz');
    ws.performanceEvents = [
      makeEvidenceEvent(ws.profile.id, 'recent', {
        worldId: 'sound-island',
        levelId: 'si-01-syllables',
        conceptIds: ['syllable-segmentation'],
        difficulty: 'beginner',
        finalCorrect: true,
        recordedAt: '2026-11-28T12:00:00.000Z', // 2 days ago
      }),
      makeEvidenceEvent(ws.profile.id, 'mid', {
        worldId: 'word-forest',
        levelId: 'wf-01-geometry-roots',
        conceptIds: ['greek-latin-roots'],
        difficulty: 'intermediate',
        finalCorrect: false,
        recordedAt: '2026-11-15T12:00:00.000Z', // 15 days ago
      }),
      makeEvidenceEvent(ws.profile.id, 'old', {
        worldId: 'memory-valley',
        levelId: 'mv-01-spatial-grid',
        conceptIds: ['spatial-position-recall'],
        difficulty: 'advanced',
        finalCorrect: true,
        recordedAt: '2026-10-10T12:00:00.000Z', // 51 days ago
      }),
    ];

    const t7 = computePerformanceTrends(ws, { window: '7d', worldFilter: 'all', referenceDateIso: REF_NOW });
    assert.equal(t7.totalEvidenceSampleCount, 1);

    const t30 = computePerformanceTrends(ws, { window: '30d', worldFilter: 'all', referenceDateIso: REF_NOW });
    assert.equal(t30.totalEvidenceSampleCount, 2);

    const tAll = computePerformanceTrends(ws, { window: 'all', worldFilter: 'all', referenceDateIso: REF_NOW });
    assert.equal(tAll.totalEvidenceSampleCount, 3);
    assert.equal(tAll.historicalMasteryChanges.length, 3);

    const tSoundOnly = computePerformanceTrends(ws, {
      window: 'all',
      worldFilter: 'sound-island',
      referenceDateIso: REF_NOW,
    });
    assert.equal(tSoundOnly.totalEvidenceSampleCount, 1);
    assert.equal(tSoundOnly.worldParticipation.length, 1);
    assert.equal(tSoundOnly.worldParticipation[0].worldId, 'sound-island');
  });

  it('distinguishes unassessed concepts from concepts needing practice and maintains per-profile isolation', () => {
    const profileA = makeEmptySnapshot('profile-a', 'Student A');
    const profileB = makeEmptySnapshot('profile-b', 'Student B');

    let failRec: ConceptPerformanceRecord | undefined;
    for (let i = 0; i < 3; i++) {
      failRec = updateConceptMasteryRecord({
        profileId: profileA.profile.id,
        conceptId: 'spatial-position-recall',
        worldId: 'memory-valley',
        levelId: 'mv-01-spatial-grid',
        difficulty: 'beginner',
        isCorrect: false,
        existingRecord: failRec,
        meta: { eventId: `a-fail-${i}`, timestampIso: '2026-11-29T10:00:00.000Z', hintsUsed: 0 },
      }).record;
    }
    profileA.conceptMastery = { 'spatial-position-recall': failRec! };

    const summariesA = buildConceptMasterySummaries(profileA, REF_NOW);
    const mvConceptA = summariesA.find((c) => c.conceptId === 'spatial-position-recall')!;
    const unassessedA = summariesA.find((c) => c.conceptId === 'angle-types')!;

    assert.equal(mvConceptA.masteryBand, 'needs-practice');
    assert.equal(mvConceptA.evidenceCount, 3);
    assert.ok(mvConceptA.masteryPercent !== null);

    assert.equal(unassessedA.masteryBand, 'unassessed');
    assert.equal(unassessedA.evidenceCount, 0);
    assert.equal(unassessedA.masteryPercent, null);

    // Profile B must remain completely isolated from Profile A
    const summariesB = buildConceptMasterySummaries(profileB, REF_NOW);
    const mvConceptB = summariesB.find((c) => c.conceptId === 'spatial-position-recall')!;
    assert.equal(mvConceptB.masteryBand, 'unassessed');
    assert.equal(mvConceptB.evidenceCount, 0);

    const backupAJson = serializeSingleProfileBackup(profileA);
    assert.ok(backupAJson.includes('Student A'));
    assert.ok(!backupAJson.includes('Student B'));
  });

  it('computes revision insights and transparent non-diagnostic educational recommendations', () => {
    const ws = makeEmptySnapshot('student-rec', 'Elena Vance');
    const dueItem: RevisionQueueItem = {
      id: `${ws.profile.id}::rev-1`,
      profileId: ws.profile.id,
      worldId: 'word-forest',
      nodeId: 'wf-01-geometry-roots',
      conceptId: 'affixes-prefixes-suffixes',
      topicTitle: 'Affixes, Prefixes & Suffixes',
      intervalDays: 3,
      easeFactor: 2.35,
      dueDate: '2026-11-28T10:00:00.000Z', // 2 days overdue
      lastReviewedAt: '2026-11-25T10:00:00.000Z',
      lastMasteryScore: 55,
      recentPerformance: [55, 65],
    };
    const upcomingItem: RevisionQueueItem = {
      id: `${ws.profile.id}::rev-2`,
      profileId: ws.profile.id,
      worldId: 'math-mountain',
      nodeId: 'mm-01-angles',
      conceptId: 'angle-types',
      topicTitle: 'Angle Types',
      intervalDays: 6,
      easeFactor: 2.5,
      dueDate: '2026-12-03T10:00:00.000Z',
      lastMasteryScore: 85,
    };
    ws.revisionQueue = [dueItem, upcomingItem];

    const misRes = updateConceptMasteryRecord({
      profileId: ws.profile.id,
      conceptId: 'affixes-prefixes-suffixes',
      worldId: 'word-forest',
      levelId: 'wf-01-geometry-roots',
      difficulty: 'beginner',
      isCorrect: false,
      meta: {
        eventId: 'mis-1',
        timestampIso: '2026-11-28T10:00:00.000Z',
        hintsUsed: 0,
        detectedMisconceptionIds: ['affix-root-meaning-mixup'],
      },
    });
    ws.conceptMastery = { 'affixes-prefixes-suffixes': misRes.record };

    const insights = buildRevisionInsights(ws, REF_NOW);
    assert.equal(insights.dueItems.length, 1);
    assert.equal(insights.upcomingItems.length, 1);
    assert.equal(insights.recentlyReviewed.length, 1);
    assert.equal(insights.dueItems[0].item.intervalDays, 3);
    assert.ok(insights.manageableSessions.length >= 1);

    const recs = buildEducatorRecommendations(ws, REF_NOW);
    assert.ok(recs.length >= 1);
    for (const r of recs) {
      assert.ok(r.reason.trim().length > 0);
      assert.ok(r.suggestedActivity.trim().length > 0);
      assert.ok(r.teachingStrategy.trim().length > 0);
      const combinedText = `${r.reason} ${r.teachingStrategy}`.toLowerCase();
      assert.ok(!combinedText.includes('adhd'));
      assert.ok(!combinedText.includes('autism'));
      assert.ok(!combinedText.includes('dyslexia diagnosis'));
      assert.ok(!combinedText.includes('iq score'));
    }
  });

  it('escapes CSV values per RFC-4180 and neutralizes spreadsheet formula injection', () => {
    assert.equal(sanitizeCsvCell('=CMD("calc")'), `"'=CMD(""calc"")"`);
    assert.equal(sanitizeCsvCell('+1+2'), "'+1+2");
    assert.equal(sanitizeCsvCell('-SUM(A1:A2)'), "'-SUM(A1:A2)");
    assert.equal(sanitizeCsvCell('@SUM(A1)'), "'@SUM(A1)");
    assert.equal(sanitizeCsvCell('\t=2+2'), "'\t=2+2");
    assert.ok(sanitizeCsvCell('   =evil()').startsWith("'   =evil()"));
    assert.equal(sanitizeCsvCell('Hello, "World"'), '"Hello, ""World"""');

    const ws = makeEmptySnapshot('student-csv', '=DangerName');
    const histEntry: LearningHistoryEntry = {
      id: 'h1',
      profileId: ws.profile.id,
      worldId: 'focus-city',
      nodeId: 'fc-01-impulse-gate',
      activityType: 'lesson',
      accuracyPercent: 90,
      xpEarned: 30,
      coinsEarned: 15,
      starsEarned: 3,
      durationMinutes: 6,
      recordedAt: '2026-11-29T12:00:00.000Z',
    };
    ws.learningHistory = [histEntry];

    const historyCsv = buildActivityHistoryCsv(buildEducatorLearningHistory(ws, REF_NOW));
    assert.ok(historyCsv.includes('Focus City'));
    assert.ok(historyCsv.includes('Date (ISO)'));

    const conceptCsv = buildConceptMasteryCsv(buildConceptMasterySummaries(ws, REF_NOW).slice(0, 5));
    assert.ok(conceptCsv.includes('Mastery Band'));
    assert.ok(conceptCsv.includes('Unassessed'));

    const worldsCsv = buildWorldProgressCsv(computeWorldProgressSummaries(ws, REF_NOW));
    assert.ok(worldsCsv.includes('Math Mountain'));
    assert.ok(worldsCsv.includes('Focus City'));

    const revCsv = buildRevisionRecommendationsCsv([]);
    assert.ok(revCsv.startsWith('Topic,World,Stage ID'));
  });

  it('builds a complete printable student progress report covering accessibility and next steps', () => {
    const ws = makeEmptySnapshot('student-report', 'Noah Bennett');
    ws.profile.settings.dyslexiaFont = true;
    ws.profile.settings.ttsEnabled = true;
    ws.profile.settings.calmFocusMode = true;

    const report = buildPrintableStudentReport(ws, { window: '30d', referenceDateIso: REF_NOW });
    assert.equal(report.studentNickname, 'Noah Bennett');
    assert.equal(report.reportingPeriodLabel, 'Last 30 Days');
    assert.equal(report.worldProgress.length, 6);
    assert.ok(report.accessibilityPreferences.some((p) => p.value.includes('Atkinson Hyperlegible')));
    assert.ok(
      report.accessibilityPreferences.some(
        (p) => p.label.includes('Focus Mode') && p.value.includes('Enabled')
      )
    );
    assert.ok(report.nonDiagnosticNotice.toLowerCase().includes('does not measure intelligence'));
  });
});
