import { useCallback, useEffect, useRef, useState } from 'react';
import { computeNextRevisionSchedule } from '../algorithms/adaptiveDifficulty';
import { updateConceptMasteryRecord } from '../algorithms/conceptMasteryEngine';
import {
  resetAvatarAppearancePreservingItems,
  validateAndUpdateAvatarAppearance,
  validateAndUpdateCompanionCustomization,
} from '../algorithms/customizationEngine';
import { claimQuestRewardPure } from '../algorithms/questEngine';
import { CompletionExecutionOptions } from '../algorithms/rewardEngine';
import { validateAndExecuteShopPurchase } from '../algorithms/shopEngine';
import { DEFAULT_ADAPTIVE_PREFERENCES } from '../constants/adaptiveConfig';
import { getConceptDefinition, isRegisteredConceptId } from '../constants/conceptRegistry';
import { createInitialQuestsForProfile, createInitialSkillMasteryForProfile } from '../constants/quests';
import { WORLDS } from '../constants/worlds';
import { commitAdaptiveEvidenceAtomic } from '../storage/adaptiveRepository';
import { commitActivityCompletionAtomic } from '../storage/completionRepository';
import { classifyStorageError, isIndexedDbAvailable } from '../storage/db';
import {
  BackupInspectionResult,
  commitBackupImport,
  exportAllProfilesJson,
  ImportConflictStrategy,
  inspectBackupPayload,
  serializeSingleProfileBackup,
} from '../storage/exportImport';
import { commitQuestClaimAtomic, commitShopPurchaseAtomic } from '../storage/shopRepository';
import {
  createDefaultAchievements,
  createDefaultNodeProgress,
  createDefaultProfile,
  createDefaultRevisionQueue,
  createNewProfileWorkspace,
  CreateProfileInput,
  deleteProfileWorkspace,
  listAllProfiles,
  loadInitialSession,
  loadProfileWorkspace,
  resetAllWorkspaces,
  saveActivitySessionRecord,
  saveStudentProfile,
  setActiveProfileId,
  StudentWorkspaceSnapshot,
} from '../storage/studentRepository';
import {
  AccessibilitySettings,
  ActivityCompletionEvent,
  ActivityCompletionOutcome,
  ActivitySessionRecord,
  AdaptivePreferences,
  AvatarAppearance,
  AvatarEmblemId,
  AvatarFrameId,
  CompanionCustomization,
  CompanionId,
  ConceptAttemptMeta,
  DifficultyTier,
  EducationalConceptId,
  LastAccessedLocation,
  LearningPreferencePreset,
  RevisionQueueItem,
  RevisionSessionState,
  StudentProfile,
  WorldId,
} from '../types';

export interface ProfileDetailsPatch {
  displayName?: string;
  gradeLevel?: number;
  learningPreference?: LearningPreferencePreset;
  avatarEmblem?: AvatarEmblemId;
  bannerTone?: StudentProfile['customization']['bannerTone'];
}

export interface UseStudentStoreResult {
  profiles: StudentProfile[];
  workspace: StudentWorkspaceSnapshot | null;
  needsOnboarding: boolean;
  isLoading: boolean;
  storageError: string | null;
  clearStorageError: () => void;
  createProfile: (input: CreateProfileInput) => Promise<void>;
  switchProfile: (profileId: string) => Promise<void>;
  deleteProfile: (profileId: string) => Promise<void>;
  updateProfileDetails: (patch: ProfileDetailsPatch) => Promise<void>;
  updateSettings: (patch: Partial<AccessibilitySettings>) => Promise<void>;
  updateAdaptivePreferences: (patch: Partial<AdaptivePreferences>) => Promise<void>;
  updateDisplayName: (displayName: string) => Promise<void>;
  equipCompanion: (companionId: CompanionId) => Promise<void>;
  equipAvatarFrame: (frameId: AvatarFrameId) => Promise<void>;
  equipTitle: (title: string) => Promise<void>;
  updateAvatarAppearance: (patch: Partial<AvatarAppearance>) => Promise<{ ok: boolean; reason?: string }>;
  resetAvatarAppearance: () => Promise<void>;
  equipCompanionCustomization: (
    companionId: CompanionId,
    patch: Partial<CompanionCustomization>
  ) => Promise<{ ok: boolean; reason?: string }>;
  purchaseShopItem: (itemId: string) => Promise<{ ok: boolean; message: string }>;
  claimQuestReward: (questCompositeId: string) => Promise<{
    ok: boolean;
    message: string;
    xpGranted: number;
    coinsGranted: number;
    starsGranted: number;
  }>;
  exportActiveProfileJson: () => string;
  exportAllProfilesBackupJson: () => Promise<string>;
  inspectBackupJson: (rawJson: string) => BackupInspectionResult;
  applyBackupImport: (
    inspection: Extract<BackupInspectionResult, { ok: true }>,
    strategy: ImportConflictStrategy
  ) => Promise<{ ok: boolean; message: string }>;
  recordActivityCompletion: (
    event: ActivityCompletionEvent,
    options?: CompletionExecutionOptions
  ) => Promise<ActivityCompletionOutcome>;
  lastCompletionOutcome: ActivityCompletionOutcome | null;
  clearCompletionOutcome: () => void;
  recordLastAccessed: (location: Omit<LastAccessedLocation, 'accessedAt'>) => Promise<void>;
  saveActivitySession: (session: ActivitySessionRecord) => Promise<void>;
  activeRevisionSession: RevisionSessionState | null;
  saveRevisionSession: (session: RevisionSessionState | null) => Promise<void>;
  recordConceptAttempt: (
    conceptId: EducationalConceptId,
    worldId: WorldId,
    levelId: string,
    difficulty: DifficultyTier,
    isCorrect: boolean,
    meta?: ConceptAttemptMeta
  ) => Promise<void>;
  inspectProfileWorkspace: (profileId: string) => Promise<StudentWorkspaceSnapshot | null>;
  resetAllData: () => Promise<void>;
}

const REVISION_CAMP_SESSION_ID = 'revision-camp-active';

function extractRevisionSession(
  sessions: Record<string, ActivitySessionRecord> | undefined
): RevisionSessionState | null {
  const raw = sessions?.[REVISION_CAMP_SESSION_ID]?.customState?.revisionSession;
  if (!raw || typeof raw !== 'object') return null;
  return raw as RevisionSessionState;
}

function createMemoryFallbackSnapshot(): StudentWorkspaceSnapshot {
  const pid = 'default-student';
  const nodeProgress: StudentWorkspaceSnapshot['nodeProgress'] = {};
  for (const row of createDefaultNodeProgress(pid)) {
    nodeProgress[row.nodeId] = row;
  }
  const achievements: StudentWorkspaceSnapshot['achievements'] = {};
  for (const row of createDefaultAchievements(pid)) {
    achievements[row.achievementId] = row;
  }
  return {
    profile: createDefaultProfile({ id: pid }),
    nodeProgress,
    achievements,
    revisionQueue: createDefaultRevisionQueue(pid),
    skillMastery: createInitialSkillMasteryForProfile(pid),
    quests: createInitialQuestsForProfile(pid),
    learningHistory: [],
    activitySessions: {},
    conceptMastery: {},
    performanceEvents: [],
  };
}

export function useStudentStore(): UseStudentStoreResult {
  const [profiles, setProfiles] = useState<StudentProfile[]>([]);
  const [workspace, setWorkspace] = useState<StudentWorkspaceSnapshot | null>(null);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [lastCompletionOutcome, setLastCompletionOutcome] =
    useState<ActivityCompletionOutcome | null>(null);
  const purchaseLockRef = useRef<Set<string>>(new Set());
  const claimLockRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    let active = true;
    loadInitialSession()
      .then(({ profiles: loadedProfiles, activeWorkspace }) => {
        if (!active) return;
        setProfiles(loadedProfiles);
        setWorkspace(activeWorkspace);
        setNeedsOnboarding(loadedProfiles.length === 0 || !activeWorkspace);
        setStorageError(null);
      })
      .catch((error) => {
        if (!active) return;
        const fallback = createMemoryFallbackSnapshot();
        setProfiles([fallback.profile]);
        setWorkspace(fallback);
        setNeedsOnboarding(false);
        setStorageError(classifyStorageError(error).message);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const clearStorageError = useCallback(() => {
    setStorageError(null);
  }, []);

  const persistProfileUpdate = useCallback(
    async (updater: (prev: StudentProfile) => StudentProfile) => {
      if (!workspace) return;
      const previousProfile = workspace.profile;
      const nextProfile = updater(previousProfile);

      if (!isIndexedDbAvailable()) {
        setWorkspace((prev) => (prev ? { ...prev, profile: nextProfile } : prev));
        setProfiles((prev) =>
          prev.map((entry) => (entry.id === nextProfile.id ? nextProfile : entry))
        );
        return;
      }

      setWorkspace((prev) => (prev ? { ...prev, profile: nextProfile } : prev));
      setProfiles((prev) =>
        prev.map((entry) => (entry.id === nextProfile.id ? nextProfile : entry))
      );
      try {
        const saved = await saveStudentProfile(nextProfile);
        setWorkspace((prev) => (prev ? { ...prev, profile: saved } : prev));
        setProfiles((prev) => prev.map((entry) => (entry.id === saved.id ? saved : entry)));
        setStorageError(null);
      } catch (error) {
        setWorkspace((prev) => (prev ? { ...prev, profile: previousProfile } : prev));
        setProfiles((prev) =>
          prev.map((entry) => (entry.id === previousProfile.id ? previousProfile : entry))
        );
        setStorageError(classifyStorageError(error).message);
      }
    },
    [workspace]
  );

  const createProfile = useCallback(async (input: CreateProfileInput) => {
    try {
      const created = await createNewProfileWorkspace(input);
      const updatedList = await listAllProfiles();
      setProfiles(updatedList);
      setWorkspace(created);
      setNeedsOnboarding(false);
      setStorageError(null);
    } catch (error) {
      setStorageError(classifyStorageError(error).message);
    }
  }, []);

  const switchProfile = useCallback(async (profileId: string) => {
    try {
      const loaded = await loadProfileWorkspace(profileId);
      if (!loaded) return;
      await setActiveProfileId(profileId);
      setWorkspace(loaded);
      setNeedsOnboarding(false);
      setStorageError(null);
    } catch (error) {
      setStorageError(classifyStorageError(error).message);
    }
  }, []);

  const deleteProfile = useCallback(
    async (profileId: string) => {
      try {
        await deleteProfileWorkspace(profileId);
        const remaining = await listAllProfiles();
        setProfiles(remaining);

        if (remaining.length === 0) {
          setWorkspace(null);
          setNeedsOnboarding(true);
          setStorageError(null);
          return;
        }

        if (workspace?.profile.id === profileId) {
          const nextId = remaining[0].id;
          await setActiveProfileId(nextId);
          const loaded = await loadProfileWorkspace(nextId);
          setWorkspace(loaded);
        }
        setStorageError(null);
      } catch (error) {
        setStorageError(classifyStorageError(error).message);
      }
    },
    [workspace]
  );

  const updateProfileDetails = useCallback(
    async (patch: ProfileDetailsPatch) => {
      await persistProfileUpdate((prev) => {
        const cleanedName =
          typeof patch.displayName === 'string'
            ? patch.displayName.trim().slice(0, 32) || prev.displayName
            : prev.displayName;
        return {
          ...prev,
          displayName: cleanedName,
          gradeLevel: patch.gradeLevel ?? prev.gradeLevel,
          learningPreference: patch.learningPreference ?? prev.learningPreference,
          customization: {
            ...prev.customization,
            avatarEmblem: patch.avatarEmblem ?? prev.customization.avatarEmblem,
            bannerTone: patch.bannerTone ?? prev.customization.bannerTone,
          },
        };
      });
    },
    [persistProfileUpdate]
  );

  const updateSettings = useCallback(
    async (patch: Partial<AccessibilitySettings>) => {
      await persistProfileUpdate((prev) => {
        const merged = { ...prev.settings, ...patch };
        if (typeof patch.fontSizePx === 'number') {
          merged.largeText = patch.fontSizePx >= 17;
        }
        return {
          ...prev,
          settings: merged,
        };
      });
    },
    [persistProfileUpdate]
  );

  const updateAdaptivePreferences = useCallback(
    async (patch: Partial<AdaptivePreferences>) => {
      await persistProfileUpdate((prev) => ({
        ...prev,
        adaptivePreferences: {
          ...DEFAULT_ADAPTIVE_PREFERENCES,
          ...(prev.adaptivePreferences ?? {}),
          ...patch,
        },
      }));
    },
    [persistProfileUpdate]
  );

  const updateDisplayName = useCallback(
    async (displayName: string) => {
      await updateProfileDetails({ displayName });
    },
    [updateProfileDetails]
  );

  const equipCompanion = useCallback(
    async (companionId: CompanionId) => {
      await persistProfileUpdate((prev) => {
        if (!prev.unlockedCompanionIds.includes(companionId)) return prev;
        return { ...prev, activeCompanionId: companionId };
      });
    },
    [persistProfileUpdate]
  );

  const equipAvatarFrame = useCallback(
    async (frameId: AvatarFrameId) => {
      await persistProfileUpdate((prev) => ({
        ...prev,
        customization: { ...prev.customization, avatarFrame: frameId },
      }));
    },
    [persistProfileUpdate]
  );

  const equipTitle = useCallback(
    async (title: string) => {
      await persistProfileUpdate((prev) => ({
        ...prev,
        customization: { ...prev.customization, equippedTitle: title },
      }));
    },
    [persistProfileUpdate]
  );

  const updateAvatarAppearance = useCallback(
    async (patch: Partial<AvatarAppearance>): Promise<{ ok: boolean; reason?: string }> => {
      if (!workspace) return { ok: false, reason: 'Profile not loaded.' };
      const check = validateAndUpdateAvatarAppearance(workspace.profile.customization, patch);
      if (!check.ok) {
        return { ok: false, reason: check.reason };
      }
      await persistProfileUpdate((prev) => ({
        ...prev,
        customization: {
          ...prev.customization,
          avatarAppearance: check.nextAppearance,
        },
      }));
      return { ok: true };
    },
    [workspace, persistProfileUpdate]
  );

  const resetAvatarAppearance = useCallback(async () => {
    await persistProfileUpdate((prev) => ({
      ...prev,
      customization: resetAvatarAppearancePreservingItems(prev.customization),
    }));
  }, [persistProfileUpdate]);

  const equipCompanionCustomization = useCallback(
    async (
      companionId: CompanionId,
      patch: Partial<CompanionCustomization>
    ): Promise<{ ok: boolean; reason?: string }> => {
      if (!workspace) return { ok: false, reason: 'Profile not loaded.' };
      const check = validateAndUpdateCompanionCustomization(
        workspace.profile.customization,
        companionId,
        patch
      );
      if (!check.ok) {
        return { ok: false, reason: check.reason };
      }
      await persistProfileUpdate((prev) => ({
        ...prev,
        customization: {
          ...prev.customization,
          companionCustomization: {
            ...(prev.customization.companionCustomization ?? {}),
            [companionId]: check.nextCompanionConfig,
          },
        },
      }));
      return { ok: true };
    },
    [workspace, persistProfileUpdate]
  );

  const purchaseShopItem = useCallback(
    async (itemId: string): Promise<{ ok: boolean; message: string }> => {
      if (!workspace) return { ok: false, message: 'Profile not loaded yet.' };
      const lockKey = `${workspace.profile.id}::${itemId}`;
      if (purchaseLockRef.current.has(lockKey)) {
        return { ok: false, message: 'Purchase already in progress.' };
      }
      purchaseLockRef.current.add(lockKey);

      try {
        if (isIndexedDbAvailable() && !storageError) {
          const txResult = await commitShopPurchaseAtomic(workspace.profile.id, itemId);
          if (txResult.ok && txResult.updatedProfile) {
            const nextProfile = txResult.updatedProfile;
            setWorkspace((prev) => (prev ? { ...prev, profile: nextProfile } : prev));
            setProfiles((prev) =>
              prev.map((entry) => (entry.id === nextProfile.id ? nextProfile : entry))
            );
          }
          return { ok: txResult.ok, message: txResult.message };
        }

        const validation = validateAndExecuteShopPurchase(
          workspace.profile,
          itemId,
          workspace.profile.id
        );
        if (!validation.ok || !validation.nextProfile) {
          return { ok: false, message: validation.message };
        }
        const nextProfile = validation.nextProfile;
        setWorkspace((prev) => (prev ? { ...prev, profile: nextProfile } : prev));
        setProfiles((prev) =>
          prev.map((entry) => (entry.id === nextProfile.id ? nextProfile : entry))
        );
        return { ok: true, message: validation.message };
      } catch {
        return { ok: false, message: 'Unable to complete purchase safely. No coins were deducted.' };
      } finally {
        purchaseLockRef.current.delete(lockKey);
      }
    },
    [workspace, storageError]
  );

  const claimQuestReward = useCallback(
    async (
      questCompositeId: string
    ): Promise<{
      ok: boolean;
      message: string;
      xpGranted: number;
      coinsGranted: number;
      starsGranted: number;
    }> => {
      if (!workspace) {
        return {
          ok: false,
          message: 'Profile not loaded yet.',
          xpGranted: 0,
          coinsGranted: 0,
          starsGranted: 0,
        };
      }
      if (claimLockRef.current.has(questCompositeId)) {
        return {
          ok: false,
          message: 'Claim already in progress.',
          xpGranted: 0,
          coinsGranted: 0,
          starsGranted: 0,
        };
      }
      claimLockRef.current.add(questCompositeId);

      try {
        if (isIndexedDbAvailable() && !storageError) {
          const res = await commitQuestClaimAtomic(workspace.profile.id, questCompositeId);
          if (res.ok && res.updatedProfile && res.updatedQuest) {
            const nextProfile = res.updatedProfile;
            const nextQuest = res.updatedQuest;
            setWorkspace((prev) =>
              prev
                ? {
                    ...prev,
                    profile: nextProfile,
                    quests: prev.quests.map((q) =>
                      q.compositeId === nextQuest.compositeId ? nextQuest : q
                    ),
                  }
                : prev
            );
            setProfiles((prev) =>
              prev.map((entry) => (entry.id === nextProfile.id ? nextProfile : entry))
            );
          }
          return {
            ok: res.ok,
            message: res.message,
            xpGranted: res.xpGranted,
            coinsGranted: res.coinsGranted,
            starsGranted: res.starsGranted,
          };
        }

        const targetQuest = workspace.quests.find((q) => q.compositeId === questCompositeId);
        if (!targetQuest) {
          return {
            ok: false,
            message: 'Quest not found.',
            xpGranted: 0,
            coinsGranted: 0,
            starsGranted: 0,
          };
        }
        const claim = claimQuestRewardPure({
          quest: targetQuest,
          expectedProfileId: workspace.profile.id,
        });
        if (!claim.ok || !claim.updatedQuest) {
          return {
            ok: false,
            message: claim.message,
            xpGranted: 0,
            coinsGranted: 0,
            starsGranted: 0,
          };
        }
        const nextQuest = claim.updatedQuest;
        const nextProfile: StudentProfile = {
          ...workspace.profile,
          xp: workspace.profile.xp + claim.xpGranted,
          coins: workspace.profile.coins + claim.coinsGranted,
          stars: workspace.profile.stars + claim.starsGranted,
          updatedAt: new Date().toISOString(),
        };
        setWorkspace((prev) =>
          prev
            ? {
                ...prev,
                profile: nextProfile,
                quests: prev.quests.map((q) =>
                  q.compositeId === nextQuest.compositeId ? nextQuest : q
                ),
              }
            : prev
        );
        setProfiles((prev) =>
          prev.map((entry) => (entry.id === nextProfile.id ? nextProfile : entry))
        );
        return {
          ok: true,
          message: claim.message,
          xpGranted: claim.xpGranted,
          coinsGranted: claim.coinsGranted,
          starsGranted: claim.starsGranted,
        };
      } catch {
        return {
          ok: false,
          message: 'Unable to claim quest reward safely.',
          xpGranted: 0,
          coinsGranted: 0,
          starsGranted: 0,
        };
      } finally {
        claimLockRef.current.delete(questCompositeId);
      }
    },
    [workspace, storageError]
  );

  const exportActiveProfileJson = useCallback(() => {
    if (!workspace) return '{}';
    return serializeSingleProfileBackup(workspace);
  }, [workspace]);

  const exportAllProfilesBackupJson = useCallback(async () => {
    return exportAllProfilesJson(profiles);
  }, [profiles]);

  const inspectBackupJson = useCallback(
    (rawJson: string) => {
      return inspectBackupPayload(rawJson, profiles);
    },
    [profiles]
  );

  const applyBackupImport = useCallback(
    async (
      inspection: Extract<BackupInspectionResult, { ok: true }>,
      strategy: ImportConflictStrategy
    ): Promise<{ ok: boolean; message: string }> => {
      try {
        const { importedCount, lastImportedProfileId } = await commitBackupImport(
          inspection.bundles,
          inspection.conflicts,
          strategy
        );
        const refreshedProfiles = await listAllProfiles();
        const loaded = await loadProfileWorkspace(lastImportedProfileId);
        setProfiles(refreshedProfiles);
        setWorkspace(loaded);
        setNeedsOnboarding(false);
        setStorageError(null);
        return {
          ok: true,
          message:
            importedCount === 1
              ? 'Student profile backup restored safely.'
              : `${importedCount} student profiles restored safely.`,
        };
      } catch (error) {
        return {
          ok: false,
          message: error instanceof Error ? error.message : 'Unable to restore backup.',
        };
      }
    },
    []
  );

  const recordActivityCompletion = useCallback(
    async (
      event: ActivityCompletionEvent,
      options?: CompletionExecutionOptions
    ): Promise<ActivityCompletionOutcome> => {
      if (!workspace) {
        return {
          ok: false,
          error: 'No active profile loaded.',
          rewards: { xpEarned: 0, coinsEarned: 0, starsEarned: 0, grants: [] },
          previousLevel: 1,
          newLevel: 1,
          leveledUp: false,
          newRankTitle: 'Trail Apprentice',
          newlyUnlockedAchievements: [],
          completedQuests: [],
          unlockedNextLevelIds: [],
          unlockedMilestones: [],
          companionEvolutions: [],
          newlyUnlockedCosmetics: [],
          notes: [],
        };
      }

      try {
        const { outcome, workspace: updatedWs } = await commitActivityCompletionAtomic(
          workspace.profile.id,
          event,
          options
        );

        if (updatedWs) {
          setWorkspace((prev) => ({
            ...updatedWs,
            activitySessions: updatedWs.activitySessions ?? prev?.activitySessions ?? {},
            conceptMastery: updatedWs.conceptMastery ?? prev?.conceptMastery ?? {},
            performanceEvents: updatedWs.performanceEvents ?? prev?.performanceEvents ?? [],
          }));
          setProfiles((prev) =>
            prev.map((entry) => (entry.id === updatedWs.profile.id ? updatedWs.profile : entry))
          );
        }

        if (outcome.ok) {
          setLastCompletionOutcome(outcome);
          setStorageError(null);
        }

        return outcome;
      } catch (error) {
        const classified = classifyStorageError(error);
        setStorageError(classified.message);
        return {
          ok: false,
          error: classified.message,
          rewards: { xpEarned: 0, coinsEarned: 0, starsEarned: 0, grants: [] },
          previousLevel: 1,
          newLevel: 1,
          leveledUp: false,
          newRankTitle: workspace.profile.customization.equippedTitle || 'Trail Apprentice',
          newlyUnlockedAchievements: [],
          completedQuests: [],
          unlockedNextLevelIds: [],
          unlockedMilestones: [],
          companionEvolutions: [],
          newlyUnlockedCosmetics: [],
          notes: [classified.message],
        };
      }
    },
    [workspace]
  );

  const saveActivitySession = useCallback(
    async (session: ActivitySessionRecord) => {
      if (!workspace || session.profileId !== workspace.profile.id) return;
      setWorkspace((prev) =>
        prev
          ? {
              ...prev,
              activitySessions: {
                ...(prev.activitySessions ?? {}),
                [session.activityId]: session,
              },
            }
          : prev
      );
      if (!isIndexedDbAvailable()) return;
      try {
        await saveActivitySessionRecord(session);
        setStorageError(null);
      } catch (error) {
        setStorageError(classifyStorageError(error).message);
      }
    },
    [workspace]
  );

  const saveRevisionSession = useCallback(
    async (session: RevisionSessionState | null) => {
      if (!workspace) return;
      const profileId = workspace.profile.id;
      const nowIso = new Date().toISOString();
      const currentItem = session?.items[session.currentIndex];
      const derivedWorldId: WorldId =
        session?.worldFilter && session.worldFilter !== 'all'
          ? session.worldFilter
          : currentItem?.worldId ?? 'math-mountain';
      const wrapped: ActivitySessionRecord = {
        compositeId: `${profileId}::${REVISION_CAMP_SESSION_ID}`,
        profileId,
        activityId: REVISION_CAMP_SESSION_ID,
        worldId: derivedWorldId,
        levelId: currentItem?.levelId ?? 'mm-01-angles',
        stageType: 'practice',
        currentStepIndex: session?.currentIndex ?? 0,
        difficulty: currentItem?.difficulty ?? 'beginner',
        questionIds: session ? session.items.map((i) => i.questionId) : [],
        selectedAnswers: session?.submittedAnswers ?? {},
        resultsByStep: session?.resultsByItem ?? {},
        hintTiersUsed: session?.hintsByItem ?? {},
        attemptsByStep: session?.attemptsByItem ?? {},
        customState: {
          revisionSession: session,
        },
        completionEventId: session?.sessionId ?? `rev-idle-${profileId}`,
        activityType: 'targeted-revision',
        status: session ? session.status : 'completed',
        startedAt: session?.startedAt ?? nowIso,
        updatedAt: nowIso,
      };
      await saveActivitySession(wrapped);
    },
    [workspace, saveActivitySession]
  );

  const recordConceptAttempt = useCallback(
    async (
      conceptId: EducationalConceptId,
      worldId: WorldId,
      levelId: string,
      difficulty: DifficultyTier,
      isCorrect: boolean,
      meta?: ConceptAttemptMeta
    ) => {
      if (!workspace) return;
      const profileId = workspace.profile.id;
      const existing = workspace.conceptMastery?.[conceptId];
      const updateResult = updateConceptMasteryRecord({
        profileId,
        conceptId,
        worldId,
        levelId,
        difficulty,
        isCorrect,
        existingRecord: existing,
        meta,
      });

      if (updateResult.pausedIgnored || updateResult.duplicateIgnored) {
        return;
      }

      const updatedRecord = updateResult.record;
      const conceptDef = isRegisteredConceptId(conceptId) ? getConceptDefinition(conceptId) : null;
      const nodeUnlocked =
        Boolean(workspace.nodeProgress[updatedRecord.levelId]) &&
        workspace.nodeProgress[updatedRecord.levelId].status !== 'locked';

      // Synchronize Spaced Revision item cleanly for concept evidence
      let nextRevisionItem: RevisionQueueItem | null = null;
      const revIdx = workspace.revisionQueue.findIndex(
        (item) =>
          item.conceptId === conceptId ||
          (!item.conceptId && item.nodeId === updatedRecord.levelId)
      );

      if (revIdx >= 0) {
        const baseRev = workspace.revisionQueue[revIdx];
        const scheduled = computeNextRevisionSchedule(
          {
            ...baseRev,
            conceptId,
            topicTitle: conceptDef?.displayName ?? baseRev.topicTitle,
          },
          updatedRecord.masteryPercent,
          updatedRecord.lastPracticedAt,
          {
            evidenceTier: updateResult.evidenceTier,
            misconceptionIds: updateResult.detectedMisconceptions,
            isCorrect,
          }
        );
        nextRevisionItem = scheduled;
      } else if (nodeUnlocked) {
        const levelNode = WORLDS.flatMap((w) => w.nodes).find(
          (n) => n.id === updatedRecord.levelId
        );
        nextRevisionItem = computeNextRevisionSchedule(
          {
            id: `${profileId}::rev-${conceptId}`,
            profileId,
            worldId,
            nodeId: updatedRecord.levelId,
            conceptId,
            topicTitle: conceptDef?.displayName ?? levelNode?.title ?? conceptId,
            intervalDays: 1,
            easeFactor: 2.5,
            dueDate: updatedRecord.lastPracticedAt,
            lastMasteryScore: updatedRecord.masteryPercent,
          },
          updatedRecord.masteryPercent,
          updatedRecord.lastPracticedAt,
          {
            evidenceTier: updateResult.evidenceTier,
            misconceptionIds: updateResult.detectedMisconceptions,
            isCorrect,
          }
        );
      }

      setWorkspace((prev) => {
        if (!prev) return prev;
        const nextQueue = [...prev.revisionQueue];
        if (nextRevisionItem) {
          if (revIdx >= 0) {
            nextQueue[revIdx] = nextRevisionItem;
          } else {
            nextQueue.push(nextRevisionItem);
          }
        }
        const nextEvents = updateResult.evidenceEvent
          ? [...(prev.performanceEvents ?? []), updateResult.evidenceEvent]
          : prev.performanceEvents ?? [];
        return {
          ...prev,
          conceptMastery: {
            ...(prev.conceptMastery ?? {}),
            [conceptId]: updatedRecord,
          },
          revisionQueue: nextQueue,
          performanceEvents: nextEvents,
        };
      });

      if (isIndexedDbAvailable()) {
        try {
          await commitAdaptiveEvidenceAtomic({
            profileId,
            conceptRecord: updatedRecord,
            evidenceEvent: updateResult.evidenceEvent,
            revisionItem: nextRevisionItem,
          });
          setStorageError(null);
        } catch (error) {
          setStorageError(classifyStorageError(error).message);
        }
      }
    },
    [workspace]
  );

  const clearCompletionOutcome = useCallback(() => {
    setLastCompletionOutcome(null);
  }, []);

  const recordLastAccessed = useCallback(
    async (location: Omit<LastAccessedLocation, 'accessedAt'>) => {
      if (!workspace) return;
      const current = workspace.profile.lastAccessed;
      if (
        current &&
        current.worldId === location.worldId &&
        current.levelId === location.levelId &&
        current.stageType === location.stageType
      ) {
        return;
      }

      await persistProfileUpdate((prev) => ({
        ...prev,
        lastAccessed: {
          worldId: location.worldId,
          levelId: location.levelId,
          stageType: location.stageType,
          accessedAt: new Date().toISOString(),
        },
      }));
    },
    [workspace, persistProfileUpdate]
  );

  const resetAllData = useCallback(async () => {
    try {
      const { profiles: freshProfiles, activeWorkspace } = await resetAllWorkspaces();
      setProfiles(freshProfiles);
      setWorkspace(activeWorkspace);
      setNeedsOnboarding(false);
      setLastCompletionOutcome(null);
      setStorageError(null);
    } catch {
      const fallback = createMemoryFallbackSnapshot();
      setProfiles([fallback.profile]);
      setWorkspace(fallback);
    }
  }, []);

  const inspectProfileWorkspace = useCallback(
    async (profileId: string): Promise<StudentWorkspaceSnapshot | null> => {
      if (workspace?.profile.id === profileId) {
        return workspace;
      }
      if (!isIndexedDbAvailable()) {
        return null;
      }
      try {
        return await loadProfileWorkspace(profileId);
      } catch {
        return null;
      }
    },
    [workspace]
  );

  const activeRevisionSession = extractRevisionSession(workspace?.activitySessions);

  return {
    profiles,
    workspace,
    needsOnboarding,
    isLoading,
    storageError,
    clearStorageError,
    createProfile,
    switchProfile,
    deleteProfile,
    updateProfileDetails,
    updateSettings,
    updateAdaptivePreferences,
    updateDisplayName,
    equipCompanion,
    equipAvatarFrame,
    equipTitle,
    updateAvatarAppearance,
    resetAvatarAppearance,
    equipCompanionCustomization,
    purchaseShopItem,
    claimQuestReward,
    exportActiveProfileJson,
    exportAllProfilesBackupJson,
    inspectBackupJson,
    applyBackupImport,
    recordActivityCompletion,
    lastCompletionOutcome,
    clearCompletionOutcome,
    recordLastAccessed,
    saveActivitySession,
    activeRevisionSession,
    saveRevisionSession,
    recordConceptAttempt,
    inspectProfileWorkspace,
    resetAllData,
  };
}
