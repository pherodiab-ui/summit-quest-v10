import { evaluateCompanionEvolution } from '../algorithms/companionEngine';
import { evaluateAdventureMilestones } from '../algorithms/milestoneEngine';
import { rolloverAndSelectQuests } from '../algorithms/questEngine';
import { ACHIEVEMENTS } from '../constants/achievements';
import { buildSettingsForPreset } from '../constants/designTokens';
import {
  createInitialQuestsForProfile,
  createInitialSkillMasteryForProfile,
} from '../constants/quests';
import { WORLDS } from '../constants/worlds';
import {
  AccessibilitySettings,
  AchievementProgress,
  ActivitySessionRecord,
  AvatarEmblemId,
  AvatarFrameId,
  CompanionId,
  ConceptPerformanceRecord,
  LearningHistoryEntry,
  LearningPreferencePreset,
  PerformanceEvidenceEvent,
  ProcessedCompletionRecord,
  QuestRecord,
  RevisionQueueItem,
  SkillMasteryRecord,
  StudentProfile,
  WorldNodeProgress,
} from '../types';
import {
  idbClearAllStores,
  idbDeleteByProfile,
  idbDeleteKey,
  idbGet,
  idbGetAll,
  idbGetByProfile,
  idbPut,
  idbPutMany,
  normalizeProfileRecord,
  STORE_NAMES,
} from './db';

export const DEFAULT_STUDENT_ID = 'default-student';

export interface StudentWorkspaceSnapshot {
  profile: StudentProfile;
  nodeProgress: Record<string, WorldNodeProgress>;
  achievements: Record<string, AchievementProgress>;
  revisionQueue: RevisionQueueItem[];
  skillMastery: SkillMasteryRecord[];
  quests: QuestRecord[];
  learningHistory: LearningHistoryEntry[];
  activitySessions?: Record<string, ActivitySessionRecord>;
  conceptMastery?: Record<string, ConceptPerformanceRecord>;
  performanceEvents?: PerformanceEvidenceEvent[];
}

export interface CreateProfileInput {
  displayName: string;
  gradeLevel: number;
  learningPreference: LearningPreferencePreset;
  avatarEmblem: AvatarEmblemId;
  avatarFrame: AvatarFrameId;
  bannerTone: StudentProfile['customization']['bannerTone'];
  activeCompanionId: CompanionId;
  settings: AccessibilitySettings;
}

export function generateStableProfileId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `explorer-${crypto.randomUUID()}`;
  }
  return `explorer-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createDefaultProfile(
  overrides?: Partial<CreateProfileInput> & { id?: string; onboardingCompleted?: boolean }
): StudentProfile {
  const now = new Date().toISOString();
  const preset = overrides?.learningPreference ?? 'standard';
  const companionId = overrides?.activeCompanionId ?? 'compass-owl';
  return normalizeProfileRecord({
    id: overrides?.id ?? DEFAULT_STUDENT_ID,
    displayName: overrides?.displayName?.trim() || 'Alex Rivera',
    gradeLevel: overrides?.gradeLevel ?? 8,
    learningPreference: preset,
    xp: 0,
    coins: 0,
    stars: 0,
    streakDays: 0,
    totalMinutesPracticed: 0,
    activeCompanionId: companionId,
    unlockedCompanionIds: [companionId],
    customization: {
      avatarEmblem: overrides?.avatarEmblem ?? 'compass',
      avatarFrame: overrides?.avatarFrame ?? 'slate-compass',
      bannerTone: overrides?.bannerTone ?? 'cobalt',
      equippedTitle: 'Trail Apprentice',
      ownedItemIds: [],
      inventory: [],
    },
    settings: overrides?.settings ?? buildSettingsForPreset(preset),
    onboardingCompleted: overrides?.onboardingCompleted ?? true,
    createdAt: now,
    updatedAt: now,
  });
}

export function createDefaultNodeProgress(profileId: string): WorldNodeProgress[] {
  const entries: WorldNodeProgress[] = [];
  for (const world of WORLDS) {
    for (const node of world.nodes) {
      entries.push({
        compositeId: `${profileId}::${node.id}`,
        profileId,
        nodeId: node.id,
        worldId: world.id,
        status: node.prerequisiteIds.length === 0 ? 'available' : 'locked',
        masteryScore: 0,
        starsEarned: 0,
        attempts: 0,
        lastPracticedAt: null,
      });
    }
  }
  return entries;
}

export function createDefaultAchievements(profileId: string): AchievementProgress[] {
  const now = new Date().toISOString();
  return ACHIEVEMENTS.map((ach) => ({
    compositeId: `${profileId}::${ach.id}`,
    profileId,
    achievementId: ach.id,
    currentCount: ach.id === 'ach-first-camp' ? 1 : 0,
    unlockedAt: ach.id === 'ach-first-camp' ? now : null,
  }));
}

export function createDefaultRevisionQueue(profileId: string): RevisionQueueItem[] {
  const due = new Date();
  due.setUTCDate(due.getUTCDate() + 1);
  return [
    {
      id: `${profileId}::rev-mm-01`,
      profileId,
      worldId: 'math-mountain',
      nodeId: 'mm-01-angles',
      topicTitle: 'Angles & Transversal Ridges',
      intervalDays: 1,
      easeFactor: 2.5,
      dueDate: due.toISOString(),
      lastMasteryScore: 0,
    },
  ];
}

export async function listAllProfiles(): Promise<StudentProfile[]> {
  const raw = await idbGetAll<StudentProfile>(STORE_NAMES.PROFILES);
  return raw
    .map((profile) => normalizeProfileRecord(profile))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function getActiveProfileId(): Promise<string | null> {
  const meta = await idbGet<{ key: string; value: string }>(
    STORE_NAMES.APP_META,
    'activeProfileId'
  );
  return meta?.value ?? null;
}

export async function setActiveProfileId(profileId: string): Promise<void> {
  await idbPut(STORE_NAMES.APP_META, { key: 'activeProfileId', value: profileId });
}

export async function loadProfileWorkspace(profileId: string): Promise<StudentWorkspaceSnapshot | null> {
  const rawProfile = await idbGet<StudentProfile>(STORE_NAMES.PROFILES, profileId);
  if (!rawProfile) return null;

  const profile = normalizeProfileRecord(rawProfile);

  let progressRows = await idbGetByProfile<WorldNodeProgress>(
    STORE_NAMES.PROFILE_PROGRESS,
    profileId
  );
  if (progressRows.length === 0) {
    progressRows = createDefaultNodeProgress(profileId);
    await idbPutMany(STORE_NAMES.PROFILE_PROGRESS, progressRows);
  } else {
    const existingNodeMap = new Map(progressRows.map((row) => [row.nodeId, row]));
    const missingProgressRows = createDefaultNodeProgress(profileId)
      .filter((row) => !existingNodeMap.has(row.nodeId))
      .map((row) => {
        const nodeDef = WORLDS.flatMap((w) => w.nodes).find((n) => n.id === row.nodeId);
        const prereqsDone =
          !nodeDef ||
          nodeDef.prerequisiteIds.length === 0 ||
          nodeDef.prerequisiteIds.every(
            (prereqId) => existingNodeMap.get(prereqId)?.status === 'completed'
          );
        return {
          ...row,
          status: prereqsDone ? ('available' as const) : ('locked' as const),
        };
      });
    if (missingProgressRows.length > 0) {
      await idbPutMany(STORE_NAMES.PROFILE_PROGRESS, missingProgressRows);
      progressRows = [...progressRows, ...missingProgressRows];
    }
  }

  let achievementRows = await idbGetByProfile<AchievementProgress>(
    STORE_NAMES.PROFILE_ACHIEVEMENTS,
    profileId
  );
  if (achievementRows.length === 0) {
    achievementRows = createDefaultAchievements(profileId);
    await idbPutMany(STORE_NAMES.PROFILE_ACHIEVEMENTS, achievementRows);
  } else {
    const existingIds = new Set(achievementRows.map((row) => row.achievementId));
    const missingRows = createDefaultAchievements(profileId).filter(
      (row) => !existingIds.has(row.achievementId)
    );
    if (missingRows.length > 0) {
      await idbPutMany(STORE_NAMES.PROFILE_ACHIEVEMENTS, missingRows);
      achievementRows = [...achievementRows, ...missingRows];
    }
  }

  let revisionRows = await idbGetByProfile<RevisionQueueItem>(
    STORE_NAMES.PROFILE_REVISION_QUEUE,
    profileId
  );
  if (revisionRows.length === 0) {
    revisionRows = createDefaultRevisionQueue(profileId);
    await idbPutMany(STORE_NAMES.PROFILE_REVISION_QUEUE, revisionRows);
  }

  let skillRows = await idbGetByProfile<SkillMasteryRecord>(
    STORE_NAMES.SKILL_MASTERY,
    profileId
  );
  if (skillRows.length === 0) {
    skillRows = createInitialSkillMasteryForProfile(profileId);
    await idbPutMany(STORE_NAMES.SKILL_MASTERY, skillRows);
  } else {
    const existingSkillIds = new Set(skillRows.map((row) => row.skillId));
    const missingSkills = createInitialSkillMasteryForProfile(profileId).filter(
      (row) => !existingSkillIds.has(row.skillId)
    );
    if (missingSkills.length > 0) {
      await idbPutMany(STORE_NAMES.SKILL_MASTERY, missingSkills);
      skillRows = [...skillRows, ...missingSkills];
    }
  }

  const rawQuestRows = await idbGetByProfile<QuestRecord>(STORE_NAMES.QUESTS, profileId);

  const learningHistory = await idbGetByProfile<LearningHistoryEntry>(
    STORE_NAMES.LEARNING_HISTORY,
    profileId
  );

  const processedCompletions = await idbGetByProfile<ProcessedCompletionRecord>(
    STORE_NAMES.COMPLETION_EVENTS,
    profileId
  );

  const sessionRows = await idbGetByProfile<ActivitySessionRecord>(
    STORE_NAMES.ACTIVITY_SESSIONS,
    profileId
  );
  const activitySessions: Record<string, ActivitySessionRecord> = {};
  for (const row of sessionRows) {
    activitySessions[row.activityId] = row;
  }

  const conceptRows = await idbGetByProfile<ConceptPerformanceRecord>(
    STORE_NAMES.CONCEPT_MASTERY,
    profileId
  );
  const conceptMastery: Record<string, ConceptPerformanceRecord> = {};
  for (const row of conceptRows) {
    conceptMastery[row.conceptId] = row;
  }

  const performanceEvents = await idbGetByProfile<PerformanceEvidenceEvent>(
    STORE_NAMES.PERFORMANCE_EVENTS,
    profileId
  );

  const nodeProgress: Record<string, WorldNodeProgress> = {};
  for (const row of progressRows) {
    nodeProgress[row.nodeId] = row;
  }

  const achievements: Record<string, AchievementProgress> = {};
  for (const row of achievementRows) {
    achievements[row.achievementId] = row;
  }

  // Deterministic local-calendar quest rollover preserving unclaimed rewards
  const seedQuests =
    rawQuestRows.length === 0 ? createInitialQuestsForProfile(profileId) : rawQuestRows;
  const questRows = rolloverAndSelectQuests({
    profileId,
    existingQuests: seedQuests,
    nodeProgress,
    skillMastery: skillRows,
    activitySessions,
  });

  if (JSON.stringify(rawQuestRows) !== JSON.stringify(questRows)) {
    const nextQuestIds = new Set(questRows.map((q) => q.compositeId));
    for (const oldQ of rawQuestRows) {
      if (!nextQuestIds.has(oldQ.compositeId)) {
        await idbDeleteKey(STORE_NAMES.QUESTS, oldQ.compositeId);
      }
    }
    await idbPutMany(STORE_NAMES.QUESTS, questRows);
  }

  // Idempotent historical milestone & companion evolution backfill (without duplicating XP/coins)
  const nowIso = new Date().toISOString();
  const milestoneResult = evaluateAdventureMilestones({
    profile,
    nodeProgress,
    learningHistory,
    processedCompletions,
    skillMastery: skillRows,
    conceptMastery,
    timestampIso: nowIso,
  });
  const evolutionResult = evaluateCompanionEvolution({
    profile,
    nodeProgress,
    learningHistory,
    processedCompletions,
    skillMastery: skillRows,
    conceptMastery,
    timestampIso: nowIso,
  });

  let syncedProfile = profile;
  const needsMilestoneSync =
    milestoneResult.newlyUnlockedMilestones.length > 0 ||
    milestoneResult.newlyUnlockedCosmeticIds.length > 0 ||
    evolutionResult.newlyUnlockedEvolutions.length > 0;

  if (needsMilestoneSync) {
    syncedProfile = normalizeProfileRecord({
      ...profile,
      customization: {
        ...profile.customization,
        ownedItemIds: milestoneResult.updatedOwnedItemIds,
        inventory: milestoneResult.updatedInventory,
        unlockedMilestoneIds: milestoneResult.unlockedMilestoneIds,
        milestoneUnlockedAt: milestoneResult.milestoneUnlockedAt,
        companionEvolution: evolutionResult.updatedEvolution,
      },
    });
    await idbPut(STORE_NAMES.PROFILES, syncedProfile);
  }

  return {
    profile: syncedProfile,
    nodeProgress,
    achievements,
    revisionQueue: revisionRows,
    skillMastery: skillRows,
    quests: questRows,
    learningHistory,
    activitySessions,
    conceptMastery,
    performanceEvents,
  };
}

export async function createNewProfileWorkspace(
  input: CreateProfileInput
): Promise<StudentWorkspaceSnapshot> {
  const id = generateStableProfileId();
  const profile = createDefaultProfile({
    ...input,
    id,
    onboardingCompleted: true,
  });

  const progressRows = createDefaultNodeProgress(id);
  const achievementRows = createDefaultAchievements(id);
  const revisionRows = createDefaultRevisionQueue(id);
  const skillRows = createInitialSkillMasteryForProfile(id);
  const nodeProgress: Record<string, WorldNodeProgress> = {};
  for (const row of progressRows) nodeProgress[row.nodeId] = row;
  const achievements: Record<string, AchievementProgress> = {};
  for (const row of achievementRows) achievements[row.achievementId] = row;

  const questRows = rolloverAndSelectQuests({
    profileId: id,
    existingQuests: createInitialQuestsForProfile(id),
    nodeProgress,
    skillMastery: skillRows,
  });

  await idbPut(STORE_NAMES.PROFILES, profile);
  await idbPutMany(STORE_NAMES.PROFILE_PROGRESS, progressRows);
  await idbPutMany(STORE_NAMES.PROFILE_ACHIEVEMENTS, achievementRows);
  await idbPutMany(STORE_NAMES.PROFILE_REVISION_QUEUE, revisionRows);
  await idbPutMany(STORE_NAMES.SKILL_MASTERY, skillRows);
  await idbPutMany(STORE_NAMES.QUESTS, questRows);
  await setActiveProfileId(id);

  return {
    profile,
    nodeProgress,
    achievements,
    revisionQueue: revisionRows,
    skillMastery: skillRows,
    quests: questRows,
    learningHistory: [],
    activitySessions: {},
    conceptMastery: {},
    performanceEvents: [],
  };
}

export async function loadInitialSession(): Promise<{
  profiles: StudentProfile[];
  activeWorkspace: StudentWorkspaceSnapshot | null;
}> {
  const profiles = await listAllProfiles();
  if (profiles.length === 0) {
    return { profiles: [], activeWorkspace: null };
  }

  const storedActiveId = await getActiveProfileId();
  const targetId =
    storedActiveId && profiles.some((p) => p.id === storedActiveId)
      ? storedActiveId
      : profiles[0].id;

  await setActiveProfileId(targetId);
  const activeWorkspace = await loadProfileWorkspace(targetId);

  return { profiles, activeWorkspace };
}

export async function saveStudentProfile(profile: StudentProfile): Promise<StudentProfile> {
  const updated = normalizeProfileRecord({
    ...profile,
    updatedAt: new Date().toISOString(),
  });
  await idbPut(STORE_NAMES.PROFILES, updated);
  return updated;
}

export async function saveActivitySessionRecord(
  record: ActivitySessionRecord
): Promise<void> {
  await idbPut(STORE_NAMES.ACTIVITY_SESSIONS, record);
}

export async function saveConceptPerformanceRecord(
  record: ConceptPerformanceRecord
): Promise<void> {
  await idbPut(STORE_NAMES.CONCEPT_MASTERY, record);
}

export async function deleteProfileWorkspace(profileId: string): Promise<void> {
  await idbDeleteKey(STORE_NAMES.PROFILES, profileId);
  await idbDeleteByProfile(STORE_NAMES.PROFILE_PROGRESS, profileId);
  await idbDeleteByProfile(STORE_NAMES.PROFILE_ACHIEVEMENTS, profileId);
  await idbDeleteByProfile(STORE_NAMES.PROFILE_REVISION_QUEUE, profileId);
  await idbDeleteByProfile(STORE_NAMES.SKILL_MASTERY, profileId);
  await idbDeleteByProfile(STORE_NAMES.QUESTS, profileId);
  await idbDeleteByProfile(STORE_NAMES.LEARNING_HISTORY, profileId);
  await idbDeleteByProfile(STORE_NAMES.COMPLETION_EVENTS, profileId);
  await idbDeleteByProfile(STORE_NAMES.ACTIVITY_SESSIONS, profileId);
  await idbDeleteByProfile(STORE_NAMES.CONCEPT_MASTERY, profileId);
  await idbDeleteByProfile(STORE_NAMES.PERFORMANCE_EVENTS, profileId);
}

export async function resetAllWorkspaces(): Promise<{
  profiles: StudentProfile[];
  activeWorkspace: StudentWorkspaceSnapshot;
}> {
  await idbClearAllStores();
  const starter = await createNewProfileWorkspace({
    displayName: 'Alex Rivera',
    gradeLevel: 8,
    learningPreference: 'standard',
    avatarEmblem: 'compass',
    avatarFrame: 'slate-compass',
    bannerTone: 'cobalt',
    activeCompanionId: 'compass-owl',
    settings: buildSettingsForPreset('standard'),
  });
  return {
    profiles: [starter.profile],
    activeWorkspace: starter,
  };
}
