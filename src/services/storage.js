// Lightweight IndexedDB store for real uploaded study material files (PDFs, images, slides, docs)
const DB_NAME = 'studcrack_files_db';
const DB_VERSION = 1;
const STORE_NAME = 'files';

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveLocalFile(fileId, file) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put({
      id: fileId,
      name: file.name,
      type: file.type || 'application/octet-stream',
      size: file.size,
      blob: file,
      savedAt: Date.now(),
    });
    tx.oncomplete = () => resolve({ id: fileId, name: file.name, type: file.type, size: file.size });
    tx.onerror = () => reject(tx.error);
  });
}

export async function getLocalFile(fileId) {
  if (!fileId) return null;
  try {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(fileId);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function deleteLocalFile(fileId) {
  if (!fileId) return;
  try {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.delete(fileId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore cleanup error
  }
}

export async function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

// Cross-tab realtime sync channel for local mode
let channel = null;
try {
  if (typeof BroadcastChannel !== 'undefined') {
    channel = new BroadcastChannel('studcrack_live_sync');
  }
} catch {
  channel = null;
}

export function broadcastSync(eventType) {
  try {
    channel?.postMessage({ type: eventType, timestamp: Date.now() });
  } catch {
    // ignore
  }
}

export function subscribeSync(handler) {
  if (!channel) return () => {};
  const listener = (ev) => handler(ev.data);
  channel.addEventListener('message', listener);
  return () => channel.removeEventListener('message', listener);
}
