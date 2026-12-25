import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

const ENV_CONFIG = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const FIREBASE_CONFIG_STORAGE_KEY = 'studcrack_firebase_config';

function resolveFirebaseConfig() {
  // 1. Runtime global injection
  try {
    if (typeof window !== 'undefined' && window.__firebase_config) {
      const cfg =
        typeof window.__firebase_config === 'string'
          ? JSON.parse(window.__firebase_config)
          : window.__firebase_config;
      if (cfg?.apiKey && cfg?.projectId) return { config: cfg, source: 'window' };
    }
  } catch {
    // ignore malformed global config
  }

  // 2. Vite environment variables (.env / GitHub Actions secrets)
  if (ENV_CONFIG.apiKey && ENV_CONFIG.projectId) {
    return { config: ENV_CONFIG, source: 'env' };
  }

  // 3. User-saved config via Settings -> Cloud Sync
  try {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem(FIREBASE_CONFIG_STORAGE_KEY);
      if (saved) {
        const cfg = JSON.parse(saved);
        if (cfg?.apiKey && cfg?.projectId) return { config: cfg, source: 'settings' };
      }
    }
  } catch {
    // ignore malformed saved config
  }

  return { config: null, source: 'none' };
}

let app = null;
let auth = null;
let db = null;
let storage = null;
let initialFallback = true;
let configSource = 'none';
let appId = import.meta.env.VITE_APP_ID || 'studcrack-live-v1';

const resolved = resolveFirebaseConfig();

if (resolved.config) {
  try {
    app = getApps().length > 0 ? getApp() : initializeApp(resolved.config);
    auth = getAuth(app);
    db = getFirestore(app);
    try {
      if (resolved.config.storageBucket) {
        storage = getStorage(app);
      }
    } catch {
      storage = null;
    }
    if (typeof window !== 'undefined' && window.__app_id) {
      appId = window.__app_id;
    }
    initialFallback = false;
    configSource = resolved.source;
  } catch (err) {
    console.warn('Firebase initialization failed; falling back to local mode.', err);
    initialFallback = true;
    configSource = 'none';
  }
}

export function saveFirebaseConfigFromText(rawJson) {
  const cleaned = String(rawJson || '').trim();
  const parsed = JSON.parse(cleaned);
  if (!parsed?.apiKey || !parsed?.projectId) {
    throw new Error('Config must include at least "apiKey" and "projectId".');
  }
  window.localStorage.setItem(FIREBASE_CONFIG_STORAGE_KEY, JSON.stringify(parsed));
  return parsed;
}

export function clearSavedFirebaseConfig() {
  window.localStorage.removeItem(FIREBASE_CONFIG_STORAGE_KEY);
}

export { app, auth, db, storage, initialFallback, configSource, appId };
