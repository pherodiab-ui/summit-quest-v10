import {
  ALL_CONCEPT_IDS,
  ALL_UNIVERSE_CONCEPT_IDS,
  getConceptDefinition,
  getConceptsByLevelId,
  MISCONCEPTION_DEFINITIONS,
} from '../constants/conceptRegistry';
import { isStageRendererRegistered } from '../components/activities/stageRegistry';
import { WORLDS } from '../constants/worlds';
import type { StudentWorkspaceSnapshot } from '../storage/studentRepository';
import type {
  LearningRecommendation,
  RevisionSessionState,
} from '../types/adaptive';
import type { ConceptPerformanceRecord } from '../types/activity';
import type { EducationalConceptId } from '../types/supportive';
import type { LevelNodeDefinition, WorldId } from '../types/world';
import { buildManageableRevisionQueue, recommendConceptDifficulty } from './adaptiveDifficulty';
import { resolveConceptStatusBand } from './conceptMasteryEngine';
import { getNextRecommendedNode, isNodeUnlocked } from './curriculum';
import { getActiveMisconceptions } from './misconceptionEngine';

export interface BuildRecommendationsOptions {
  workspace: StudentWorkspaceSnapshot;
  unfinishedRevisionSession?: RevisionSessionState | null;
  referenceDateIso?: string;
}

const ALL_WORLD_NODES: LevelNodeDefinition[] = WORLDS.flatMap((w) => w.nodes);

function findWorldNode(levelId: string): LevelNodeDefinition | undefined {
  return ALL_WORLD_NODES.find((n) => n.id === levelId);
}

function getStageTitle(levelId: string): string {
  return findWorldNode(levelId)?.title ?? levelId;
}

function getWorldName(worldId: WorldId): string {
  return WORLDS.find((w) => w.id === worldId)?.name ?? worldId;
}

/**
 * Centralized personalized recommendation engine following Phase 10 priority hierarchy:
 * 1. Unfinished educational activity (curriculum stage or Revision Camp session)
 * 2. Prerequisite concept requiring support
 * 3. Scheduled spaced revision activity
 * 4. Recently observed misconception practice
 * 5. Continuing normal curriculum progression
 * 6. Optional stretch challenge
 */
export function buildPersonalizedRecommendations(
  options: BuildRecommendationsOptions
): LearningRecommendation[] {
  const { workspace } = options;
  const referenceDateIso = options.referenceDateIso ?? new Date().toISOString();
  const recommendations: LearningRecommendation[] = [];
  const { profile, nodeProgress, activitySessions, revisionQueue, conceptMastery } = workspace;
  const prefs = profile.adaptivePreferences;

  // 1. Unfinished revision session
  if (
    options.unfinishedRevisionSession &&
    options.unfinishedRevisionSession.status !== 'completed' &&
    options.unfinishedRevisionSession.items.length > 0
  ) {
    const rev = options.unfinishedRevisionSession;
    const currentRef = rev.items[rev.currentIndex];
    const firstConcept = currentRef?.conceptId ?? rev.targetConceptId;
    const revWorldId: WorldId =
      rev.worldFilter && rev.worldFilter !== 'all'
        ? rev.worldFilter
        : currentRef?.worldId ?? 'math-mountain';
    recommendations.push({
      id: `rec-resume-rev-${rev.sessionId}`,
      kind: 'resume-unfinished',
      conceptId: firstConcept,
      worldId: revWorldId,
      levelId: currentRef?.levelId ?? 'mm-01-angles',
      stageType: 'revision-camp',
      revisionMode: rev.mode,
      title: 'Resume Your Revision Camp Session',
      reason: `Pick up right where you paused (${rev.currentIndex + 1} of ${rev.items.length}).`,
      details: 'Your exact questions and prior progress are saved so you can finish at your own pace.',
      suggestedDifficulty: currentRef?.difficulty ?? 'beginner',
      estimatedMinutes: Math.max(2, rev.items.length - rev.currentIndex),
      available: true,
      priorityScore: 100,
    });
  }

  // 1b. Unfinished stage activities (only for unlocked & implemented stages across all 6 worlds)
  const unfinishedSessions = Object.values(activitySessions ?? {})
    .filter((s) => (s.status === 'paused' || s.status === 'in_progress') && isStageRendererRegistered(s.levelId))
    .filter((s) => {
      const node = findWorldNode(s.levelId);
      return node ? isNodeUnlocked(node, nodeProgress) : false;
    })
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  if (unfinishedSessions.length > 0) {
    const s = unfinishedSessions[0];
    const stageConcepts = getConceptsByLevelId(s.levelId);
    recommendations.push({
      id: `rec-resume-${s.activityId}`,
      kind: 'resume-unfinished',
      conceptId: stageConcepts[0]?.conceptId,
      worldId: s.worldId,
      levelId: s.levelId,
      stageType: s.stageType,
      title: `Continue ${getStageTitle(s.levelId)}`,
      reason: `Continue your unfinished ${getWorldName(s.worldId)} ${s.stageType} activity without losing progress.`,
      details: `Saved step ${s.currentStepIndex + 1} with your previous choices intact.`,
      suggestedDifficulty: s.difficulty,
      estimatedMinutes: 5,
      available: true,
      priorityScore: 95,
    });
  }

  // 2. Prerequisite concept requiring support for unlocked upcoming work (domain-isolated per concept)
  const nextCurriculumNode = getNextRecommendedNode('math-mountain', nodeProgress);
  const weakConcepts = Object.values(conceptMastery ?? {})
    .filter((rec) => {
      const band = resolveConceptStatusBand(rec);
      return band === 'needs-practice' || rec.masteryPercent < 55;
    })
    .filter((rec) => {
      const node = findWorldNode(rec.levelId);
      return node ? isNodeUnlocked(node, nodeProgress) : false;
    })
    .sort((a, b) => a.masteryPercent - b.masteryPercent);

  if (weakConcepts.length > 0) {
    const targetRec = weakConcepts[0];
    const def = getConceptDefinition(targetRec.conceptId);
    const diff = recommendConceptDifficulty({ conceptRecord: targetRec, preferences: prefs });
    const worldNextNode = getNextRecommendedNode(def.worldId, nodeProgress);
    const nextStageLabel = worldNextNode
      ? worldNextNode.title
      : nextCurriculumNode
      ? nextCurriculumNode.title
      : `${getWorldName(def.worldId)} stages`;
    recommendations.push({
      id: `rec-prereq-${targetRec.conceptId}`,
      kind: 'prerequisite-support',
      conceptId: targetRec.conceptId,
      worldId: def.worldId,
      levelId: def.levelId,
      stageType: 'revision-camp',
      revisionMode: 'concept',
      title: `Strengthen ${def.displayName}`,
      reason: `Practice ${def.displayName.toLowerCase()} in ${getWorldName(def.worldId)} before your next ${nextStageLabel.toLowerCase()} step.`,
      details: `Recent accuracy is ${targetRec.masteryPercent}%. A quick guided review helps build steady confidence.`,
      suggestedDifficulty: diff.difficulty,
      estimatedMinutes: 4,
      available: true,
      priorityScore: 86,
    });
  }

  // 3. Scheduled spaced revision activity (when preference allows)
  if (prefs?.showRevisionRecommendations !== false) {
    const prioritizedQueue = buildManageableRevisionQueue(
      revisionQueue,
      conceptMastery,
      nodeProgress,
      referenceDateIso
    );
    const dueItem = prioritizedQueue.find((entry) => entry.isDue);
    if (dueItem) {
      const targetConcept: EducationalConceptId =
        dueItem.item.conceptId ?? getConceptsByLevelId(dueItem.item.nodeId)[0]?.conceptId ?? 'angle-types';
      const cRec = conceptMastery?.[targetConcept];
      const diff = recommendConceptDifficulty({ conceptRecord: cRec, preferences: prefs });
      recommendations.push({
        id: `rec-rev-${dueItem.item.id}`,
        kind: 'due-revision',
        conceptId: targetConcept,
        worldId: dueItem.item.worldId,
        levelId: dueItem.item.nodeId,
        stageType: 'revision-camp',
        revisionMode: 'recommended',
        title: `Review ${dueItem.item.topicTitle}`,
        reason: `Revisit ${dueItem.item.topicTitle} (${getWorldName(dueItem.item.worldId)}) to strengthen long-term recall.`,
        details: dueItem.reason,
        suggestedDifficulty: diff.difficulty,
        estimatedMinutes: 4,
        available: true,
        priorityScore: 80,
      });
    }
  }

  // 4. Recently observed misconception practice (across all worlds)
  const conceptsWithMisconceptions = Object.values(conceptMastery ?? {})
    .map((rec) => ({
      rec,
      active: getActiveMisconceptions(rec.activeMisconceptions),
    }))
    .filter((entry) => entry.active.length > 0)
    .sort((a, b) => b.active[0].count - a.active[0].count);

  if (conceptsWithMisconceptions.length > 0) {
    const { rec, active } = conceptsWithMisconceptions[0];
    const topMisc = MISCONCEPTION_DEFINITIONS[active[0].misconceptionId];
    const def = getConceptDefinition(rec.conceptId);
    recommendations.push({
      id: `rec-misc-${rec.conceptId}-${topMisc.id}`,
      kind: 'misconception-practice',
      conceptId: rec.conceptId,
      worldId: def.worldId,
      levelId: def.levelId,
      stageType:
        topMisc.recommendedIntervention === 'lesson'
          ? 'discover'
          : topMisc.recommendedIntervention === 'explore'
          ? 'explore'
          : 'revision-camp',
      revisionMode: 'misconception',
      title: `Revisit ${def.displayName}`,
      reason: topMisc.supportiveGuidance,
      details: `${topMisc.studentSummary} Short guided examples target this pattern gently.`,
      suggestedDifficulty: 'beginner',
      estimatedMinutes: 4,
      available: true,
      priorityScore: 76,
    });
  }

  // 5. Continue normal curriculum progression (Math Mountain + all 5 supportive worlds)
  const all12Done = WORLDS[0].nodes.every(
    (node) => nodeProgress[node.id]?.status === 'completed'
  );

  if (all12Done) {
    recommendations.push({
      id: 'rec-summit-graduated-mixed',
      kind: 'continue-progression',
      conceptId: 'summit-synthesis',
      worldId: 'math-mountain',
      levelId: 'mm-12-summit-boss',
      stageType: 'revision-camp',
      revisionMode: 'mixed',
      title: 'Summit Explorer Mixed Review',
      reason: 'All 12 Math Mountain stages completed! Keep skills sharp with mixed revision challenges.',
      details: 'Revisit geometry concepts across all 11 core stages at your own pace without re-locking stages.',
      suggestedDifficulty: 'intermediate',
      estimatedMinutes: 5,
      available: true,
      priorityScore: 72,
    });
  } else if (nextCurriculumNode) {
    const isFreshProfile =
      workspace.learningHistory.length === 0 &&
      Object.keys(conceptMastery ?? {}).length === 0;
    const nodeConcepts = getConceptsByLevelId(nextCurriculumNode.id);
    const firstRec: ConceptPerformanceRecord | undefined = nodeConcepts
      .map((c) => conceptMastery?.[c.conceptId])
      .find(Boolean);
    const diff = recommendConceptDifficulty({ conceptRecord: firstRec, preferences: prefs });

    recommendations.push({
      id: `rec-next-${nextCurriculumNode.id}`,
      kind: 'continue-progression',
      conceptId: nodeConcepts[0]?.conceptId,
      worldId: 'math-mountain',
      levelId: nextCurriculumNode.id,
      stageType:
        nodeProgress[nextCurriculumNode.id]?.status === 'in_progress'
          ? 'practice'
          : 'discover',
      title: `Next Stage: ${nextCurriculumNode.title}`,
      reason: isFreshProfile
        ? 'Start your Math Mountain adventure with Angles & Transversal Ridges.'
        : `Continue your Math Mountain climb in ${nextCurriculumNode.title}.`,
      details: `${nextCurriculumNode.subtitle}. Estimated ${nextCurriculumNode.estimatedMinutes} minutes.`,
      suggestedDifficulty: diff.difficulty,
      estimatedMinutes: nextCurriculumNode.estimatedMinutes,
      available: isStageRendererRegistered(nextCurriculumNode.id),
      priorityScore: 70,
    });
  }

  for (const world of WORLDS.slice(1)) {
    const nextSupportNode = getNextRecommendedNode(world.id, nodeProgress);
    if (!nextSupportNode) continue;
    const nodeConcepts = getConceptsByLevelId(nextSupportNode.id);
    const firstRec: ConceptPerformanceRecord | undefined = nodeConcepts
      .map((c) => conceptMastery?.[c.conceptId])
      .find(Boolean);
    const diff = recommendConceptDifficulty({ conceptRecord: firstRec, preferences: prefs });
    const inProgress = nodeProgress[nextSupportNode.id]?.status === 'in_progress';
    recommendations.push({
      id: `rec-next-${nextSupportNode.id}`,
      kind: 'continue-progression',
      conceptId: nodeConcepts[0]?.conceptId,
      worldId: world.id,
      levelId: nextSupportNode.id,
      stageType: inProgress ? 'practice' : 'discover',
      title: `${world.name}: ${nextSupportNode.title}`,
      reason: inProgress
        ? `Continue your progress in ${world.name} (${nextSupportNode.title}).`
        : `Explore ${world.name} — ${nextSupportNode.subtitle}.`,
      details: `${world.summary} Estimated ${nextSupportNode.estimatedMinutes} minutes.`,
      suggestedDifficulty: diff.difficulty,
      estimatedMinutes: nextSupportNode.estimatedMinutes,
      available: isStageRendererRegistered(nextSupportNode.id),
      priorityScore: inProgress ? 69 : 66,
    });
  }

  // 6. Optional stretch challenge for proficient / mastered learners
  const proficientConcepts = Object.values(conceptMastery ?? {})
    .filter((rec) => {
      const band = resolveConceptStatusBand(rec);
      return band === 'proficient' || band === 'mastered';
    })
    .filter((rec) => {
      const node = findWorldNode(rec.levelId);
      return node ? isNodeUnlocked(node, nodeProgress) : false;
    })
    .sort((a, b) => b.masteryPercent - a.masteryPercent);

  if (proficientConcepts.length > 0) {
    const strongRec = proficientConcepts[0];
    const def = getConceptDefinition(strongRec.conceptId);
    recommendations.push({
      id: `rec-stretch-${strongRec.conceptId}`,
      kind: 'stretch-challenge',
      conceptId: strongRec.conceptId,
      worldId: def.worldId,
      levelId: def.levelId,
      stageType: 'revision-camp',
      revisionMode: 'challenging',
      title: `Stretch Challenge: ${def.displayName}`,
      reason: `You did well with ${def.displayName.toLowerCase()} in ${getWorldName(def.worldId)}. Try an advanced variation!`,
      details: `Demonstrated ${strongRec.masteryPercent}% mastery. Optional stretch review builds deeper fluency.`,
      suggestedDifficulty: 'advanced',
      estimatedMinutes: 5,
      available: true,
      priorityScore: 55,
    });
  }

  // Deduplicate by title/level so students see clean distinct next steps
  const seenKeys = new Set<string>();
  return recommendations
    .sort((a, b) => b.priorityScore - a.priorityScore)
    .filter((item) => {
      const key = `${item.kind}-${item.levelId}-${item.conceptId ?? ''}`;
      if (seenKeys.has(key)) return false;
      seenKeys.add(key);
      return true;
    });
}

export function getMasteredAndWeakSummary(
  conceptMastery: Record<string, ConceptPerformanceRecord> | undefined,
  scope: WorldId | 'all' = 'math-mountain'
): {
  strengths: ConceptPerformanceRecord[];
  needsPractice: ConceptPerformanceRecord[];
  developing: ConceptPerformanceRecord[];
  unassessedCount: number;
} {
  const strengths: ConceptPerformanceRecord[] = [];
  const needsPractice: ConceptPerformanceRecord[] = [];
  const developing: ConceptPerformanceRecord[] = [];
  let assessedCount = 0;

  const targetIds: EducationalConceptId[] =
    scope === 'math-mountain'
      ? ALL_CONCEPT_IDS
      : scope === 'all'
      ? ALL_UNIVERSE_CONCEPT_IDS
      : ALL_UNIVERSE_CONCEPT_IDS.filter((cid) => getConceptDefinition(cid).worldId === scope);

  for (const cid of targetIds) {
    const rec = conceptMastery?.[cid];
    if (!rec) continue;
    const band = resolveConceptStatusBand(rec);
    if (band === 'unassessed') continue;
    assessedCount += 1;
    if (band === 'mastered' || band === 'proficient') {
      strengths.push(rec);
    } else if (band === 'needs-practice') {
      needsPractice.push(rec);
    } else {
      developing.push(rec);
    }
  }

  return {
    strengths: strengths.sort((a, b) => b.masteryPercent - a.masteryPercent),
    needsPractice: needsPractice.sort((a, b) => a.masteryPercent - b.masteryPercent),
    developing: developing.sort((a, b) => b.lastPracticedAt.localeCompare(a.lastPracticedAt)),
    unassessedCount: Math.max(0, targetIds.length - assessedCount),
  };
}
