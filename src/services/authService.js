// Local multi-account authentication helper (uses Web Crypto SHA-256 + per-user salt)
// Used when Firebase Cloud Auth is not yet configured.

const ACCOUNTS_KEY = 'studcrack_local_accounts';
const SESSION_KEY = 'studcrack_active_session';

function readAccounts() {
  try {
    const raw = JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function saveAccounts(list) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list));
}

async function hashPassword(password, salt) {
  const text = `${salt}:${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const enc = new TextEncoder().encode(text);
    const buf = await crypto.subtle.digest('SHA-256', enc);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Minimal fallback for insecure contexts without SubtleCrypto
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24);
  }
  return (h >>> 0).toString(16);
}

export async function registerLocalAccount({ email, password, username }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanUser = String(username || '').trim().toLowerCase().replace(/[^a-z0-9_]/g, '');

  if (!cleanEmail || !cleanEmail.includes('@')) {
    throw new Error('Please enter a valid email address.');
  }
  if (!password || password.length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }
  if (cleanUser.length < 3) {
    throw new Error('Username must be at least 3 characters (letters, numbers, underscores).');
  }

  const accounts = readAccounts();
  if (accounts.some((a) => a.email === cleanEmail)) {
    throw new Error('An account with this email already exists. Please log in instead.');
  }
  if (accounts.some((a) => a.username === cleanUser)) {
    throw new Error('That username is already taken. Try another one.');
  }

  const uid = `user_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 7)}`;
  const salt = Math.random().toString(36).substring(2, 14);
  const passwordHash = await hashPassword(password, salt);

  const account = {
    uid,
    email: cleanEmail,
    username: cleanUser,
    salt,
    passwordHash,
    createdAt: Date.now(),
  };

  saveAccounts([...accounts, account]);
  setActiveLocalSession({ uid, email: cleanEmail });
  return { uid, email: cleanEmail };
}

export async function loginLocalAccount({ email, password }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail || !password) {
    throw new Error('Please enter both your email and password.');
  }
  const accounts = readAccounts();
  const account = accounts.find((a) => a.email === cleanEmail || a.username === cleanEmail);
  if (!account) {
    throw new Error('No account found with that email or username. Create one first.');
  }
  const checkHash = await hashPassword(password, account.salt);
  if (checkHash !== account.passwordHash) {
    throw new Error('Incorrect password. Please try again.');
  }
  setActiveLocalSession({ uid: account.uid, email: account.email });
  return { uid: account.uid, email: account.email };
}

export function getActiveLocalSession() {
  try {
    const raw = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
    if (raw?.uid) return raw;
    return null;
  } catch {
    return null;
  }
}

export function setActiveLocalSession(session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearActiveLocalSession() {
  localStorage.removeItem(SESSION_KEY);
}
