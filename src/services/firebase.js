import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

let app = null;
let auth = null;
let db = null;
let initialFallback = false;
let appId = 'studcrack-prod-v3';

try {
  const firebaseConfigStr = typeof window !== 'undefined' ? window.__firebase_config : undefined;
  if (firebaseConfigStr) {
    const config = typeof firebaseConfigStr === 'string' ? JSON.parse(firebaseConfigStr) : firebaseConfigStr;
    app = initializeApp(config);
    auth = getAuth(app);
    db = getFirestore(app);
    const globalAppId = typeof window !== 'undefined' ? window.__app_id : undefined;
    if (globalAppId) appId = globalAppId;
  } else {
    initialFallback = true;
  }
} catch (err) {
  console.warn('Firebase config not found. Running in LocalStorage mode.');
  initialFallback = true;
}

export { app, auth, db, initialFallback, appId };
