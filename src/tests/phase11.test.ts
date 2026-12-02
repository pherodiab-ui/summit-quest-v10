import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { recommendConceptDifficulty } from '../algorithms/adaptiveDifficulty';
import {
  buildRevisionSessionPlan,
  resolveQuestionByRef,
  selectEquivalentFollowUpQuestion,
  validateRevisionItemAnswer,
} from '../algorithms/adaptiveQuestionSelector';
import { evaluateAchievements } from '../algorithms/achievementEngine';
import { updateConceptMasteryRecord } from '../algorithms/conceptMasteryEngine';
import { generateFocusCityAssessment, generateFocusCityQuestions } from '../algorithms/focusCityEngine';
import {
  generateMemoryValleyAssessment,
  generateMemoryValleyQuestions,
} from '../algorithms/memoryValleyEngine';
import {
  buildQuestEligibilityContext,
  resolveSafeQuestTargetRoute,
  rolloverAndSelectQuests,
  updateQuestsOnCompletion,
} from '../algorithms/questEngine';
import {
  buildPersonalizedRecommendations,
  getMasteredAndWeakSummary,
} from '../algorithms/recommendationEngine';
import { calculateLevelProgress } from '../algorithms/progression';
import { processActivityCompletion } from '../algorithms/rewardEngine';
import {
  doWordsRhyme,
  generateSoundIslandAssessment,
  generateSoundIslandQuestions,
  isValidSyllableCount,
} from '../algorithms/soundIslandEngine';
import {
  generateStoryKingdomAssessment,
  generateStoryKingdomQuestions,
} from '../algorithms/storyKingdomEngine';
import {
  validateDagOrdering,
  validateQuestionIntegrity,
  validateSupportiveAnswer,
} from '../algorithms/supportiveValidator';
import {
  generateWordForestAssessment,
  generateWordForestQuestions,
} from '../algorithms/wordForestEngine';
import {
  REGISTERED_STAGE_LEVEL_IDS,
  isStageRendererRegistered,
} from '../components/activities/stageRegistry';
import { ACHIEVEMENTS } from '../constants/achievements';
import {
  ALL_CONCEPT_IDS,
  ALL_UNIVERSE_CONCEPT_IDS,
  getConceptDefinition,
  getConceptDomain,
  getConceptsGroupedByStage,
} from '../constants/conceptRegistry';
import { FOCUS_CITY_DAG_SCENARIOS, FOCUS_CITY_MINI_GAME_LIST } from '../constants/focusCityContent';
import { getStagesForLevel } from '../constants/levelStages';
import { MEMORY_VALLEY_MINI_GAME_LIST } from '../constants/memoryValleyContent';
import {
  createInitialQuestsForProfile,
  createInitialSkillMasteryForProfile,
} from '../constants/quests';
import { SOUND_ISLAND_MINI_GAME_LIST, SOUND_ISLAND_WORDS } from '../constants/soundIslandContent';
import { STORY_KINGDOM_MINI_GAME_LIST } from '../constants/storyKingdomContent';
import { STORY_KINGDOM_PASSAGES } from '../constants/storyKingdomPassages';
import { WORD_FOREST_MINI_GAME_LIST } from '../constants/wordForestContent';
import { WORD_FOREST_ENTRIES } from '../constants/wordForestDataset';
import { WORLDS } from '../constants/worlds';
import { inspectBackupPayload } from '../storage/exportImport';
import {
  createDefaultAchievements,
  createDefaultNodeProgress,
  createDefaultProfile,
  createDefaultRevisionQueue,
  StudentWorkspaceSnapshot,
} from '../storage/studentRepository';
import type { DifficultyTier, ProcessedCompletionRecord, WorldId } from '../types';

function makePhase11Bundle(profileId = 'p-phase11'): {
  workspace: StudentWorkspaceSnapshot;
  processedCompletions: ProcessedCompletionRecord[];
} {
  const nodeProgress: StudentWorkspaceSnapshot['nodeProgress'] = {};
  for (const r of createDefaultNodeProgress(profileId)) nodeProgress[r.nodeId] = r;
  const achievements: StudentWorkspaceSnapshot['achievements'] = {};
  for (const r of createDefaultAchievements(profileId)) achievements[r.achievementId] = r;

  return {
    workspace: {
      profile: createDefaultProfile({ id: profileId }),
      nodeProgress,
      achievements,
      revisionQueue: createDefaultRevisionQueue(profileId),
      skillMastery: createInitialSkillMasteryForProfile(profileId),
      quests: createInitialQuestsForProfile(profileId),
      learningHistory: [],
      activitySessions: {},
      conceptMastery: {},
    },
    processedCompletions: [],
  };
}

describe('Phase 11 — Additional Educational Worlds & Cross-World Integration', () => {
  it('activates all 6 worlds (37 stages), 132 concepts, and synchronized stage renderers', () => {
    assert.equal(WORLDS.length, 6);
    const allNodes = WORLDS.flatMap((w) => w.nodes);
    assert.equal(allNodes.length, 37);
    assert.equal(REGISTERED_STAGE_LEVEL_IDS.length, 37);

    for (const node of allNodes) {
      assert.equal(isStageRendererRegistered(node.id), true, `Missing registration for ${node.id}`);
      const slots = getStagesForLevel(node);
      assert.ok(slots.every((s) => s.isImplemented), `Unimplemented slot on ${node.id}`);
    }

    assert.equal(ALL_CONCEPT_IDS.length, 85);
    assert.equal(ALL_UNIVERSE_CONCEPT_IDS.length, 132);
    assert.equal(getConceptsGroupedByStage('all').length, 37);
  });

  it('validates all 40 supportive mini-games and 5 Stage-05 boss assessments across all 3 difficulty tiers', () => {
    const tiers: DifficultyTier[] = ['beginner', 'intermediate', 'advanced'];
    assert.equal(SOUND_ISLAND_MINI_GAME_LIST.length, 8);
    assert.equal(WORD_FOREST_MINI_GAME_LIST.length, 8);
    assert.equal(MEMORY_VALLEY_MINI_GAME_LIST.length, 8);
    assert.equal(STORY_KINGDOM_MINI_GAME_LIST.length, 8);
    assert.equal(FOCUS_CITY_MINI_GAME_LIST.length, 8);

    let totalValidated = 0;

    for (const tier of tiers) {
      for (const g of SOUND_ISLAND_MINI_GAME_LIST) {
        const qs = generateSoundIslandQuestions(g.id, tier, 101, 4);
        assert.ok(qs.length > 0);
        for (const q of qs) {
          assert.deepEqual(validateQuestionIntegrity(q), [], `Integrity error on ${q.id}`);
          totalValidated += 1;
        }
      }
      for (const g of WORD_FOREST_MINI_GAME_LIST) {
        const qs = generateWordForestQuestions(
          g.id as import('../types/supportive').WordForestMiniGameId,
          tier,
          202,
          4
        );
        assert.ok(qs.length > 0);
        for (const q of qs) {
          assert.deepEqual(validateQuestionIntegrity(q), [], `Integrity error on ${q.id}`);
          totalValidated += 1;
        }
      }
      for (const g of MEMORY_VALLEY_MINI_GAME_LIST) {
        const qs = generateMemoryValleyQuestions(
          g.id as import('../types/supportive').MemoryValleyMiniGameId,
          tier,
          303,
          3
        );
        assert.ok(qs.length > 0);
        for (const q of qs) {
          assert.deepEqual(validateQuestionIntegrity(q), [], `Integrity error on ${q.id}`);
          totalValidated += 1;
        }
      }
      for (const g of STORY_KINGDOM_MINI_GAME_LIST) {
        const qs = generateStoryKingdomQuestions(
          g.id as import('../types/supportive').StoryKingdomMiniGameId,
          tier,
          404,
          4
        );
        assert.ok(qs.length > 0);
        for (const q of qs) {
          assert.deepEqual(validateQuestionIntegrity(q), [], `Integrity error on ${q.id}`);
          totalValidated += 1;
        }
      }
      for (const g of FOCUS_CITY_MINI_GAME_LIST) {
        const qs = generateFocusCityQuestions(
          g.id as import('../types/supportive').FocusCityMiniGameId,
          tier,
          505,
          4
        );
        assert.ok(qs.length > 0);
        for (const q of qs) {
          assert.deepEqual(validateQuestionIntegrity(q), [], `Integrity error on ${q.id}`);
          totalValidated += 1;
        }
      }
    }

    const assessments = [
      ...generateSoundIslandAssessment('si-05-acoustic-summit', 'boss-battle', 77),
      ...generateWordForestAssessment('wf-05-lexicon-guardian', 'boss-battle', 77),
      ...generateMemoryValleyAssessment('mv-05-memory-citadel', 'boss-battle', 77),
      ...generateStoryKingdomAssessment('sk-05-chronicle-crown', 'boss-battle', 77),
      ...generateFocusCityAssessment('fc-05-observatory-capstone', 'boss-battle', 77),
    ];
    assert.ok(assessments.length >= 25);
    for (const q of assessments) {
      assert.deepEqual(validateQuestionIntegrity(q), [], `Boss assessment error on ${q.id}`);
      totalValidated += 1;
    }

    assert.ok(totalValidated >= 450, `Expected >=450 validated questions, got ${totalValidated}`);
  });

  it('verifies Sound Island linguistic accuracy, dialect rhyme equivalence, and visual-text fallback metadata', () => {
    assert.ok(SOUND_ISLAND_WORDS.length >= 25);

    const knight = SOUND_ISLAND_WORDS.find((w) => w.word === 'knight');
    const bright = SOUND_ISLAND_WORDS.find((w) => w.word === 'bright');
    const rough = SOUND_ISLAND_WORDS.find((w) => w.word === 'rough');
    const bough = SOUND_ISLAND_WORDS.find((w) => w.word === 'bough');
    assert.ok(knight && bright && rough && bough);
    assert.equal(doWordsRhyme(knight, bright), true);
    assert.equal(doWordsRhyme(rough, bough), false);
    assert.equal(isValidSyllableCount(knight, 1), true);

    const soundQs = generateSoundIslandQuestions('syllable-sailor', 'intermediate', 15, 4);
    assert.ok(soundQs.every((q) => q.allowVisualFallback !== false));
    assert.ok(soundQs.every((q) => Boolean(q.pronunciationMetadata?.syllables?.length)));
  });

  it('verifies Word Forest >= 200 entries, Story Kingdom >= 24 balanced passages, and US/UK spelling tolerance', () => {
    assert.ok(WORD_FOREST_ENTRIES.length >= 200, `Expected >= 200 entries, got ${WORD_FOREST_ENTRIES.length}`);
    assert.ok(
      STORY_KINGDOM_PASSAGES.length >= 24,
      `Expected >= 24 passages, got ${STORY_KINGDOM_PASSAGES.length}`
    );

    const byTier = {
      beginner: STORY_KINGDOM_PASSAGES.filter((p) => p.difficulty === 'beginner').length,
      intermediate: STORY_KINGDOM_PASSAGES.filter((p) => p.difficulty === 'intermediate').length,
      advanced: STORY_KINGDOM_PASSAGES.filter((p) => p.difficulty === 'advanced').length,
    };
    assert.ok(byTier.beginner >= 8 && byTier.intermediate >= 8 && byTier.advanced >= 8);

    // US/UK spelling variant acceptance on real generated Word Forest spelling-trail question
    const variantQ = generateWordForestQuestions('spelling-trail', 'beginner', 11, 60).find(
      (q) => q.validAnswers.length >= 2
    );
    assert.ok(variantQ, 'Expected at least one beginner spelling-trail item with US/UK variants');
    const usRes = validateSupportiveAnswer(variantQ, variantQ.validAnswers[0]);
    const ukRes = validateSupportiveAnswer(variantQ, variantQ.validAnswers[1]);
    assert.equal(usRes.isCorrect, true);
    assert.equal(ukRes.isCorrect, true);
  });

  it('verifies Memory Valley seeded determinism and Focus City multi-valid DAG topological acceptance', () => {
    const mvA1 = generateMemoryValleyQuestions('sequence-bridge', 'intermediate', 909, 3);
    const mvA2 = generateMemoryValleyQuestions('sequence-bridge', 'intermediate', 909, 3);
    const mvB = generateMemoryValleyQuestions('sequence-bridge', 'intermediate', 910, 3);
    assert.deepEqual(
      mvA1.map((q) => q.id),
      mvA2.map((q) => q.id)
    );
    assert.deepEqual(
      mvA1.map((q) => q.orderedItems),
      mvA2.map((q) => q.orderedItems)
    );
    assert.notDeepEqual(
      mvA1.map((q) => q.id),
      mvB.map((q) => q.id)
    );

    const mvSpatial1 = generateMemoryValleyQuestions('spatial-explorer', 'intermediate', 909, 3);
    const mvSpatial2 = generateMemoryValleyQuestions('spatial-explorer', 'intermediate', 910, 3);
    assert.notDeepEqual(
      mvSpatial1.map((q) => q.validAnswers),
      mvSpatial2.map((q) => q.validAnswers)
    );

    const scenario = FOCUS_CITY_DAG_SCENARIOS[0];
    assert.ok(scenario.nodes.length >= 4);
    const dagQ = generateFocusCityQuestions('priority-puzzle', 'beginner', 12, 4).find(
      (q) => q.answerFormat === 'task-dag-plan' && q.dependencyNodes
    );
    assert.ok(dagQ && dagQ.dependencyNodes);
    const nodes = dagQ.dependencyNodes;

    // Build two valid topological orders when any two independent tasks can swap
    const order1: string[] = [];
    const remaining = [...nodes];
    while (remaining.length > 0) {
      const idx = remaining.findIndex((n) => n.dependsOn.every((d) => order1.includes(d)));
      assert.ok(idx >= 0);
      order1.push(remaining[idx].id);
      remaining.splice(idx, 1);
    }
    const order2: string[] = [];
    const remainingRev = [...nodes].reverse();
    while (remainingRev.length > 0) {
      const idx = remainingRev.findIndex((n) => n.dependsOn.every((d) => order2.includes(d)));
      assert.ok(idx >= 0);
      order2.push(remainingRev[idx].id);
      remainingRev.splice(idx, 1);
    }

    assert.equal(validateDagOrdering(nodes, order1).valid, true);
    assert.equal(validateDagOrdering(nodes, order2).valid, true);

    // Violating a dependency triggers dependency-order-violation misconception
    const dependentNode = nodes.find((n) => n.dependsOn.length > 0)!;
    const prereqId = dependentNode.dependsOn[0];
    const invalidOrder = [
      dependentNode.id,
      ...order1.filter((id) => id !== dependentNode.id && id !== prereqId),
      prereqId,
    ];
    const badRes = validateSupportiveAnswer(dagQ, invalidOrder.join('|'));
    assert.equal(badRes.isCorrect, false);
    assert.ok(badRes.detectedMisconceptionIds.includes('dependency-order-violation'));
  });

  it('enforces cross-world domain isolation so supportive performance or accessibility toggles never alter Math difficulty', () => {
    const baseline = makePhase11Bundle('p-domain');
    baseline.workspace.profile.settings.ttsEnabled = true;
    baseline.workspace.profile.settings.dyslexiaFont = true;
    baseline.workspace.profile.settings.calmFocusMode = true;

    const conceptMap = (baseline.workspace.conceptMastery ??= {});

    // Establish intermediate-level mastery on Math Mountain angle-types
    let mathRec = conceptMap['angle-types'];
    for (let i = 0; i < 4; i += 1) {
      mathRec = updateConceptMasteryRecord({
        existingRecord: mathRec,
        profileId: 'p-domain',
        conceptId: 'angle-types',
        worldId: 'math-mountain',
        levelId: 'mm-01-angles',
        difficulty: 'intermediate',
        isCorrect: true,
        meta: {
          questionId: `m-${i}`,
          firstAttemptCorrect: true,
          hintsUsed: 0,
          attempts: 1,
          viewedWorkedSolution: false,
          timestampIso: `2026-11-30T10:0${i}:00.000Z`,
        },
      }).record;
    }
    conceptMap['angle-types'] = mathRec;
    const beforeMathDiff = recommendConceptDifficulty({
      conceptRecord: conceptMap['angle-types'],
      preferences: baseline.workspace.profile.adaptivePreferences,
    });

    // Record repeated incorrect attempts across Word Forest, Sound Island, and Memory Valley
    const supportiveIds: Array<{ cid: 'greek-latin-roots' | 'syllable-segmentation' | 'spatial-position-recall'; wid: WorldId; lid: string }> = [
      { cid: 'greek-latin-roots', wid: 'word-forest', lid: 'wf-01-geometry-roots' },
      { cid: 'syllable-segmentation', wid: 'sound-island', lid: 'si-01-syllables' },
      { cid: 'spatial-position-recall', wid: 'memory-valley', lid: 'mv-01-spatial-grid' },
    ];
    for (const s of supportiveIds) {
      assert.notEqual(getConceptDomain(s.cid), 'geometry');
      let rec = conceptMap[s.cid];
      for (let i = 0; i < 5; i += 1) {
        rec = updateConceptMasteryRecord({
          existingRecord: rec,
          profileId: 'p-domain',
          conceptId: s.cid,
          worldId: s.wid,
          levelId: s.lid,
          difficulty: 'beginner',
          isCorrect: false,
          meta: {
            questionId: `sup-${s.cid}-${i}`,
            firstAttemptCorrect: false,
            hintsUsed: 2,
            attempts: 2,
            viewedWorkedSolution: false,
            presentationMode: s.wid === 'memory-valley' ? 'repeated' : undefined,
            timestampIso: `2026-11-30T11:0${i}:00.000Z`,
          },
        }).record;
      }
      conceptMap[s.cid] = rec;
    }

    const afterMathDiff = recommendConceptDifficulty({
      conceptRecord: conceptMap['angle-types'],
      preferences: baseline.workspace.profile.adaptivePreferences,
    });
    assert.deepEqual(afterMathDiff, beforeMathDiff);
    assert.equal(getMasteredAndWeakSummary(conceptMap, 'math-mountain').unassessedCount, 84);
    assert.equal(getMasteredAndWeakSummary(conceptMap, 'all').unassessedCount, 128);
  });

  it('builds and validates cross-world and per-world Revision Camp sessions, recommendations, quests, achievements, and v3 backups', () => {
    const bundle = makePhase11Bundle('p-cross-rev');

    // Cross-world Revision Camp plan
    const crossPlan = buildRevisionSessionPlan({
      profileId: 'p-cross-rev',
      mode: 'mixed',
      size: 'extended',
      worldFilter: 'all',
      nodeProgress: bundle.workspace.nodeProgress,
      conceptMastery: bundle.workspace.conceptMastery,
      revisionQueue: bundle.workspace.revisionQueue,
      seed: 4242,
      referenceDateIso: '2026-11-30T12:00:00.000Z',
    });
    assert.equal(crossPlan.worldFilter, 'all');
    assert.ok(crossPlan.items.length >= 6);
    const worldsInSession = new Set(crossPlan.items.map((it) => it.worldId));
    assert.ok(worldsInSession.size >= 3, 'Expected mixed all-world session to span multiple worlds');

    // Per-world Focus City Revision Camp plan + resolve + validate + equivalent follow-up
    const fcPlan = buildRevisionSessionPlan({
      profileId: 'p-cross-rev',
      mode: 'concept',
      size: 'quick',
      worldFilter: 'focus-city',
      targetConceptId: 'rule-switching-flexibility',
      nodeProgress: bundle.workspace.nodeProgress,
      conceptMastery: bundle.workspace.conceptMastery,
      revisionQueue: bundle.workspace.revisionQueue,
      seed: 5150,
      referenceDateIso: '2026-11-30T12:00:00.000Z',
    });
    assert.ok(fcPlan.items.every((it) => it.worldId === 'focus-city'));
    const ref0 = fcPlan.items[0];
    const resolved0 = resolveQuestionByRef(ref0);
    assert.ok(resolved0 && 'worldId' in resolved0 && resolved0.worldId === 'focus-city');
    const correctVal = resolved0.question.validAnswers[0];
    assert.equal(validateRevisionItemAnswer(resolved0, correctVal).isCorrect, true);
    const followUp = selectEquivalentFollowUpQuestion(ref0, [ref0.questionId]);
    assert.ok(followUp && followUp.worldId === 'focus-city');

    // Recommendations cover Math Mountain AND supportive worlds
    const recs = buildPersonalizedRecommendations({ workspace: bundle.workspace });
    assert.ok(recs.some((r) => r.worldId === 'sound-island'));
    assert.ok(recs.some((r) => r.worldId === 'word-forest'));
    assert.ok(recs.some((r) => r.worldId === 'focus-city'));

    // Quests recognize supportive-lab and supportive-exercise
    const qCtx = buildQuestEligibilityContext({
      nodeProgress: {
        ...bundle.workspace.nodeProgress,
        'si-01-syllables': {
          ...bundle.workspace.nodeProgress['si-01-syllables'],
          attempts: 1,
          status: 'completed',
        },
      },
      skillMastery: bundle.workspace.skillMastery,
    });
    assert.equal(qCtx.hasSupportiveActivity, true);

    const rolled = rolloverAndSelectQuests({
      profileId: 'p-cross-rev',
      existingQuests: bundle.workspace.quests,
      nodeProgress: {
        ...bundle.workspace.nodeProgress,
        'si-01-syllables': {
          ...bundle.workspace.nodeProgress['si-01-syllables'],
          attempts: 1,
        },
      },
      skillMastery: bundle.workspace.skillMastery,
      now: new Date('2026-11-30T10:00:00'),
    });
    const supportiveQuest = rolled.find((q) => q.questId === 'daily-supportive-lab');
    if (supportiveQuest) {
      const route = resolveSafeQuestTargetRoute(supportiveQuest, bundle.workspace.nodeProgress);
      assert.notEqual(route.worldId, 'math-mountain');
    }

    const questsToTest = rolled.some((q) => q.questType === 'explore-lab')
      ? rolled
      : [
          ...rolled,
          {
            compositeId: 'p-cross-rev::daily-supportive-lab::2026-11-30',
            profileId: 'p-cross-rev',
            questId: 'daily-supportive-lab',
            cadence: 'daily' as const,
            questType: 'explore-lab' as const,
            periodKey: '2026-11-30',
            title: 'Supportive Discovery Lab',
            description: 'Complete an interactive Explore lab or Discover lesson in any world today.',
            targetCount: 1,
            currentCount: 0,
            rewardCoins: 30,
            rewardXp: 75,
            rewardStars: 1,
            status: 'active' as const,
            completedAt: null,
            claimedAt: null,
            expiresAt: '2026-11-30T23:59:59.999Z',
          },
        ];

    const qRes = updateQuestsOnCompletion({
      quests: questsToTest,
      event: {
        completionEventId: 'sup-lab-1',
        profileId: 'p-cross-rev',
        worldId: 'sound-island',
        levelId: 'si-01-syllables',
        activityId: 'si-01-explore-lab',
        conceptId: 'syllable-segmentation',
        activityType: 'supportive-lab',
        difficulty: 1,
        correctAnswers: 5,
        incorrectAnswers: 0,
        attempts: 1,
        status: 'completed',
        completedAt: '2026-11-30T10:15:00.000Z',
      },
      isFirstLevelCompletion: false,
      mathStagesCompletedCount: 0,
      priorProcessedCompletions: [],
    });
    assert.ok(
      qRes.updatedQuests.some(
        (q) => q.questType === 'explore-lab' && q.currentCount >= 1
      )
    );

    // Complete all 5 stages of Sound Island & Word Forest -> unlock both world achievements + Universe Explorer!
    let state = bundle;
    for (const worldId of ['sound-island', 'word-forest'] as const) {
      const world = WORLDS.find((w) => w.id === worldId)!;
      for (let i = 0; i < world.nodes.length; i += 1) {
        const node = world.nodes[i];
        const conceptId = getConceptDefinition(
          ALL_UNIVERSE_CONCEPT_IDS.find((cid) => getConceptDefinition(cid).levelId === node.id)!
        ).conceptId;
        state = processActivityCompletion(
          state,
          {
            completionEventId: `complete-${node.id}`,
            profileId: 'p-cross-rev',
            worldId,
            levelId: node.id,
            activityId: `${node.id}-act`,
            conceptId,
            activityType: node.isBossBattle ? 'boss-battle' : 'supportive-exercise',
            difficulty: Math.min(5, Math.max(1, i + 1)) as 1 | 2 | 3 | 4 | 5,
            correctAnswers: 5,
            incorrectAnswers: 0,
            attempts: 1,
            status: 'completed',
            completedAt: `2026-11-30T14:0${i}:00.000Z`,
          },
          { completesLevel: true }
        ).nextState;
      }
    }

    const achEval = evaluateAchievements({
      profileId: 'p-cross-rev',
      playerLevel: calculateLevelProgress(state.workspace.profile.xp).level,
      nodeProgress: state.workspace.nodeProgress,
      skillMastery: state.workspace.skillMastery,
      processedCompletions: state.processedCompletions,
      completionEvents: [],
      existingAchievements: state.workspace.achievements,
      revisedDifficultConceptCount: 0,
      timestampIso: '2026-11-30T15:00:00.000Z',
    });
    assert.ok(ACHIEVEMENTS.some((a) => a.id === 'ach-universe-explorer'));
    assert.ok(achEval.updatedAchievements['ach-sound-island-champion']?.unlockedAt);
    assert.ok(achEval.updatedAchievements['ach-word-forest-champion']?.unlockedAt);
    assert.ok(achEval.updatedAchievements['ach-universe-explorer']?.unlockedAt);

    // Backup round-trip sanity check with multi-world data
    const backupJson = JSON.stringify({
      schemaVersion: 3,
      exportType: 'single-profile',
      exportedAt: '2026-11-30T15:05:00.000Z',
      profiles: [
        {
          profile: state.workspace.profile,
          nodeProgress: Object.values(state.workspace.nodeProgress),
          achievements: Object.values(achEval.updatedAchievements),
          revisionQueue: state.workspace.revisionQueue,
          skillMastery: state.workspace.skillMastery,
          quests: state.workspace.quests,
          learningHistory: state.workspace.learningHistory,
          activitySessions: Object.values(state.workspace.activitySessions ?? {}),
          conceptMastery: Object.values(state.workspace.conceptMastery ?? {}),
          processedCompletions: state.processedCompletions,
          performanceEvents: [],
        },
      ],
    });
    const inspected = inspectBackupPayload(backupJson, []);
    assert.equal(inspected.ok, true);
    if (inspected.ok) {
      assert.equal(
        inspected.bundles[0].nodeProgress.filter((p) => p.worldId === 'sound-island' && p.status === 'completed').length,
        5
      );
    }
  });
});
