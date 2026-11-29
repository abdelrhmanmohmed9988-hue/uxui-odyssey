import { doc, setDoc, updateDoc } from 'firebase/firestore';
import { db, isConfigured } from './firebase';
import { IndexedDbStorage, OfflineSyncItem } from './indexedDbStorage';

export class SyncService {
  private static isSyncing = false;

  public static async recordMutation(collection: string, docId: string, data: any, action: 'SET' | 'UPDATE' = 'SET') {
    const syncItem: OfflineSyncItem = {
      id: `sync_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      timestamp: Date.now(),
      collection,
      docId,
      data,
      action,
    };

    // 1. Always write locally to IndexedDB first
    await IndexedDbStorage.queueSyncAction(syncItem);

    // 2. If online and cloud is configured, flush immediately
    if (navigator.onLine && isConfigured && db) {
      await this.flushQueue();
    }
  }

  public static async flushQueue(): Promise<{ success: number; failed: number }> {
    if (this.isSyncing || !navigator.onLine || !isConfigured || !db) {
      return { success: 0, failed: 0 };
    }

    this.isSyncing = true;
    let success = 0;
    let failed = 0;

    try {
      const queue = await IndexedDbStorage.getSyncQueue();

      for (const item of queue) {
        try {
          const docRef = doc(db, item.collection, item.docId);
          if (item.action === 'SET') {
            await setDoc(docRef, item.data, { merge: true });
          } else {
            await updateDoc(docRef, item.data);
          }
          await IndexedDbStorage.removeSyncItem(item.id);
          success++;
        } catch (e) {
          console.warn(`Sync failed for item ${item.id}:`, e);
          failed++;
        }
      }
    } finally {
      this.isSyncing = false;
    }

    return { success, failed };
  }
}

