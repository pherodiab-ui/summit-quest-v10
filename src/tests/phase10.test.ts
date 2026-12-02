import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  addCalendarDaysIso,
  buildManageableRevisionQueue,
  diffWholeDaysBetween,
  recommendConceptDifficulty,
  computeNextRevisionSchedule,
} from '../algorithms/adaptiveDifficulty';
import {
  buildRevisionSessionPlan,
  getQuestionPoolForStage,
  resolveQuestionByRef,
  selectEquivalentFollowUpQuestion,
  validateRevisionItemAnswer,
} from '../algorithms/adaptiveQuestionSelector';
import {
  classifyMasteryBand,
  evaluateEvidenceQuality,
  resolveConceptStatusBand,
  updateConceptMasteryRecord,
} from '../algorithms/conceptMasteryEngine';
import {
  detectMisconceptionsFromAttempt,
  getActiveMisconceptions,
} from '../algorithms/misconceptionEngine';
import {
  buildPersonalizedRecommendations,
  getMasteredAndWeakSummary,
} from '../algorithms/recommendationEngine';
import { processActivityCompletion } from '../algorithms/rewardEngine';
import {
  DEFAULT_ADAPTIVE_PREFERENCES,
  MASTERY_BAND_LABELS,
  SPACED_REVISION_CONFIG,
} from '../constants/adaptiveConfig';
import {
  ALL_CONCEPT_IDS,
  CONCEPT_REGISTRY,
  getConceptDefinition,
  getConceptsGroupedByStage,
  MISCONCEPTION_DEFINITIONS,
} from '../constants/conceptRegistry';
import { createInitialQuestsForProfile, createInitialSkillMasteryForProfile } from '../constants/quests';
import { normalizeProfileRecord } from '../storage/db';
import { inspectBackupPayload, serializeSingleProfileBackup } from '../storage/exportImport';
import {
  createDefaultAchievements,
  createDefaultNodeProgress,
  createDefaultProfile,
  createDefaultRevisionQueue,
  StudentWorkspaceSnapshot,
} from '../storage/studentRepository';
import type { ActivityCompletionEvent, ConceptPerformanceRecord, GeometryConceptId } from '../types';

function makeWorkspace(profileId = 'p-phase10'): StudentWorkspaceSnapshot {
  const nodeProgress: StudentWorkspaceSnapshot['nodeProgress'] = {};
  for (const r of createDefaultNodeProgress(profileId)) nodeProgress[r.nodeId] = r;
  const achievements: StudentWorkspaceSnapshot['achievements'] = {};
  for (const r of createDefaultAchievements(profileId)) achievements[r.achievementId] = r;

  return {
    profile: createDefaultProfile({ id: profileId }),
    nodeProgress,
    achievements,
    revisionQueue: createDefaultRevisionQueue(profileId),
    skillMastery: createInitialSkillMasteryForProfile(profileId),
    quests: createInitialQuestsForProfile(profileId),
    learningHistory: [],
    activitySessions: {},
    conceptMastery: {},
    performanceEvents: [],
  };
}

describe('Phase 10: Adaptive Learning, Concept Mastery, Misconceptions & Revision Camp', () => {
  it('registers all 85 concepts across Stages 01–12 and validates question pools for Stages 01–11', () => {
    assert.equal(ALL_CONCEPT_IDS.length, 85);
    const groups = getConceptsGroupedByStage();
    assert.equal(groups.length, 12);

    for (const cid of ALL_CONCEPT_IDS) {
      const def = CONCEPT_REGISTRY[cid];
      assert.ok(def.stageNumber >= 1 && def.stageNumber <= 12);
      for (const preId of def.prerequisiteConceptIds) {
        assert.ok(getConceptDefinition(preId), `Missing prerequisite ${preId} for ${cid}`);
      }
    }

    for (let stage = 1; stage <= 11; stage += 1) {
      const pool = getQuestionPoolForStage(stage, 'beginner');
      assert.ok(pool.length >= 4, `Expected question pool for stage ${stage}, got ${pool.length}`);
      const first = pool[0];
      const firstConceptId =
        'worldId' in first ? first.question.primaryConceptId : first.question.conceptId;
      const resolved = resolveQuestionByRef({
        itemIndex: 0,
        stageNumber: first.stageNumber,
        levelId: first.levelId,
        conceptId: firstConceptId,
        difficulty: first.question.difficulty,
        questionId: first.question.id,
        seed: 123,
        promptSummary: first.question.prompt,
      });
      assert.ok(resolved);
      assert.equal(resolved.question.id, first.question.id);
    }

    const summit = getConceptDefinition('summit-synthesis');
    assert.equal(summit.stageNumber, 12);
    assert.equal(summit.generatorSupport, false);
    assert.equal(getQuestionPoolForStage(12, 'beginner').length, 0);
  });

  it('Scenario A: attenuates repeated identical questions, prevents worked-solution gaming, and deduplicates events', () => {
    const cid: GeometryConceptId = 'complementary-angles';
    // Worked solution viewed -> zero mastery/confidence independence credit & cannot become mastered
    const workedRes = updateConceptMasteryRecord({
      profileId: 'u1',
      conceptId: cid,
      worldId: 'math-mountain',
      levelId: 'mm-01-angles',
      difficulty: 'beginner',
      isCorrect: true,
      meta: {
        questionId: 'q-comp-1',
        viewedWorkedSolution: true,
        eventId: 'ev-worked-1',
      },
    });
    assert.equal(workedRes.evidenceTier, 'limited');
    assert.equal(workedRes.record.evidenceCount, 0);
    assert.equal(workedRes.record.independentSuccessCount, 0);
    assert.equal(workedRes.record.confidencePercent, 0);
    assert.notEqual(workedRes.record.statusBand, 'mastered');

    // Duplicate eventId ignored cleanly
    const dupRes = updateConceptMasteryRecord({
      profileId: 'u1',
      conceptId: cid,
      worldId: 'math-mountain',
      levelId: 'mm-01-angles',
      difficulty: 'beginner',
      isCorrect: true,
      existingRecord: workedRes.record,
      meta: { questionId: 'q-comp-1', eventId: 'ev-worked-1' },
    });
    assert.equal(dupRes.duplicateIgnored, true);
    assert.equal(dupRes.record, workedRes.record);

    // First independent success anchors score, never jumps straight to mastered (needs >= 3 evidence & >= 2 independent)
    const firstIndep = updateConceptMasteryRecord({
      profileId: 'u1',
      conceptId: cid,
      worldId: 'math-mountain',
      levelId: 'mm-01-angles',
      difficulty: 'beginner',
      isCorrect: true,
      meta: {
        questionId: 'q-comp-1',
        firstAttemptCorrect: true,
        hintsUsed: 0,
        eventId: 'ev-indep-1',
      },
    });
    assert.equal(firstIndep.evidenceTier, 'strong');
    assert.equal(firstIndep.record.evidenceCount, 1);
    assert.notEqual(firstIndep.record.statusBand, 'mastered');

    // Repeating exact same questionId yields attenuated evidence & delta
    const repeatSame = updateConceptMasteryRecord({
      profileId: 'u1',
      conceptId: cid,
      worldId: 'math-mountain',
      levelId: 'mm-01-angles',
      difficulty: 'beginner',
      isCorrect: true,
      existingRecord: firstIndep.record,
      meta: {
        questionId: 'q-comp-1',
        firstAttemptCorrect: true,
        hintsUsed: 0,
        eventId: 'ev-repeat-1',
      },
    });
    assert.equal(repeatSame.evidenceTier, 'limited');
    assert.ok((repeatSame.record.evidenceCount ?? 0) < 2);
    assert.ok(repeatSame.record.masteryPercent - firstIndep.record.masteryPercent <= 5);
  });

  it('Scenario B: caps isolated wrong-answer penalty on high-mastery concepts and avoids harsh schedule collapse', () => {
    const cid: GeometryConceptId = 'interior-angle-sum';
    let rec: ConceptPerformanceRecord | undefined;

    for (let i = 1; i <= 4; i += 1) {
      rec = updateConceptMasteryRecord({
        profileId: 'u-high',
        conceptId: cid,
        worldId: 'math-mountain',
        levelId: 'mm-03-triangle-properties',
        difficulty: 'intermediate',
        isCorrect: true,
        existingRecord: rec,
        meta: {
          questionId: `q-int-${i}`,
          firstAttemptCorrect: true,
          hintsUsed: 0,
          eventId: `ev-int-${i}`,
        },
      }).record;
    }

    assert.ok(rec && rec.masteryPercent >= 85);
    assert.equal(rec.statusBand, 'mastered');
    const prevScore = rec.masteryPercent;

    // Single isolated mistake on high-mastery concept drops by at most 5 points
    const afterSlip = updateConceptMasteryRecord({
      profileId: 'u-high',
      conceptId: cid,
      worldId: 'math-mountain',
      levelId: 'mm-03-triangle-properties',
      difficulty: 'intermediate',
      isCorrect: false,
      existingRecord: rec,
      meta: { questionId: 'q-int-5', eventId: 'ev-int-slip' },
    }).record;

    assert.ok(prevScore - afterSlip.masteryPercent <= 5);
    assert.ok(afterSlip.masteryPercent >= 80);

    // Mature review history steps back gently instead of resetting all the way to 1 day
    const matureQueue = computeNextRevisionSchedule(
      {
        id: 'u-high::rev-interior',
        profileId: 'u-high',
        worldId: 'math-mountain',
        nodeId: 'mm-03-triangle-properties',
        conceptId: cid,
        topicTitle: 'Interior Angle Sum',
        intervalDays: 30,
        easeFactor: 2.5,
        dueDate: '2026-11-30T00:00:00.000Z',
        lastMasteryScore: 95,
        successfulReviewCount: 4,
      },
      afterSlip.masteryPercent,
      '2026-11-30T12:00:00.000Z',
      { isCorrect: false }
    );
    assert.ok(matureQueue.intervalDays >= 3);
  });

  it('Scenario C: detects specific mathematical misconceptions gently and resolves them after independent accuracy', () => {
    const misc1 = detectMisconceptionsFromAttempt({
      conceptId: 'complementary-angles',
      isCorrect: false,
      submittedValue: '150',
      expectedValue: '60',
    });
    assert.ok(misc1.includes('complementary-supplementary-swap'));

    const misc2 = detectMisconceptionsFromAttempt({
      conceptId: 'area-scaling',
      isCorrect: false,
      submittedValue: 'linear-scale-trap',
      expectedValue: '40',
    });
    assert.ok(misc2.includes('area-linear-scaling-error'));

    const misc3 = detectMisconceptionsFromAttempt({
      conceptId: 'equilateral-triangles',
      isCorrect: false,
      submittedValue: 'equilateral-not-isosceles',
      expectedValue: 'yes',
    });
    assert.ok(misc3.includes('equilateral-not-isosceles'));

    // Verify zero shaming language across all 25 misconception definitions
    for (const def of Object.values(MISCONCEPTION_DEFINITIONS)) {
      assert.ok(!/lazy|dumb|stupid|failing|bad at/i.test(def.supportiveGuidance));
      assert.ok(!/clinical|disorder|diagnos/i.test(def.studentSummary));
    }

    // Record misconception then resolve it upon independent correct solution
    const ws = makeWorkspace('u-misc');
    const step1 = updateConceptMasteryRecord({
      profileId: ws.profile.id,
      conceptId: 'complementary-angles',
      worldId: 'math-mountain',
      levelId: 'mm-01-angles',
      difficulty: 'beginner',
      isCorrect: false,
      expectedValue: '60',
      meta: {
        questionId: 'q-c-misc',
        submittedValue: '150',
        eventId: 'ev-m-1',
      },
    });
    assert.equal(getActiveMisconceptions(step1.record.activeMisconceptions).length, 1);

    ws.conceptMastery = { 'complementary-angles': step1.record };
    const recs = buildPersonalizedRecommendations({ workspace: ws });
    assert.ok(recs.some((r) => r.kind === 'misconception-practice'));

    const resolvedStep = updateConceptMasteryRecord({
      profileId: ws.profile.id,
      conceptId: 'complementary-angles',
      worldId: 'math-mountain',
      levelId: 'mm-01-angles',
      difficulty: 'beginner',
      isCorrect: true,
      existingRecord: step1.record,
      meta: {
        questionId: 'q-c-fresh',
        firstAttemptCorrect: true,
        hintsUsed: 0,
        eventId: 'ev-m-2',
      },
    });
    assert.equal(getActiveMisconceptions(resolvedStep.record.activeMisconceptions).length, 0);
  });

  it('Scenario D: adjusts adaptive difficulty by max 1 tier with cooldown hysteresis and respects manual overrides', () => {
    const cid: GeometryConceptId = 'missing-hypotenuse';
    let rec: ConceptPerformanceRecord | undefined;

    for (let i = 1; i <= 3; i += 1) {
      rec = updateConceptMasteryRecord({
        profileId: 'u-diff',
        conceptId: cid,
        worldId: 'math-mountain',
        levelId: 'mm-09-pythagorean',
        difficulty: 'beginner',
        isCorrect: true,
        existingRecord: rec,
        meta: {
          questionId: `q-hyp-${i}`,
          firstAttemptCorrect: true,
          hintsUsed: 0,
          eventId: `ev-hyp-${i}`,
        },
      }).record;
    }

    assert.equal(rec?.recommendedDifficulty, 'intermediate');
    assert.equal(rec?.difficultyCooldownRemaining, 2);

    // Cooldown prevents immediate double-jump even on further successes until exhausted
    const recAfterCooldown = updateConceptMasteryRecord({
      profileId: 'u-diff',
      conceptId: cid,
      worldId: 'math-mountain',
      levelId: 'mm-09-pythagorean',
      difficulty: 'intermediate',
      isCorrect: true,
      existingRecord: rec,
      meta: {
        questionId: 'q-hyp-4',
        firstAttemptCorrect: true,
        hintsUsed: 0,
        eventId: 'ev-hyp-4',
      },
    }).record;
    assert.equal(recAfterCooldown.recommendedDifficulty, 'intermediate');

    // Manual override and adaptive toggle both respected deterministically
    const manualChoice = recommendConceptDifficulty({
      conceptRecord: recAfterCooldown,
      preferences: { ...DEFAULT_ADAPTIVE_PREFERENCES, practiceMode: 'manual', preferredDifficulty: 'advanced' },
    });
    assert.equal(manualChoice.mode, 'manual');
    assert.equal(manualChoice.difficulty, 'advanced');
  });

  it('Scenario E: accessibility settings (TTS, Dyslexia font, Calm Focus, Reduced Motion) never penalize mastery, difficulty, or rewards', () => {
    const cid: GeometryConceptId = 'aa-similarity';
    const standardWs = makeWorkspace('u-std');
    const accessWs = makeWorkspace('u-acc');
    accessWs.profile.settings = {
      ...accessWs.profile.settings,
      theme: 'warm-paper',
      dyslexiaFont: true,
      largeText: true,
      reducedMotion: true,
      calmFocusMode: true,
      ttsEnabled: true,
      ttsRate: 0.85,
    };

    const mStd = updateConceptMasteryRecord({
      profileId: standardWs.profile.id,
      conceptId: cid,
      worldId: 'math-mountain',
      levelId: 'mm-08-similarity',
      difficulty: 'intermediate',
      isCorrect: true,
      meta: { questionId: 'q-sim-1', firstAttemptCorrect: true, hintsUsed: 0, eventId: 'ev-a1' },
    });
    const mAcc = updateConceptMasteryRecord({
      profileId: accessWs.profile.id,
      conceptId: cid,
      worldId: 'math-mountain',
      levelId: 'mm-08-similarity',
      difficulty: 'intermediate',
      isCorrect: true,
      meta: { questionId: 'q-sim-1', firstAttemptCorrect: true, hintsUsed: 0, eventId: 'ev-a1' },
    });
    assert.equal(mStd.record.masteryPercent, mAcc.record.masteryPercent);
    assert.equal(mStd.record.confidencePercent, mAcc.record.confidencePercent);

    const eventStd: ActivityCompletionEvent = {
      completionEventId: 'evt-acc-parity',
      profileId: standardWs.profile.id,
      worldId: 'math-mountain',
      levelId: 'mm-01-angles',
      activityId: 'mm-01-challenge',
      conceptId: 'angle-types',
      activityType: 'geometry-problem',
      difficulty: 2,
      correctAnswers: 8,
      incorrectAnswers: 0,
      attempts: 8,
      status: 'completed',
      completedAt: '2026-11-30T10:00:00.000Z',
    };
    const eventAcc: ActivityCompletionEvent = { ...eventStd, profileId: accessWs.profile.id };

    const outStd = processActivityCompletion(
      { workspace: standardWs, processedCompletions: [] },
      eventStd,
      { completesLevel: true }
    );
    const outAcc = processActivityCompletion(
      { workspace: accessWs, processedCompletions: [] },
      eventAcc,
      { completesLevel: true }
    );
    assert.equal(outStd.outcome.rewards.xpEarned, outAcc.outcome.rewards.xpEarned);
    assert.equal(outStd.outcome.rewards.coinsEarned, outAcc.outcome.rewards.coinsEarned);
  });

  it('Scenario F: pausing or leaving an activity mid-way incurs zero mastery, confidence, or revision penalty', () => {
    const cid: GeometryConceptId = 'triangle-inequality';
    const initial = updateConceptMasteryRecord({
      profileId: 'u-pause',
      conceptId: cid,
      worldId: 'math-mountain',
      levelId: 'mm-03-triangle-properties',
      difficulty: 'beginner',
      isCorrect: true,
      meta: { questionId: 'q-ti-1', firstAttemptCorrect: true, hintsUsed: 0, eventId: 'ev-ti-1' },
    }).record;

    const paused = updateConceptMasteryRecord({
      profileId: 'u-pause',
      conceptId: cid,
      worldId: 'math-mountain',
      levelId: 'mm-03-triangle-properties',
      difficulty: 'beginner',
      isCorrect: false,
      existingRecord: initial,
      meta: { isPausedOrAbandoned: true },
    });

    assert.equal(paused.pausedIgnored, true);
    assert.equal(paused.evidenceEvent, null);
    assert.equal(paused.record.masteryPercent, initial.masteryPercent);
    assert.equal(paused.record.confidencePercent, initial.confidencePercent);
    assert.equal(evaluateEvidenceQuality({ isCorrect: false, isPausedOrAbandoned: true }), 'none');
  });

  it('Scenario G: Revision Camp generates seeded deterministic plans, excludes locked stages, provides follow-ups, and caps daily revision XP/coins', () => {
    const ws = makeWorkspace('u-rev');
    // Only mm-01-angles is unlocked by default
    const planA = buildRevisionSessionPlan({
      profileId: ws.profile.id,
      mode: 'mixed',
      size: 'standard',
      nodeProgress: ws.nodeProgress,
      conceptMastery: ws.conceptMastery,
      revisionQueue: ws.revisionQueue,
      seed: 4242,
      referenceDateIso: '2026-11-30T12:00:00.000Z',
    });
    const planB = buildRevisionSessionPlan({
      profileId: ws.profile.id,
      mode: 'mixed',
      size: 'standard',
      nodeProgress: ws.nodeProgress,
      conceptMastery: ws.conceptMastery,
      revisionQueue: ws.revisionQueue,
      seed: 4242,
      referenceDateIso: '2026-11-30T12:00:00.000Z',
    });

    assert.equal(planA.items.length, 5);
    assert.deepEqual(
      planA.items.map((i) => i.questionId),
      planB.items.map((i) => i.questionId)
    );
    assert.ok(planA.items.every((i) => i.stageNumber === 1));

    // Confirm validation works cleanly for resolved items and follow-ups differ from current ID
    const firstResolved = resolveQuestionByRef(planA.items[0]);
    assert.ok(firstResolved);
    const followUp = selectEquivalentFollowUpQuestion(planA.items[0], [planA.items[0].questionId]);
    assert.ok(followUp);
    assert.notEqual(followUp.questionId, planA.items[0].questionId);
    assert.equal(followUp.isEquivalentFollowUp, true);

    const expectedValue =
      'worldId' in firstResolved
        ? firstResolved.question.validAnswers[0]
        : firstResolved.question.correctValue;
    const validated = validateRevisionItemAnswer(
      firstResolved,
      expectedValue
    );
    assert.equal(validated.validInput, true);

    // Reward cap: max 2 rewarded targeted-revision completions per day
    let currentWs = ws;
    let processed: import('../types').ProcessedCompletionRecord[] = [];
    for (let i = 1; i <= 3; i += 1) {
      const res = processActivityCompletion(
        { workspace: currentWs, processedCompletions: processed },
        {
          completionEventId: `rev-daily-${i}`,
          profileId: currentWs.profile.id,
          worldId: 'math-mountain',
          levelId: 'mm-01-angles',
          activityId: `rev-act-${i}`,
          conceptId: 'angle-types',
          activityType: 'targeted-revision',
          difficulty: 1,
          correctAnswers: 5,
          incorrectAnswers: 0,
          attempts: 5,
          status: 'completed',
          completedAt: `2026-11-30T10:0${i}:00.000Z`,
        }
      );
      currentWs = res.nextState.workspace;
      processed = res.nextState.processedCompletions;
      if (i <= 2) {
        assert.ok(res.outcome.rewards.xpEarned > 0);
      } else {
        assert.equal(res.outcome.rewards.xpEarned, 0);
        assert.equal(res.outcome.rewards.coinsEarned, 0);
      }
    }
  });

  it('Scenario H: bounds spaced revision intervals (1..60d) and caps backlog priority queue after long absence', () => {
    const d0 = '2026-10-01T12:00:00.000Z';
    const d14 = addCalendarDaysIso(d0, 14);
    assert.equal(diffWholeDaysBetween(d0, d14), 14);

    // Climbing ladder hits configurable ceiling (60 days)
    let qItem = createDefaultRevisionQueue('u-space')[0];
    for (let i = 0; i < 8; i += 1) {
      qItem = computeNextRevisionSchedule(qItem, 92, '2026-10-01T12:00:00.000Z', {
        evidenceTier: 'strong',
        isCorrect: true,
      });
    }
    assert.equal(qItem.intervalDays, SPACED_REVISION_CONFIG.maxIntervalDays);

    // Many overdue items after 45 days absent -> cleanly bounded to <= 5 items
    const ws = makeWorkspace('u-backlog');
    const manyDue = Array.from({ length: 12 }, (_, idx) => ({
      id: `u-backlog::q-${idx}`,
      profileId: 'u-backlog',
      worldId: 'math-mountain' as const,
      nodeId: 'mm-01-angles',
      conceptId: 'angle-types' as GeometryConceptId,
      topicTitle: `Topic ${idx}`,
      intervalDays: 1,
      easeFactor: 2.5,
      dueDate: '2026-09-01T00:00:00.000Z',
      lastMasteryScore: 50 + idx,
    }));
    const prioritized = buildManageableRevisionQueue(
      manyDue,
      ws.conceptMastery,
      ws.nodeProgress,
      '2026-11-30T12:00:00.000Z'
    );
    assert.equal(prioritized.length, SPACED_REVISION_CONFIG.maxBacklogRecommendations);
    assert.ok(prioritized.every((p) => p.isDue));
  });

  it('Scenario I: normalizes legacy profiles, validates schemaVersion 3 backup roundtrip, and isolates profiles', () => {
    const legacyProfileRaw = createDefaultProfile({ id: 'u-legacy', displayName: 'Jordan' });
    delete (legacyProfileRaw as Partial<typeof legacyProfileRaw>).adaptivePreferences;
    const normalized = normalizeProfileRecord(legacyProfileRaw);
    assert.deepEqual(normalized.adaptivePreferences, DEFAULT_ADAPTIVE_PREFERENCES);

    const wsA = makeWorkspace('prof-a');
    wsA.conceptMastery = {
      'angle-types': updateConceptMasteryRecord({
        profileId: 'prof-a',
        conceptId: 'angle-types',
        worldId: 'math-mountain',
        levelId: 'mm-01-angles',
        difficulty: 'beginner',
        isCorrect: true,
        meta: { questionId: 'q-p1', eventId: 'ev-p1' },
      }).record,
    };

    const json = serializeSingleProfileBackup(wsA);
    const parsed = JSON.parse(json);
    assert.equal(parsed.schemaVersion, 3);

    const inspected = inspectBackupPayload(json, [createDefaultProfile({ id: 'prof-b', displayName: 'Other' })]);
    assert.equal(inspected.ok, true);
    if (inspected.ok) {
      assert.equal(inspected.sourceVersion, 3);
      assert.equal(inspected.bundles[0].conceptMastery?.length, 1);
      assert.equal(inspected.bundles[0].conceptMastery?.[0].compositeId, 'prof-a::angle-types');
    }

    // Dual-coded student-friendly mastery band labels exist for all 5 bands
    assert.equal(classifyMasteryBand(0, 0, 0), 'unassessed');
    assert.equal(resolveConceptStatusBand(undefined), 'unassessed');
    assert.ok(Object.keys(MASTERY_BAND_LABELS).length === 5);
  });

  it('Scenario J: follows recommendation priority hierarchy and provides cumulative review when all 12 stages complete', () => {
    const freshWs = makeWorkspace('u-fresh');
    const freshRecs = buildPersonalizedRecommendations({ workspace: freshWs });
    assert.ok(freshRecs.length >= 1);
    assert.equal(freshRecs[0].kind, 'continue-progression');
    assert.equal(freshRecs[0].levelId, 'mm-01-angles');

    // Summary on fresh profile marks all 85 unassessed
    const freshSummary = getMasteredAndWeakSummary(freshWs.conceptMastery);
    assert.equal(freshSummary.unassessedCount, 85);

    // Complete all 12 stages -> switches progression recommendation to Summit Explorer Mixed Review cleanly
    const graduatedWs = makeWorkspace('u-grad');
    for (const key of Object.keys(graduatedWs.nodeProgress)) {
      graduatedWs.nodeProgress[key] = {
        ...graduatedWs.nodeProgress[key],
        status: 'completed',
        starsEarned: 3,
      };
    }
    const gradRecs = buildPersonalizedRecommendations({ workspace: graduatedWs });
    const mixedRec = gradRecs.find((r) => r.id === 'rec-summit-graduated-mixed');
    assert.ok(mixedRec);
    assert.equal(mixedRec.stageType, 'revision-camp');
    assert.equal(mixedRec.revisionMode, 'mixed');
  });
});
