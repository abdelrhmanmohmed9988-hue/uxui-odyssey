import { collection, getDocs, limit as firestoreLimit, orderBy, query } from 'firebase/firestore';
import { db, isConfigured } from './firebase';
import { IndexedDbStorage } from './indexedDbStorage';
import { SyncService } from './syncService';

export interface LeaderboardEntry {
  studentId: string;
  name: string;
  points: number;
  rank: number;
  titleEn: string;
  titleAr: string;
  updatedAt?: number;
  isMe?: boolean;
}

export function getTitleForPoints(points: number, lang: 'ar' | 'en'): string {
  if (points >= 1000) {
    return lang === 'ar' ? 'خبير التصميم' : 'Design Virtuoso';
  }
  if (points >= 500) {
    return lang === 'ar' ? 'كبير المعماريين' : 'Senior Architect';
  }
  if (points >= 250) {
    return lang === 'ar' ? 'مصمم متقدم' : 'Rising Designer';
  }
  if (points >= 120) {
    return lang === 'ar' ? 'مصمم مبتدئ' : 'Junior Designer';
  }
  return lang === 'ar' ? 'مستكشف جديد' : 'Explorer Recruit';
}

export async function syncStudentLeaderboardEntry(
  studentId: string,
  name: string,
  points: number
): Promise<void> {
  if (!studentId || !name) return;

  const entry = {
    studentId,
    name,
    points,
    rank: getTitleForPoints(points, 'en'),
    updatedAt: Date.now(),
  };

  try {
    await IndexedDbStorage.saveLeaderboardEntry(entry);
    await SyncService.recordMutation('leaderboard', studentId, entry, 'SET');
  } catch (err) {
    console.warn('Leaderboard sync failed:', err);
  }
}

export async function fetchLiveLeaderboard(
  currentStudent?: { studentId: string; name: string; points: number },
  maxEntries: number = 25
): Promise<{ entries: LeaderboardEntry[]; source: 'cloud' | 'local' }> {
  // Ensure the active registered student is always persisted in IndexedDB
  if (currentStudent?.studentId && currentStudent?.name) {
    try {
      await IndexedDbStorage.saveLeaderboardEntry({
        studentId: currentStudent.studentId,
        name: currentStudent.name,
        points: currentStudent.points,
        rank: getTitleForPoints(currentStudent.points, 'en'),
        updatedAt: Date.now(),
      });
    } catch (err) {
      console.warn('Could not persist active student leaderboard entry:', err);
    }
  }

  const mergedById = new Map<string, { studentId: string; name: string; points: number; updatedAt?: number }>();
  let source: 'cloud' | 'local' = 'local';

  // 1. Load local IndexedDB leaderboard records
  try {
    const localRows = await IndexedDbStorage.getTopLeaderboard(maxEntries);
    for (const row of localRows) {
      if (row?.studentId) {
        mergedById.set(row.studentId, {
          studentId: row.studentId,
          name: row.name || 'Explorer',
          points: Number(row.points) || 0,
          updatedAt: row.updatedAt,
        });
      }
    }
  } catch (err) {
    console.warn('Failed to read local IndexedDB leaderboard:', err);
  }

  // 2. If online and Firestore is configured, merge live cloud leaderboard records
  if (typeof navigator !== 'undefined' && navigator.onLine && isConfigured && db) {
    try {
      const q = query(
        collection(db, 'leaderboard'),
        orderBy('points', 'desc'),
        firestoreLimit(maxEntries)
      );
      const snapshot = await getDocs(q);
      source = 'cloud';

      for (const docSnap of snapshot.docs) {
        const data = docSnap.data();
        const sid = data.studentId || docSnap.id;
        const pts = Number(data.points) || 0;
        const existing = mergedById.get(sid);

        if (!existing || pts >= existing.points) {
          const merged = {
            studentId: sid,
            name: data.name || existing?.name || 'Explorer',
            points: pts,
            updatedAt: data.updatedAt || existing?.updatedAt,
          };
          mergedById.set(sid, merged);
          // Cache cloud entry locally in IndexedDB
          await IndexedDbStorage.saveLeaderboardEntry({
            studentId: merged.studentId,
            name: merged.name,
            points: merged.points,
            rank: getTitleForPoints(merged.points, 'en'),
            updatedAt: merged.updatedAt,
          });
        }
      }
    } catch (err) {
      console.warn('Cloud leaderboard query failed, using local IndexedDB:', err);
    }
  }

  // 3. Ensure active student is present even if IndexedDB was unavailable
  if (currentStudent?.studentId && !mergedById.has(currentStudent.studentId)) {
    mergedById.set(currentStudent.studentId, {
      studentId: currentStudent.studentId,
      name: currentStudent.name || 'Explorer',
      points: currentStudent.points,
      updatedAt: Date.now(),
    });
  }

  const sorted = Array.from(mergedById.values())
    .sort((a, b) => b.points - a.points)
    .slice(0, maxEntries)
    .map((item, idx) => ({
      studentId: item.studentId,
      name: item.name,
      points: item.points,
      rank: idx + 1,
      titleEn: getTitleForPoints(item.points, 'en'),
      titleAr: getTitleForPoints(item.points, 'ar'),
      updatedAt: item.updatedAt,
      isMe: currentStudent?.studentId ? item.studentId === currentStudent.studentId : false,
    }));

  return { entries: sorted, source };
}
