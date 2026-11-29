import { create } from 'zustand';
import { SyncService } from '../services/syncService';

export interface SyncState {
  isOnline: boolean;
  isSyncing: boolean;
  pendingSyncCount: number;
  lastSyncTimestamp: number | null;
  setOnlineStatus: (isOnline: boolean) => void;
  triggerSync: () => Promise<void>;
}

export const useSyncStore = create<SyncState>((set) => {
  // Listen for online / offline events
  if (typeof window !== 'undefined') {
    window.addEventListener('online', async () => {
      set({ isOnline: true });
      await SyncService.flushQueue();
      set({ lastSyncTimestamp: Date.now() });
    });

    window.addEventListener('offline', () => {
      set({ isOnline: false });
    });
  }

  return {
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    isSyncing: false,
    pendingSyncCount: 0,
    lastSyncTimestamp: null,

    setOnlineStatus: (isOnline) => set({ isOnline }),

    triggerSync: async () => {
      set({ isSyncing: true });
      try {
        await SyncService.flushQueue();
        set({ lastSyncTimestamp: Date.now(), isSyncing: false });
      } catch (e) {
        set({ isSyncing: false });
      }
    },
  };
});

