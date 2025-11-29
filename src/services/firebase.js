/**
 * Firebase Configuration
 * 
 * This file initializes Firebase with your project credentials.
 * To use this:
 * 
 * 1. Go to Firebase Console: https://console.firebase.google.com/
 * 2. Create a new project or use existing one
 * 3. Go to Project Settings (gear icon) > Your apps > Web
 * 4. Copy your firebaseConfig object
 * 5. Replace the firebaseConfig values below with your own
 */

import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  setPersistence, 
  browserLocalPersistence 
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Firebase Configuration from Environment Variables
// These are loaded from your .env file
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID,
};

console.log('🔑 Firebase Config:', {
  projectId: firebaseConfig.projectId,
  authDomain: firebaseConfig.authDomain,
  apiKeyPrefix: firebaseConfig.apiKey?.substring(0, 10) + '...',
});

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication WITHOUT persistence first
export const auth = getAuth(app);

// Try to set persistence, but don't fail if it doesn't work
try {
  setPersistence(auth, browserLocalPersistence).catch((error) => {
    console.warn('Persistence not available (might be expected):', error.message);
  });
} catch (e) {
  console.warn('Could not set persistence:', e.message);
}

// Initialize Firestore Database
export const db = getFirestore(app);

export default app;
