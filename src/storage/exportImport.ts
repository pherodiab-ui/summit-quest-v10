import {
  createInitialQuestsForProfile,
  createInitialSkillMasteryForProfile,
} from '../constants/quests';
import { WORLDS } from '../constants/worlds';
import {
  AchievementProgress,
  ActivitySessionRecord,
  ConceptPerformanceRecord,
  LearningHistoryEntry,
  PerformanceEvidenceEvent,
  ProcessedCompletionRecord,
  QuestRecord,
  RevisionQueueItem,
  SkillMasteryRecord,
  StudentProfile,
  WorldNodeProgress,
} from '../types';
import { idbGetByProfile, idbPut, idbPutMany, normalizeProfileRecord, STORE_NAMES } from './db';
import {
  createDefaultNodeProgress,
  deleteProfileWorkspace,
  generateStableProfileId,
  loadProfileWorkspace,
  setActiveProfileId,
  StudentWorkspaceSnapshot,
} from './studentRepository';

export interface ProfileBackupBundle {
  profile: StudentProfile;
  nodeProgress: WorldNodeProgress[];
  achievements: AchievementProgress[];
  revisionQueue: RevisionQueueItem[];
  skillMastery: SkillMasteryRecord[];
  quests: QuestRecord[];
  learningHistory: LearningHistoryEntry[];
  processedCompletions?: ProcessedCompletionRecord[];
  activitySessions?: ActivitySessionRecord[];
  conceptMastery?: ConceptPerformanceRecord[];
  performanceEvents?: PerformanceEvidenceEvent[];
}

export interface WorkspaceBackupPayloadV2 {
  schemaVersion: 2;
  exportType: 'single-profile' | 'all-profiles';
  exportedAt: string;
  profiles: ProfileBackupBundle[];
}

export interface WorkspaceBackupPayloadV3 {
  schemaVersion: 3;
  exportType: 'single-profile' | 'all-profiles';
  exportedAt: string;
  profiles: ProfileBackupBundle[];
}

export interface LegacyWorkspaceBackupPayloadV1 {
  schemaVersion: 1;
  exportedAt: string;
  profile: StudentProfile;
  nodeProgress: WorldNodeProgress[];
  achievements: AchievementProgress[];
  revisionQueue: RevisionQueueItem[];
}

export interface BackupConflictInfo {
  importedProfileId: string;
  importedDisplayName: string;
  existingProfileId: string;
  existingDisplayName: string;
  reason: 'id-match' | 'name-match';
}

export type BackupInspectionResult =
  | {
      ok: true;
      bundles: ProfileBackupBundle[];
      conflicts: BackupConflictInfo[];
      sourceVersion: 1 | 2 | 3;
    }
  | {
      ok: false;
      error: string;
    };

export type ImportConflictStrategy = 'import-as-copy' | 'replace-existing';

export function snapshotToBundle(
  snapshot: StudentWorkspaceSnapshot,
  processedCompletions?: ProcessedCompletionRecord[]
): ProfileBackupBundle {
  return {
    profile: snapshot.profile,
    nodeProgress: Object.values(snapshot.nodeProgress),
    achievements: Object.values(snapshot.achievements),
    revisionQueue: snapshot.revisionQueue,
    skillMastery: snapshot.skillMastery,
    quests: snapshot.quests,
    learningHistory: snapshot.learningHistory,
    processedCompletions,
    activitySessions: Object.values(snapshot.activitySessions ?? {}),
    conceptMastery: Object.values(snapshot.conceptMastery ?? {}),
    performanceEvents: snapshot.performanceEvents ?? [],
  };
}

export function serializeSingleProfileBackup(
  snapshot: StudentWorkspaceSnapshot,
  processedCompletions?: ProcessedCompletionRecord[]
): string {
  const payload: WorkspaceBackupPayloadV3 = {
    schemaVersion: 3,
    exportType: 'single-profile',
    exportedAt: new Date().toISOString(),
    profiles: [snapshotToBundle(snapshot, processedCompletions)],
  };
  return JSON.stringify(payload, null, 2);
}

export function serializeAllProfilesBackup(bundles: ProfileBackupBundle[]): string {
  const payload: WorkspaceBackupPayloadV3 = {
    schemaVersion: 3,
    exportType: 'all-profiles',
    exportedAt: new Date().toISOString(),
    profiles: bundles,
  };
  return JSON.stringify(payload, null, 2);
}

function isValidProfileCandidate(raw: unknown): raw is Partial<StudentProfile> & { id: string } {
  if (!raw || typeof raw !== 'object') return false;
  const candidate = raw as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    candidate.id.trim().length > 0 &&
    typeof candidate.displayName === 'string' &&
    candidate.displayName.trim().length > 0 &&
    typeof candidate.xp === 'number' &&
    Number.isFinite(candidate.xp) &&
    typeof candidate.coins === 'number' &&
    Number.isFinite(candidate.coins) &&
    typeof candidate.settings === 'object' &&
    candidate.settings !== null
  );
}

function normalizeBundle(rawBundle: {
  profile: Partial<StudentProfile> & { id: string };
  nodeProgress: unknown[];
  achievements: unknown[];
  revisionQueue: unknown[];
  skillMastery?: unknown[];
  quests?: unknown[];
  learningHistory?: unknown[];
  processedCompletions?: unknown[];
  activitySessions?: unknown[];
  conceptMastery?: unknown[];
  performanceEvents?: unknown[];
}): ProfileBackupBundle {
  const profile = normalizeProfileRecord(rawBundle.profile);
  const pid = profile.id;

  const importedNodeProgress: WorldNodeProgress[] = (rawBundle.nodeProgress ?? [])
    .filter((row): row is WorldNodeProgress => Boolean(row && typeof row === 'object'))
    .map((row) => ({
      ...row,
      profileId: pid,
      compositeId: `${pid}::${row.nodeId}`,
      starsEarned: typeof row.starsEarned === 'number' ? row.starsEarned : 0,
    }));
  const importedNodeMap = new Map(importedNodeProgress.map((row) => [row.nodeId, row]));
  const missingNodeProgress = createDefaultNodeProgress(pid)
    .filter((row) => !importedNodeMap.has(row.nodeId))
    .map((row) => {
      const nodeDef = WORLDS.flatMap((w) => w.nodes).find((n) => n.id === row.nodeId);
      const prereqsDone =
        !nodeDef ||
        nodeDef.prerequisiteIds.length === 0 ||
        nodeDef.prerequisiteIds.every(
          (prereqId) => importedNodeMap.get(prereqId)?.status === 'completed'
        );
      return {
        ...row,
        status: prereqsDone ? ('available' as const) : ('locked' as const),
      };
    });
  const nodeProgress: WorldNodeProgress[] = [...importedNodeProgress, ...missingNodeProgress];

  const achievements: AchievementProgress[] = (rawBundle.achievements ?? [])
    .filter((row): row is AchievementProgress => Boolean(row && typeof row === 'object'))
    .map((row) => ({
      ...row,
      profileId: pid,
      compositeId: `${pid}::${row.achievementId}`,
    }));

  const revisionQueue: RevisionQueueItem[] = (rawBundle.revisionQueue ?? [])
    .filter((row): row is RevisionQueueItem => Boolean(row && typeof row === 'object'))
    .map((row, idx) => ({
      ...row,
      profileId: pid,
      id: row.id.startsWith(`${pid}::`) ? row.id : `${pid}::rev-${idx}-${row.nodeId}`,
    }));

  const importedSkills: SkillMasteryRecord[] =
    Array.isArray(rawBundle.skillMastery) && rawBundle.skillMastery.length > 0
      ? rawBundle.skillMastery
          .filter((row): row is SkillMasteryRecord => Boolean(row && typeof row === 'object'))
          .map((row) => ({
            ...row,
            profileId: pid,
            compositeId: `${pid}::${row.skillId}`,
          }))
      : [];
  const existingSkillIds = new Set(importedSkills.map((row) => row.skillId));
  const missingSkills = createInitialSkillMasteryForProfile(pid).filter(
    (row) => !existingSkillIds.has(row.skillId)
  );
  const skillMastery: SkillMasteryRecord[] = [...importedSkills, ...missingSkills];

  const quests: QuestRecord[] =
    Array.isArray(rawBundle.quests) && rawBundle.quests.length > 0
      ? rawBundle.quests
          .filter((row): row is QuestRecord => Boolean(row && typeof row === 'object'))
          .map((row) => ({
            ...row,
            profileId: pid,
            compositeId:
              row.periodKey &&
              row.questId !== 'daily-geometry-sprint' &&
              row.questId !== 'weekly-math-mountain-3' &&
              row.cadence !== 'adventure'
                ? `${pid}::${row.questId}::${row.periodKey}`
                : `${pid}::${row.questId}`,
          }))
      : createInitialQuestsForProfile(pid);

  const learningHistory: LearningHistoryEntry[] = Array.isArray(rawBundle.learningHistory)
    ? rawBundle.learningHistory
        .filter((row): row is LearningHistoryEntry => Boolean(row && typeof row === 'object'))
        .map((row) => ({ ...row, profileId: pid }))
    : [];

  const processedCompletions: ProcessedCompletionRecord[] = Array.isArray(
    rawBundle.processedCompletions
  )
    ? rawBundle.processedCompletions
        .filter((row): row is ProcessedCompletionRecord => Boolean(row && typeof row === 'object'))
        .map((row) => ({
          ...row,
          profileId: pid,
          compositeId: `${pid}::${row.completionEventId}`,
        }))
    : [];

  const activitySessions: ActivitySessionRecord[] = Array.isArray(rawBundle.activitySessions)
    ? rawBundle.activitySessions
        .filter((row): row is ActivitySessionRecord => Boolean(row && typeof row === 'object'))
        .map((row) => ({
          ...row,
          profileId: pid,
          compositeId: `${pid}::${row.activityId}`,
        }))
    : [];

  const conceptMastery: ConceptPerformanceRecord[] = Array.isArray(rawBundle.conceptMastery)
    ? rawBundle.conceptMastery
        .filter((row): row is ConceptPerformanceRecord => Boolean(row && typeof row === 'object'))
        .map((row) => ({
          ...row,
          profileId: pid,
          compositeId: `${pid}::${row.conceptId}`,
        }))
    : [];

  const performanceEvents: PerformanceEvidenceEvent[] = Array.isArray(rawBundle.performanceEvents)
    ? rawBundle.performanceEvents
        .filter((row): row is PerformanceEvidenceEvent => Boolean(row && typeof row === 'object'))
        .map((row) => ({
          ...row,
          profileId: pid,
          compositeId: `${pid}::${row.eventId}`,
        }))
    : [];

  return {
    profile,
    nodeProgress,
    achievements,
    revisionQueue,
    skillMastery,
    quests,
    learningHistory,
    processedCompletions,
    activitySessions,
    conceptMastery,
    performanceEvents,
  };
}

export function inspectBackupPayload(
  rawJson: string,
  existingProfiles: StudentProfile[]
): BackupInspectionResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return {
      ok: false,
      error: 'The selected file is not valid JSON. Please choose a valid SummitQuest backup file.',
    };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'Backup file structure is empty or corrupted.' };
  }

  const record = parsed as Record<string, unknown>;
  let bundles: ProfileBackupBundle[] = [];
  let sourceVersion: 1 | 2 | 3 = 3;

  if (record.schemaVersion === 1) {
    sourceVersion = 1;
    const legacy = record as Partial<LegacyWorkspaceBackupPayloadV1>;
    if (
      !isValidProfileCandidate(legacy.profile) ||
      !Array.isArray(legacy.nodeProgress) ||
      !Array.isArray(legacy.achievements) ||
      !Array.isArray(legacy.revisionQueue)
    ) {
      return {
        ok: false,
        error: 'Legacy v1 backup file is missing required student profile or progress fields.',
      };
    }
    bundles = [
      normalizeBundle({
        profile: legacy.profile,
        nodeProgress: legacy.nodeProgress,
        achievements: legacy.achievements,
        revisionQueue: legacy.revisionQueue,
      }),
    ];
  } else if (record.schemaVersion === 2 || record.schemaVersion === 3) {
    sourceVersion = record.schemaVersion;
    const vMulti = record as Partial<WorkspaceBackupPayloadV2 | WorkspaceBackupPayloadV3>;
    if (!Array.isArray(vMulti.profiles) || vMulti.profiles.length === 0) {
      return {
        ok: false,
        error: 'Backup file does not contain any student profiles.',
      };
    }

    for (const item of vMulti.profiles) {
      if (
        !item ||
        typeof item !== 'object' ||
        !isValidProfileCandidate((item as ProfileBackupBundle).profile) ||
        !Array.isArray((item as ProfileBackupBundle).nodeProgress) ||
        !Array.isArray((item as ProfileBackupBundle).achievements) ||
        !Array.isArray((item as ProfileBackupBundle).revisionQueue)
      ) {
        return {
          ok: false,
          error: 'One or more profiles in the backup file are corrupted or incomplete.',
        };
      }
      bundles.push(normalizeBundle(item as ProfileBackupBundle));
    }
  } else {
    return {
      ok: false,
      error: 'Unsupported backup schema version. Only SummitQuest v1, v2, and v3 backups are supported.',
    };
  }

  const conflicts: BackupConflictInfo[] = [];
  for (const bundle of bundles) {
    const idMatch = existingProfiles.find((p) => p.id === bundle.profile.id);
    if (idMatch) {
      conflicts.push({
        importedProfileId: bundle.profile.id,
        importedDisplayName: bundle.profile.displayName,
        existingProfileId: idMatch.id,
        existingDisplayName: idMatch.displayName,
        reason: 'id-match',
      });
      continue;
    }

    const nameMatch = existingProfiles.find(
      (p) => p.displayName.trim().toLowerCase() === bundle.profile.displayName.trim().toLowerCase()
    );
    if (nameMatch) {
      conflicts.push({
        importedProfileId: bundle.profile.id,
        importedDisplayName: bundle.profile.displayName,
        existingProfileId: nameMatch.id,
        existingDisplayName: nameMatch.displayName,
        reason: 'name-match',
      });
    }
  }

  return { ok: true, bundles, conflicts, sourceVersion };
}

function rekeyBundle(bundle: ProfileBackupBundle, newProfileId: string, newName: string): ProfileBackupBundle {
  return {
    profile: {
      ...bundle.profile,
      id: newProfileId,
      displayName: newName,
      updatedAt: new Date().toISOString(),
    },
    nodeProgress: bundle.nodeProgress.map((row) => ({
      ...row,
      profileId: newProfileId,
      compositeId: `${newProfileId}::${row.nodeId}`,
    })),
    achievements: bundle.achievements.map((row) => ({
      ...row,
      profileId: newProfileId,
      compositeId: `${newProfileId}::${row.achievementId}`,
    })),
    revisionQueue: bundle.revisionQueue.map((row, idx) => ({
      ...row,
      profileId: newProfileId,
      id: `${newProfileId}::rev-${idx}-${row.nodeId}`,
    })),
    skillMastery: bundle.skillMastery.map((row) => ({
      ...row,
      profileId: newProfileId,
      compositeId: `${newProfileId}::${row.skillId}`,
    })),
    quests: bundle.quests.map((row) => ({
      ...row,
      profileId: newProfileId,
      compositeId:
        row.periodKey &&
        row.questId !== 'daily-geometry-sprint' &&
        row.questId !== 'weekly-math-mountain-3' &&
        row.cadence !== 'adventure'
          ? `${newProfileId}::${row.questId}::${row.periodKey}`
          : `${newProfileId}::${row.questId}`,
    })),
    learningHistory: bundle.learningHistory.map((row, idx) => ({
      ...row,
      profileId: newProfileId,
      id: `${newProfileId}::hist-${idx}-${Date.now()}`,
    })),
    processedCompletions: (bundle.processedCompletions ?? []).map((row) => ({
      ...row,
      profileId: newProfileId,
      compositeId: `${newProfileId}::${row.completionEventId}`,
    })),
    activitySessions: (bundle.activitySessions ?? []).map((row) => ({
      ...row,
      profileId: newProfileId,
      compositeId: `${newProfileId}::${row.activityId}`,
    })),
    conceptMastery: (bundle.conceptMastery ?? []).map((row) => ({
      ...row,
      profileId: newProfileId,
      compositeId: `${newProfileId}::${row.conceptId}`,
    })),
    performanceEvents: (bundle.performanceEvents ?? []).map((row) => ({
      ...row,
      profileId: newProfileId,
      compositeId: `${newProfileId}::${row.eventId}`,
    })),
  };
}

export async function commitBackupImport(
  bundles: ProfileBackupBundle[],
  conflicts: BackupConflictInfo[],
  strategy: ImportConflictStrategy
): Promise<{ importedCount: number; lastImportedProfileId: string }> {
  let lastImportedProfileId = bundles[0].profile.id;

  for (const bundle of bundles) {
    const conflict = conflicts.find((c) => c.importedProfileId === bundle.profile.id);
    let targetBundle = bundle;

    if (conflict) {
      if (strategy === 'import-as-copy') {
        const freshId = generateStableProfileId();
        const copyName = `${bundle.profile.displayName} (Restored)`.slice(0, 32);
        targetBundle = rekeyBundle(bundle, freshId, copyName);
      } else if (strategy === 'replace-existing') {
        if (conflict.existingProfileId !== bundle.profile.id) {
          await deleteProfileWorkspace(conflict.existingProfileId);
        } else {
          await deleteProfileWorkspace(bundle.profile.id);
        }
      }
    }

    await idbPut(STORE_NAMES.PROFILES, targetBundle.profile);
    await idbPutMany(STORE_NAMES.PROFILE_PROGRESS, targetBundle.nodeProgress);
    await idbPutMany(STORE_NAMES.PROFILE_ACHIEVEMENTS, targetBundle.achievements);
    await idbPutMany(STORE_NAMES.PROFILE_REVISION_QUEUE, targetBundle.revisionQueue);
    await idbPutMany(STORE_NAMES.SKILL_MASTERY, targetBundle.skillMastery);
    await idbPutMany(STORE_NAMES.QUESTS, targetBundle.quests);
    await idbPutMany(STORE_NAMES.LEARNING_HISTORY, targetBundle.learningHistory);
    if (targetBundle.processedCompletions && targetBundle.processedCompletions.length > 0) {
      await idbPutMany(STORE_NAMES.COMPLETION_EVENTS, targetBundle.processedCompletions);
    }
    if (targetBundle.activitySessions && targetBundle.activitySessions.length > 0) {
      await idbPutMany(STORE_NAMES.ACTIVITY_SESSIONS, targetBundle.activitySessions);
    }
    if (targetBundle.conceptMastery && targetBundle.conceptMastery.length > 0) {
      await idbPutMany(STORE_NAMES.CONCEPT_MASTERY, targetBundle.conceptMastery);
    }
    if (targetBundle.performanceEvents && targetBundle.performanceEvents.length > 0) {
      await idbPutMany(STORE_NAMES.PERFORMANCE_EVENTS, targetBundle.performanceEvents);
    }

    lastImportedProfileId = targetBundle.profile.id;
  }

  await setActiveProfileId(lastImportedProfileId);
  return { importedCount: bundles.length, lastImportedProfileId };
}

export async function exportAllProfilesJson(profiles: StudentProfile[]): Promise<string> {
  const bundles: ProfileBackupBundle[] = [];
  for (const profile of profiles) {
    const snapshot = await loadProfileWorkspace(profile.id);
    if (snapshot) {
      const processed = await idbGetByProfile<ProcessedCompletionRecord>(
        STORE_NAMES.COMPLETION_EVENTS,
        profile.id
      );
      bundles.push({
        ...snapshotToBundle(snapshot),
        processedCompletions: processed,
      });
    }
  }
  return serializeAllProfilesBackup(bundles);
}
