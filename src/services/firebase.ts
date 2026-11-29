import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore, enableMultiTabIndexedDbPersistence } from 'firebase/firestore';
import { getAuth, Auth, signInAnonymously } from 'firebase/auth';

const metaEnv = (import.meta as any).env || {};

const firebaseConfig = {
  apiKey: metaEnv.VITE_FIREBASE_API_KEY || 'demo-api-key',
  authDomain: metaEnv.VITE_FIREBASE_AUTH_DOMAIN || 'demo-project.firebaseapp.com',
  projectId: metaEnv.VITE_FIREBASE_PROJECT_ID || 'demo-uxui-game',
  storageBucket: metaEnv.VITE_FIREBASE_STORAGE_BUCKET || 'demo-uxui-game.appspot.com',
  messagingSenderId: metaEnv.VITE_FIREBASE_MESSAGING_SENDER_ID || '123456789',
  appId: metaEnv.VITE_FIREBASE_APP_ID || '1:123456789:web:abcdef',
};

let app: FirebaseApp | null = null;
let db: Firestore | null = null;
let auth: Auth | null = null;
let isConfigured = false;

try {
  if (metaEnv.VITE_FIREBASE_PROJECT_ID) {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
    db = getFirestore(app);
    auth = getAuth(app);
    isConfigured = true;

    if (typeof window !== 'undefined') {
      enableMultiTabIndexedDbPersistence(db).catch((err) => {
        if (err.code === 'failed-precondition') {
          console.warn('Firestore multi-tab persistence: multiple tabs open.');
        } else if (err.code === 'unimplemented') {
          console.warn('Firestore persistence unimplemented in this browser.');
        }
      });
    }
  } else {
    console.info('Firebase running in Standalone Local/Offline Mode (no .env detected).');
  }
} catch (e) {
  console.warn('Firebase initialization skipped. Using Local Offline Mode:', e);
}

export { app, db, auth, isConfigured };

export async function ensureAnonymousAuth(): Promise<string | null> {
  if (!auth || !isConfigured) return null;
  try {
    const userCredential = await signInAnonymously(auth);
    return userCredential.user.uid;
  } catch (error) {
    console.warn('Anonymous auth failed, falling back to local session:', error);
    return null;
  }
}
