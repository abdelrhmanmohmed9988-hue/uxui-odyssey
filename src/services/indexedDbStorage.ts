import { openDB, IDBPDatabase } from 'idb';

const DB_NAME = 'UXUI_Odyssey_Offline_DB';
const DB_VERSION = 1;

export interface OfflineSyncItem {
  id: string;
  timestamp: number;
  collection: string;
  docId: string;
  data: any;
  action: 'SET' | 'UPDATE';
}

let dbPromise: Promise<IDBPDatabase> | null = null;

function getDb(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('studentProfile')) {
          db.createObjectStore('studentProfile', { keyPath: 'studentId' });
        }
        if (!db.objectStoreNames.contains('progress')) {
          db.createObjectStore('progress', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('wallet')) {
          db.createObjectStore('wallet', { keyPath: 'studentId' });
        }
        if (!db.objectStoreNames.contains('syncQueue')) {
          db.createObjectStore('syncQueue', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('leaderboard')) {
          db.createObjectStore('leaderboard', { keyPath: 'studentId' });
        }
      },
    });
  }
  return dbPromise;
}

export class IndexedDbStorage {
  public static async saveProfile(profile: any): Promise<void> {
    const db = await getDb();
    await db.put('studentProfile', profile);
  }

  public static async getProfile(studentId: string): Promise<any> {
    const db = await getDb();
    return db.get('studentProfile', studentId);
  }

  public static async saveProgress(id: string, data: any): Promise<void> {
    const db = await getDb();
    await db.put('progress', { id, ...data });
  }

  public static async getProgress(id: string): Promise<any> {
    const db = await getDb();
    return db.get('progress', id);
  }

  public static async queueSyncAction(action: OfflineSyncItem): Promise<void> {
    const db = await getDb();
    await db.put('syncQueue', action);
  }

  public static async getSyncQueue(): Promise<OfflineSyncItem[]> {
    const db = await getDb();
    return db.getAll('syncQueue');
  }

  public static async removeSyncItem(id: string): Promise<void> {
    const db = await getDb();
    await db.delete('syncQueue', id);
  }

  public static async clearSyncQueue(): Promise<void> {
    const db = await getDb();
    await db.clear('syncQueue');
  }

  public static async saveLeaderboardEntry(entry: {
    studentId: string;
    name: string;
    points: number;
    rank: string;
    updatedAt?: number;
  }): Promise<void> {
    const db = await getDb();
    await db.put('leaderboard', entry);
  }

  public static async getTopLeaderboard(limit: number = 10): Promise<any[]> {
    const db = await getDb();
    const all = await db.getAll('leaderboard');
    return all.sort((a, b) => b.points - a.points).slice(0, limit);
  }
}

