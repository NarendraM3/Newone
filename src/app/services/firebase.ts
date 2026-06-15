import { initializeApp, getApps } from 'firebase/app';
import {
  browserLocalPersistence,
  getAuth,
  GoogleAuthProvider,
  setPersistence,
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyBxQSl5liIwMd452_a38gqDn7CuuGyp2fE',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'nut-delight.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'nut-delight',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'nut-delight.firebasestorage.app',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:644601888732:android:8bae3840ce7a93d68e9919',
};

export const firebaseApp = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
export const firebaseAuth = getAuth(firebaseApp);
export const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({ prompt: 'select_account' });
setPersistence(firebaseAuth, browserLocalPersistence).catch((error) => {
  console.error('[Firebase] Failed to set auth persistence:', error);
});
