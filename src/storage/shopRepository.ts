import { claimQuestRewardPure } from '../algorithms/questEngine';
import { validateAndExecuteShopPurchase } from '../algorithms/shopEngine';
import { QuestRecord, StudentProfile } from '../types';
import { normalizeProfileRecord, openDatabase, STORE_NAMES } from './db';

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed.'));
  });
}

export interface AtomicPurchaseResult {
  ok: boolean;
  message: string;
  updatedProfile?: StudentProfile;
}

/**
 * Executes a shop purchase inside a single readwrite IndexedDB transaction on PROFILES.
 * Prevents race conditions, double-click deductions, negative coin balances, and cross-profile mutations.
 */
export async function commitShopPurchaseAtomic(
  profileId: string,
  itemId: string
): Promise<AtomicPurchaseResult> {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORE_NAMES.PROFILES], 'readwrite');
    let result: AtomicPurchaseResult = { ok: false, message: 'Purchase transaction failed.' };

    tx.oncomplete = () => resolve(result);
    tx.onerror = () => reject(tx.error ?? new Error('Atomic shop purchase transaction failed.'));
    tx.onabort = () => reject(tx.error ?? new Error('Atomic shop purchase transaction aborted.'));

    requestToPromise<StudentProfile | undefined>(tx.objectStore(STORE_NAMES.PROFILES).get(profileId))
      .then((rawProfile) => {
        if (!rawProfile) {
          result = { ok: false, message: 'Student profile not found.' };
          return;
        }
        const profile = normalizeProfileRecord(rawProfile);
        const validation = validateAndExecuteShopPurchase(profile, itemId, profileId);
        if (!validation.ok || !validation.nextProfile) {
          result = { ok: false, message: validation.message };
          return;
        }
        tx.objectStore(STORE_NAMES.PROFILES).put(validation.nextProfile);
        result = {
          ok: true,
          message: validation.message,
          updatedProfile: validation.nextProfile,
        };
      })
      .catch((err) => {
        try {
          tx.abort();
        } catch {
          // ignore
        }
        reject(err);
      });
  });
}

export interface AtomicQuestClaimResult {
  ok: boolean;
  message: string;
  updatedProfile?: StudentProfile;
  updatedQuest?: QuestRecord;
  xpGranted: number;
  coinsGranted: number;
  starsGranted: number;
}

/**
 * Atomically claims a completed quest's rewards inside a single readwrite IndexedDB transaction
 * across PROFILES and QUESTS so quests cannot be double-claimed.
 */
export async function commitQuestClaimAtomic(
  profileId: string,
  questCompositeId: string
): Promise<AtomicQuestClaimResult> {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORE_NAMES.PROFILES, STORE_NAMES.QUESTS], 'readwrite');
    let result: AtomicQuestClaimResult = {
      ok: false,
      message: 'Quest claim transaction failed.',
      xpGranted: 0,
      coinsGranted: 0,
      starsGranted: 0,
    };

    tx.oncomplete = () => resolve(result);
    tx.onerror = () => reject(tx.error ?? new Error('Atomic quest claim transaction failed.'));
    tx.onabort = () => reject(tx.error ?? new Error('Atomic quest claim transaction aborted.'));

    Promise.all([
      requestToPromise<StudentProfile | undefined>(
        tx.objectStore(STORE_NAMES.PROFILES).get(profileId)
      ),
      requestToPromise<QuestRecord | undefined>(
        tx.objectStore(STORE_NAMES.QUESTS).get(questCompositeId)
      ),
    ])
      .then(([rawProfile, quest]) => {
        if (!rawProfile) {
          result = {
            ok: false,
            message: 'Student profile not found.',
            xpGranted: 0,
            coinsGranted: 0,
            starsGranted: 0,
          };
          return;
        }
        if (!quest) {
          result = {
            ok: false,
            message: 'Quest record not found.',
            xpGranted: 0,
            coinsGranted: 0,
            starsGranted: 0,
          };
          return;
        }

        const profile = normalizeProfileRecord(rawProfile);
        const nowIso = new Date().toISOString();
        const claim = claimQuestRewardPure({
          quest,
          expectedProfileId: profileId,
          claimedAtIso: nowIso,
        });

        if (!claim.ok || !claim.updatedQuest) {
          result = {
            ok: false,
            message: claim.message,
            xpGranted: 0,
            coinsGranted: 0,
            starsGranted: 0,
          };
          return;
        }

        const updatedProfile = normalizeProfileRecord({
          ...profile,
          xp: profile.xp + claim.xpGranted,
          coins: profile.coins + claim.coinsGranted,
          stars: profile.stars + claim.starsGranted,
          updatedAt: nowIso,
        });

        tx.objectStore(STORE_NAMES.PROFILES).put(updatedProfile);
        tx.objectStore(STORE_NAMES.QUESTS).put(claim.updatedQuest);

        result = {
          ok: true,
          message: claim.message,
          updatedProfile,
          updatedQuest: claim.updatedQuest,
          xpGranted: claim.xpGranted,
          coinsGranted: claim.coinsGranted,
          starsGranted: claim.starsGranted,
        };
      })
      .catch((err) => {
        try {
          tx.abort();
        } catch {
          // ignore
        }
        reject(err);
      });
  });
}
