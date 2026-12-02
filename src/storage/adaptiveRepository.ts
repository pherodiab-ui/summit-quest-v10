import type {
  ConceptPerformanceRecord,
  PerformanceEvidenceEvent,
  RevisionQueueItem,
} from '../types';
import { idbGetByProfile, openDatabase, STORE_NAMES } from './db';

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'));
  });
}

export async function loadPerformanceEventsByProfile(
  profileId: string
): Promise<PerformanceEvidenceEvent[]> {
  return idbGetByProfile<PerformanceEvidenceEvent>(STORE_NAMES.PERFORMANCE_EVENTS, profileId);
}

/**
 * Atomically writes concept mastery, deduplicated granular performance event,
 * and updated spaced-revision schedule within one readwrite IndexedDB transaction.
 */
export async function commitAdaptiveEvidenceAtomic(params: {
  profileId: string;
  conceptRecord: ConceptPerformanceRecord;
  evidenceEvent?: PerformanceEvidenceEvent | null;
  revisionItem?: RevisionQueueItem | null;
}): Promise<{ ok: boolean; duplicateIgnored?: boolean }> {
  const db = await openDatabase();
  const stores = [
    STORE_NAMES.CONCEPT_MASTERY,
    STORE_NAMES.PERFORMANCE_EVENTS,
    STORE_NAMES.PROFILE_REVISION_QUEUE,
  ];

  return new Promise((resolve, reject) => {
    const tx = db.transaction(stores, 'readwrite');
    let duplicateIgnored = false;

    tx.oncomplete = () => resolve({ ok: true, duplicateIgnored });
    tx.onerror = () => reject(tx.error ?? new Error('Adaptive evidence transaction failed.'));
    tx.onabort = () => reject(tx.error ?? new Error('Adaptive evidence transaction aborted.'));

    (async () => {
      if (params.evidenceEvent) {
        const eventStore = tx.objectStore(STORE_NAMES.PERFORMANCE_EVENTS);
        const existingEvent = await requestToPromise<PerformanceEvidenceEvent | undefined>(
          eventStore.get(params.evidenceEvent.compositeId)
        );
        if (existingEvent) {
          duplicateIgnored = true;
          return;
        }
        eventStore.put(params.evidenceEvent);
      }

      tx.objectStore(STORE_NAMES.CONCEPT_MASTERY).put(params.conceptRecord);

      if (params.revisionItem) {
        tx.objectStore(STORE_NAMES.PROFILE_REVISION_QUEUE).put(params.revisionItem);
      }
    })().catch((err) => {
      try {
        tx.abort();
      } catch {
        // Ignore abort error
      }
      reject(err);
    });
  });
}
