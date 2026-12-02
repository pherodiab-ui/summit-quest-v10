import {
  CompletionExecutionOptions,
  processActivityCompletion,
} from '../algorithms/rewardEngine';
import {
  AchievementProgress,
  ActivityCompletionEvent,
  ActivityCompletionOutcome,
  ConceptPerformanceRecord,
  LearningHistoryEntry,
  ProcessedCompletionRecord,
  QuestRecord,
  RevisionQueueItem,
  SkillMasteryRecord,
  StudentProfile,
  WorldNodeProgress,
} from '../types';
import { idbGetByProfile, normalizeProfileRecord, openDatabase, STORE_NAMES } from './db';
import { StudentWorkspaceSnapshot } from './studentRepository';

export async function loadProcessedCompletions(
  profileId: string
): Promise<ProcessedCompletionRecord[]> {
  return idbGetByProfile<ProcessedCompletionRecord>(STORE_NAMES.COMPLETION_EVENTS, profileId);
}

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'));
  });
}

/**
 * Atomically reads the profile's persisted state, evaluates rewards/unlocks/achievements,
 * and writes all affected stores within a single readwrite IndexedDB transaction.
 */
export async function commitActivityCompletionAtomic(
  profileId: string,
  event: ActivityCompletionEvent,
  options?: CompletionExecutionOptions
): Promise<{
  outcome: ActivityCompletionOutcome;
  workspace: StudentWorkspaceSnapshot | null;
}> {
  const db = await openDatabase();

  const storeList = [
    STORE_NAMES.PROFILES,
    STORE_NAMES.PROFILE_PROGRESS,
    STORE_NAMES.PROFILE_ACHIEVEMENTS,
    STORE_NAMES.PROFILE_REVISION_QUEUE,
    STORE_NAMES.SKILL_MASTERY,
    STORE_NAMES.QUESTS,
    STORE_NAMES.LEARNING_HISTORY,
    STORE_NAMES.COMPLETION_EVENTS,
    STORE_NAMES.CONCEPT_MASTERY,
  ];

  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeList, 'readwrite');

    let outcomeResult: ActivityCompletionOutcome | null = null;
    let updatedWorkspaceResult: StudentWorkspaceSnapshot | null = null;

    tx.oncomplete = () => {
      resolve({
        outcome: outcomeResult ?? {
          ok: false,
          error: 'Transaction completed without an outcome.',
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
        },
        workspace: updatedWorkspaceResult,
      });
    };

    tx.onerror = () => {
      reject(tx.error ?? new Error('Atomic completion transaction failed.'));
    };

    tx.onabort = () => {
      reject(tx.error ?? new Error('Atomic completion transaction aborted.'));
    };

    Promise.all([
      requestToPromise<StudentProfile | undefined>(
        tx.objectStore(STORE_NAMES.PROFILES).get(profileId)
      ),
      requestToPromise<WorldNodeProgress[]>(
        tx.objectStore(STORE_NAMES.PROFILE_PROGRESS).index('byProfile').getAll(profileId)
      ),
      requestToPromise<AchievementProgress[]>(
        tx.objectStore(STORE_NAMES.PROFILE_ACHIEVEMENTS).index('byProfile').getAll(profileId)
      ),
      requestToPromise<RevisionQueueItem[]>(
        tx.objectStore(STORE_NAMES.PROFILE_REVISION_QUEUE).index('byProfile').getAll(profileId)
      ),
      requestToPromise<SkillMasteryRecord[]>(
        tx.objectStore(STORE_NAMES.SKILL_MASTERY).index('byProfile').getAll(profileId)
      ),
      requestToPromise<QuestRecord[]>(
        tx.objectStore(STORE_NAMES.QUESTS).index('byProfile').getAll(profileId)
      ),
      requestToPromise<LearningHistoryEntry[]>(
        tx.objectStore(STORE_NAMES.LEARNING_HISTORY).index('byProfile').getAll(profileId)
      ),
      requestToPromise<ProcessedCompletionRecord[]>(
        tx.objectStore(STORE_NAMES.COMPLETION_EVENTS).index('byProfile').getAll(profileId)
      ),
      requestToPromise<ConceptPerformanceRecord[]>(
        tx.objectStore(STORE_NAMES.CONCEPT_MASTERY).index('byProfile').getAll(profileId)
      ),
    ])
      .then(
        ([
          rawProfile,
          progressRows,
          achievementRows,
          revisionRows,
          skillRows,
          questRows,
          historyRows,
          processedRows,
          conceptMasteryRows,
        ]) => {
          if (!rawProfile) {
            outcomeResult = {
              ok: false,
              error: 'Active student profile not found.',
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
            return;
          }

          const nodeProgress: Record<string, WorldNodeProgress> = {};
          for (const row of progressRows ?? []) {
            nodeProgress[row.nodeId] = row;
          }
          const achievements: Record<string, AchievementProgress> = {};
          for (const row of achievementRows ?? []) {
            achievements[row.achievementId] = row;
          }
          const conceptMastery: Record<string, ConceptPerformanceRecord> = {};
          for (const row of conceptMasteryRows ?? []) {
            conceptMastery[row.conceptId] = row;
          }

          const snapshot: StudentWorkspaceSnapshot = {
            profile: normalizeProfileRecord(rawProfile),
            nodeProgress,
            achievements,
            revisionQueue: revisionRows ?? [],
            skillMastery: skillRows ?? [],
            quests: questRows ?? [],
            learningHistory: historyRows ?? [],
            conceptMastery,
          };

          const engineResult = processActivityCompletion(
            {
              workspace: snapshot,
              processedCompletions: processedRows ?? [],
            },
            event,
            options
          );

          outcomeResult = engineResult.outcome;

          if (!engineResult.outcome.ok) {
            updatedWorkspaceResult = snapshot;
            return;
          }

          const nextWs = engineResult.nextState.workspace;
          updatedWorkspaceResult = nextWs;

          tx.objectStore(STORE_NAMES.PROFILES).put(nextWs.profile);

          const progressStore = tx.objectStore(STORE_NAMES.PROFILE_PROGRESS);
          for (const row of Object.values(nextWs.nodeProgress)) {
            progressStore.put(row);
          }

          const achStore = tx.objectStore(STORE_NAMES.PROFILE_ACHIEVEMENTS);
          for (const row of Object.values(nextWs.achievements)) {
            achStore.put(row);
          }

          const revStore = tx.objectStore(STORE_NAMES.PROFILE_REVISION_QUEUE);
          for (const row of nextWs.revisionQueue) {
            revStore.put(row);
          }

          const skillStore = tx.objectStore(STORE_NAMES.SKILL_MASTERY);
          for (const row of nextWs.skillMastery) {
            skillStore.put(row);
          }

          const questStore = tx.objectStore(STORE_NAMES.QUESTS);
          for (const row of nextWs.quests) {
            questStore.put(row);
          }

          const historyStore = tx.objectStore(STORE_NAMES.LEARNING_HISTORY);
          const newestHistory = nextWs.learningHistory[nextWs.learningHistory.length - 1];
          if (newestHistory) {
            historyStore.put(newestHistory);
          }

          const completionStore = tx.objectStore(STORE_NAMES.COMPLETION_EVENTS);
          const newestCompletion =
            engineResult.nextState.processedCompletions[
              engineResult.nextState.processedCompletions.length - 1
            ];
          if (newestCompletion) {
            completionStore.put(newestCompletion);
          }
        }
      )
      .catch((err) => {
        try {
          tx.abort();
        } catch {
          // Ignore abort failure
        }
        reject(err);
      });
  });
}
