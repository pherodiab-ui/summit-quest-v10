import { resolveSafeAvatarAppearance, resolveSafeCompanionCustomization } from '../algorithms/customizationEngine';
import { DEFAULT_ADAPTIVE_PREFERENCES } from '../constants/adaptiveConfig';
import { DEFAULT_ACCESSIBILITY_SETTINGS } from '../constants/designTokens';
import {
  AchievementProgress,
  CompanionEvolutionProgress,
  CompanionId,
  RevisionQueueItem,
  StudentProfile,
  WorldNodeProgress,
} from '../types';

export const DB_NAME = 'summitquest-local-db';
export const DB_VERSION = 5;

export const STORE_NAMES = {
  // Legacy v1 stores retained for safe backward-compatible reads during upgrade
  LEGACY_NODE_PROGRESS: 'nodeProgress',
  LEGACY_ACHIEVEMENTS: 'achievements',
  LEGACY_REVISION_QUEUE: 'revisionQueue',
  // Active v2/v3/v4/v5 stores
  PROFILES: 'profiles',
  APP_META: 'appMeta',
  PROFILE_PROGRESS: 'profileProgress',
  PROFILE_ACHIEVEMENTS: 'profileAchievements',
  PROFILE_REVISION_QUEUE: 'profileRevisionQueue',
  SKILL_MASTERY: 'skillMastery',
  QUESTS: 'quests',
  LEARNING_HISTORY: 'learningHistory',
  COMPLETION_EVENTS: 'completionEvents',
  ACTIVITY_SESSIONS: 'activitySessions',
  CONCEPT_MASTERY: 'conceptMastery',
  PERFORMANCE_EVENTS: 'performanceEvents',
} as const;

export type StoreName = (typeof STORE_NAMES)[keyof typeof STORE_NAMES];

let dbPromise: Promise<IDBDatabase> | null = null;

export function isIndexedDbAvailable(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

export interface ClassifiedStorageError {
  code: 'quota' | 'blocked' | 'unavailable' | 'unknown';
  message: string;
}

export function classifyStorageError(err: unknown): ClassifiedStorageError {
  const name =
    err && typeof err === 'object' && 'name' in err ? String((err as { name?: unknown }).name) : '';
  const msg =
    err instanceof Error
      ? err.message
      : err && typeof err === 'object' && 'message' in err
      ? String((err as { message?: unknown }).message)
      : String(err ?? '');
  const combined = `${name} ${msg}`.toLowerCase();

  if (
    name === 'QuotaExceededError' ||
    name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    combined.includes('quota')
  ) {
    return {
      code: 'quota',
      message:
        'Browser storage quota exceeded. Export a JSON backup in Settings and free browser storage; no existing database records were cleared.',
    };
  }

  if (
    name === 'SecurityError' ||
    name === 'InvalidStateError' ||
    combined.includes('private') ||
    combined.includes('blocked')
  ) {
    return {
      code: 'blocked',
      message:
        'Local browser storage is currently restricted (for example in private browsing or blocked site storage). Export a JSON backup to save your progress.',
    };
  }

  if (!isIndexedDbAvailable() || combined.includes('unavailable')) {
    return {
      code: 'unavailable',
      message:
        'Browser IndexedDB storage is unavailable in this environment. Progress stays in temporary session memory only.',
    };
  }

  return {
    code: 'unknown',
    message:
      'Could not save changes to local IndexedDB right now. Export a JSON backup in Settings if this continues.',
  };
}

export interface StoragePersistenceStatus {
  supported: boolean;
  persisted: boolean;
  estimateUsageBytes?: number;
  estimateQuotaBytes?: number;
}

export async function getStoragePersistenceStatus(): Promise<StoragePersistenceStatus> {
  if (typeof navigator === 'undefined' || !navigator.storage) {
    return { supported: false, persisted: false };
  }
  let persisted = false;
  let estimateUsageBytes: number | undefined;
  let estimateQuotaBytes: number | undefined;
  try {
    if (typeof navigator.storage.persisted === 'function') {
      persisted = await navigator.storage.persisted();
    }
    if (typeof navigator.storage.estimate === 'function') {
      const est = await navigator.storage.estimate();
      if (typeof est.usage === 'number') estimateUsageBytes = est.usage;
      if (typeof est.quota === 'number') estimateQuotaBytes = est.quota;
    }
  } catch {
    return { supported: false, persisted: false };
  }
  return {
    supported: typeof navigator.storage.persist === 'function',
    persisted,
    estimateUsageBytes,
    estimateQuotaBytes,
  };
}

export async function requestPersistentStorage(): Promise<{ supported: boolean; persisted: boolean }> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.storage ||
    typeof navigator.storage.persist !== 'function'
  ) {
    return { supported: false, persisted: false };
  }
  try {
    const persisted = await navigator.storage.persist();
    return { supported: true, persisted };
  } catch {
    return { supported: true, persisted: false };
  }
}

function normalizeCompanionEvolutionMap(
  raw: Partial<Record<CompanionId, CompanionEvolutionProgress>> | undefined,
  createdAt: string
): Partial<Record<CompanionId, CompanionEvolutionProgress>> {
  const companionIds: CompanionId[] = [
    'compass-owl',
    'vector-fox',
    'tempo-otter',
    'prism-lynx',
  ];
  const result: Partial<Record<CompanionId, CompanionEvolutionProgress>> = {};
  for (const cid of companionIds) {
    const entry = raw?.[cid];
    const forms = Array.isArray(entry?.unlockedForms) && entry.unlockedForms.length > 0
      ? entry.unlockedForms
      : [1 as const];
    const unlockedForm = entry?.unlockedForm ?? 1;
    result[cid] = {
      unlockedForm,
      unlockedForms: Array.from(new Set([1 as const, ...forms])).sort() as (1 | 2 | 3)[],
      unlockedAtByForm: {
        1: createdAt,
        ...(entry?.unlockedAtByForm ?? {}),
      },
    };
  }
  return result;
}

export function normalizeProfileRecord(raw: Partial<StudentProfile> & { id: string }): StudentProfile {
  const now = new Date().toISOString();
  const createdAt = raw.createdAt ?? now;
  const rawSettings = (raw.settings ?? {}) as Partial<StudentProfile['settings']>;
  const rawCustom = (raw.customization ?? {}) as Partial<StudentProfile['customization']>;

  const baseFontSize =
    typeof rawSettings.fontSizePx === 'number'
      ? rawSettings.fontSizePx
      : rawSettings.largeText
      ? 17.5
      : DEFAULT_ACCESSIBILITY_SETTINGS.fontSizePx;

  const isDyslexia = Boolean(rawSettings.dyslexiaFont);
  const ownedItemIds = Array.isArray(rawCustom.ownedItemIds) ? rawCustom.ownedItemIds : [];
  const rawCompCustom = rawCustom.companionCustomization ?? {};

  return {
    id: raw.id,
    displayName: raw.displayName?.trim() || 'Explorer',
    gradeLevel: typeof raw.gradeLevel === 'number' ? raw.gradeLevel : 8,
    learningPreference: raw.learningPreference ?? 'standard',
    xp: typeof raw.xp === 'number' ? Math.max(0, raw.xp) : 0,
    coins: typeof raw.coins === 'number' ? Math.max(0, raw.coins) : 0,
    stars: typeof raw.stars === 'number' ? Math.max(0, raw.stars) : 0,
    streakDays: typeof raw.streakDays === 'number' ? Math.max(0, raw.streakDays) : 0,
    totalMinutesPracticed:
      typeof raw.totalMinutesPracticed === 'number' ? Math.max(0, raw.totalMinutesPracticed) : 0,
    activeCompanionId: raw.activeCompanionId ?? 'compass-owl',
    unlockedCompanionIds: Array.isArray(raw.unlockedCompanionIds)
      ? raw.unlockedCompanionIds
      : ['compass-owl'],
    customization: {
      avatarEmblem: rawCustom.avatarEmblem ?? 'compass',
      avatarFrame: rawCustom.avatarFrame ?? 'slate-compass',
      bannerTone: rawCustom.bannerTone ?? 'cobalt',
      equippedTitle: rawCustom.equippedTitle ?? 'Trail Apprentice',
      ownedItemIds,
      inventory: Array.isArray(rawCustom.inventory)
        ? rawCustom.inventory
        : ownedItemIds.map((itemId) => ({
            itemId,
            acquiredAt: createdAt,
            quantity: 1,
          })),
      avatarAppearance: resolveSafeAvatarAppearance(rawCustom.avatarAppearance, ownedItemIds),
      companionCustomization: {
        'compass-owl': resolveSafeCompanionCustomization(rawCompCustom['compass-owl'], ownedItemIds),
        'vector-fox': resolveSafeCompanionCustomization(rawCompCustom['vector-fox'], ownedItemIds),
        'tempo-otter': resolveSafeCompanionCustomization(rawCompCustom['tempo-otter'], ownedItemIds),
        'prism-lynx': resolveSafeCompanionCustomization(rawCompCustom['prism-lynx'], ownedItemIds),
      },
      companionEvolution: normalizeCompanionEvolutionMap(rawCustom.companionEvolution, createdAt),
      unlockedMilestoneIds: Array.isArray(rawCustom.unlockedMilestoneIds)
        ? Array.from(new Set(rawCustom.unlockedMilestoneIds))
        : [],
      milestoneUnlockedAt:
        rawCustom.milestoneUnlockedAt && typeof rawCustom.milestoneUnlockedAt === 'object'
          ? { ...rawCustom.milestoneUnlockedAt }
          : {},
    },
    settings: {
      ...DEFAULT_ACCESSIBILITY_SETTINGS,
      ...rawSettings,
      presentationStyle:
        rawSettings.presentationStyle === 'full-adventure' ? 'full-adventure' : 'calm-adventure',
      fontSizePx: baseFontSize,
      letterSpacingEm:
        typeof rawSettings.letterSpacingEm === 'number'
          ? rawSettings.letterSpacingEm
          : isDyslexia
          ? 0.025
          : DEFAULT_ACCESSIBILITY_SETTINGS.letterSpacingEm,
      wordSpacingEm:
        typeof rawSettings.wordSpacingEm === 'number'
          ? rawSettings.wordSpacingEm
          : isDyslexia
          ? 0.08
          : DEFAULT_ACCESSIBILITY_SETTINGS.wordSpacingEm,
      lineHeight:
        typeof rawSettings.lineHeight === 'number'
          ? rawSettings.lineHeight
          : isDyslexia
          ? 1.72
          : DEFAULT_ACCESSIBILITY_SETTINGS.lineHeight,
    },
    adaptivePreferences: {
      ...DEFAULT_ADAPTIVE_PREFERENCES,
      ...(raw.adaptivePreferences ?? {}),
    },
    lastAccessed:
      raw.lastAccessed &&
      typeof raw.lastAccessed === 'object' &&
      typeof raw.lastAccessed.worldId === 'string' &&
      typeof raw.lastAccessed.levelId === 'string'
        ? {
            worldId: raw.lastAccessed.worldId,
            levelId: raw.lastAccessed.levelId,
            stageType: raw.lastAccessed.stageType,
            accessedAt:
              typeof raw.lastAccessed.accessedAt === 'string'
                ? raw.lastAccessed.accessedAt
                : now,
          }
        : null,
    onboardingCompleted:
      typeof raw.onboardingCompleted === 'boolean' ? raw.onboardingCompleted : true,
    createdAt: raw.createdAt ?? now,
    updatedAt: raw.updatedAt ?? now,
  };
}

function ensureProfileIndexedStore(
  db: IDBDatabase,
  name: string,
  keyPath: string
): IDBObjectStore | null {
  if (!db.objectStoreNames.contains(name)) {
    const store = db.createObjectStore(name, { keyPath });
    store.createIndex('byProfile', 'profileId', { unique: false });
    return store;
  }
  return null;
}

function migrateV1ToV2(db: IDBDatabase, tx: IDBTransaction): void {
  if (!db.objectStoreNames.contains(STORE_NAMES.PROFILES)) return;
  const profilesStore = tx.objectStore(STORE_NAMES.PROFILES);
  const profilesReq = profilesStore.getAll();

  profilesReq.onsuccess = () => {
    const existingProfiles = (profilesReq.result as StudentProfile[]) ?? [];
    if (existingProfiles.length === 0) return;

    const normalizedProfiles = existingProfiles.map((profile) =>
      normalizeProfileRecord({ ...profile, onboardingCompleted: true })
    );
    for (const profile of normalizedProfiles) {
      profilesStore.put(profile);
    }

    const primaryProfileId = normalizedProfiles[0].id;
    const appMetaStore = tx.objectStore(STORE_NAMES.APP_META);
    appMetaStore.put({ key: 'activeProfileId', value: primaryProfileId });

    if (db.objectStoreNames.contains(STORE_NAMES.LEGACY_NODE_PROGRESS)) {
      const legacyProgressReq = tx.objectStore(STORE_NAMES.LEGACY_NODE_PROGRESS).getAll();
      legacyProgressReq.onsuccess = () => {
        const rows = (legacyProgressReq.result as WorldNodeProgress[]) ?? [];
        const target = tx.objectStore(STORE_NAMES.PROFILE_PROGRESS);
        for (const row of rows) {
          target.put({
            ...row,
            profileId: primaryProfileId,
            compositeId: `${primaryProfileId}::${row.nodeId}`,
            starsEarned: row.starsEarned ?? 0,
          });
        }
      };
    }

    if (db.objectStoreNames.contains(STORE_NAMES.LEGACY_ACHIEVEMENTS)) {
      const legacyAchReq = tx.objectStore(STORE_NAMES.LEGACY_ACHIEVEMENTS).getAll();
      legacyAchReq.onsuccess = () => {
        const rows = (legacyAchReq.result as AchievementProgress[]) ?? [];
        const target = tx.objectStore(STORE_NAMES.PROFILE_ACHIEVEMENTS);
        for (const row of rows) {
          target.put({
            ...row,
            profileId: primaryProfileId,
            compositeId: `${primaryProfileId}::${row.achievementId}`,
          });
        }
      };
    }

    if (db.objectStoreNames.contains(STORE_NAMES.LEGACY_REVISION_QUEUE)) {
      const legacyRevReq = tx.objectStore(STORE_NAMES.LEGACY_REVISION_QUEUE).getAll();
      legacyRevReq.onsuccess = () => {
        const rows = (legacyRevReq.result as RevisionQueueItem[]) ?? [];
        const target = tx.objectStore(STORE_NAMES.PROFILE_REVISION_QUEUE);
        for (const row of rows) {
          target.put({
            ...row,
            profileId: primaryProfileId,
          });
        }
      };
    }
  };
}

export function openDatabase(): Promise<IDBDatabase> {
  if (!isIndexedDbAvailable()) {
    return Promise.reject(new Error('IndexedDB is unavailable in this environment.'));
  }

  if (dbPromise) {
    return dbPromise;
  }

  dbPromise = new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = request.result;
      const tx = request.transaction;
      const oldVersion = event.oldVersion;

      if (oldVersion < 1) {
        if (!db.objectStoreNames.contains(STORE_NAMES.PROFILES)) {
          db.createObjectStore(STORE_NAMES.PROFILES, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_NAMES.LEGACY_NODE_PROGRESS)) {
          db.createObjectStore(STORE_NAMES.LEGACY_NODE_PROGRESS, { keyPath: 'nodeId' });
        }
        if (!db.objectStoreNames.contains(STORE_NAMES.LEGACY_ACHIEVEMENTS)) {
          db.createObjectStore(STORE_NAMES.LEGACY_ACHIEVEMENTS, { keyPath: 'achievementId' });
        }
        if (!db.objectStoreNames.contains(STORE_NAMES.LEGACY_REVISION_QUEUE)) {
          db.createObjectStore(STORE_NAMES.LEGACY_REVISION_QUEUE, { keyPath: 'id' });
        }
      }

      if (oldVersion < 2) {
        if (!db.objectStoreNames.contains(STORE_NAMES.APP_META)) {
          db.createObjectStore(STORE_NAMES.APP_META, { keyPath: 'key' });
        }
        ensureProfileIndexedStore(db, STORE_NAMES.PROFILE_PROGRESS, 'compositeId');
        ensureProfileIndexedStore(db, STORE_NAMES.PROFILE_ACHIEVEMENTS, 'compositeId');
        ensureProfileIndexedStore(db, STORE_NAMES.PROFILE_REVISION_QUEUE, 'id');
        ensureProfileIndexedStore(db, STORE_NAMES.SKILL_MASTERY, 'compositeId');
        ensureProfileIndexedStore(db, STORE_NAMES.QUESTS, 'compositeId');
        ensureProfileIndexedStore(db, STORE_NAMES.LEARNING_HISTORY, 'id');

        if (oldVersion === 1 && tx) {
          migrateV1ToV2(db, tx);
        }
      }

      if (oldVersion < 3) {
        ensureProfileIndexedStore(db, STORE_NAMES.COMPLETION_EVENTS, 'compositeId');
      }

      if (oldVersion < 4) {
        ensureProfileIndexedStore(db, STORE_NAMES.ACTIVITY_SESSIONS, 'compositeId');
        ensureProfileIndexedStore(db, STORE_NAMES.CONCEPT_MASTERY, 'compositeId');
      }

      if (oldVersion < 5) {
        ensureProfileIndexedStore(db, STORE_NAMES.PERFORMANCE_EVENTS, 'compositeId');
      }
    };

    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      resolve(db);
    };

    request.onerror = () => {
      dbPromise = null;
      reject(request.error ?? new Error('Failed to open IndexedDB.'));
    };
  });

  return dbPromise;
}

export async function idbGetAll<T>(storeName: StoreName): Promise<T[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const request = store.getAll();
    request.onsuccess = () => resolve((request.result as T[]) ?? []);
    request.onerror = () => reject(request.error ?? new Error(`Failed reading ${storeName}`));
  });
}

export async function idbGetByProfile<T>(storeName: StoreName, profileId: string): Promise<T[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const index = store.index('byProfile');
    const request = index.getAll(profileId);
    request.onsuccess = () => resolve((request.result as T[]) ?? []);
    request.onerror = () =>
      reject(request.error ?? new Error(`Failed reading profile records in ${storeName}`));
  });
}

export async function idbGet<T>(storeName: StoreName, key: string): Promise<T | undefined> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const request = store.get(key);
    request.onsuccess = () => resolve(request.result as T | undefined);
    request.onerror = () => reject(request.error ?? new Error(`Failed getting key from ${storeName}`));
  });
}

export async function idbPut<T>(storeName: StoreName, value: T): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    store.put(value);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error(`Failed writing ${storeName}`));
  });
}

export async function idbPutMany<T>(storeName: StoreName, values: T[]): Promise<void> {
  if (values.length === 0) return;
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    for (const value of values) {
      store.put(value);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error(`Failed bulk writing ${storeName}`));
  });
}

export async function idbDeleteKey(storeName: StoreName, key: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error(`Failed deleting key from ${storeName}`));
  });
}

export async function idbDeleteByProfile(storeName: StoreName, profileId: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    const index = store.index('byProfile');
    const cursorRequest = index.openCursor(profileId);
    cursorRequest.onsuccess = () => {
      const cursor = cursorRequest.result;
      if (cursor) {
        cursor.delete();
        cursor.continue();
      }
    };
    tx.oncomplete = () => resolve();
    tx.onerror = () =>
      reject(tx.error ?? new Error(`Failed deleting profile records in ${storeName}`));
  });
}

export async function idbClearAllStores(): Promise<void> {
  const db = await openDatabase();
  const existingStores = Array.from(db.objectStoreNames);
  return new Promise((resolve, reject) => {
    const tx = db.transaction(existingStores, 'readwrite');
    for (const storeName of existingStores) {
      tx.objectStore(storeName).clear();
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed clearing IndexedDB stores'));
  });
}
