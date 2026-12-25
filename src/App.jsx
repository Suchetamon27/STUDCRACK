import React, { useState, useEffect, useCallback } from 'react';
import {
  collection, doc, setDoc, addDoc, deleteDoc, onSnapshot, updateDoc, increment,
} from 'firebase/firestore';
import {
  signInAnonymously, signInWithCustomToken, onAuthStateChanged,
} from 'firebase/auth';
import {
  ref as storageRef, uploadBytes, getDownloadURL,
} from 'firebase/storage';
import { auth, db, storage, initialFallback, appId } from './services/firebase';
import {
  saveLocalFile, deleteLocalFile, broadcastSync, subscribeSync,
} from './services/storage';
import { WHEEL_PRIZES, extractYouTubeId } from './data/seedData';
import { Toast } from './components/ui/Primitives';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { BottomNav } from './components/layout/BottomNav';
import { SplashScreen } from './components/views/SplashScreen';
import { FeedView } from './components/views/FeedView';
import { DiscoverView } from './components/views/DiscoverView';
import { StudyHubView } from './components/views/StudyHubView';
import { RankingView } from './components/views/RankingView';
import { ProfileView } from './components/views/ProfileView';
import { ModalSystem } from './components/modals/ModalSystem';
import { OnboardingModal } from './components/modals/OnboardingModal';

const EMPTY_MODALS = {
  upload: false,
  createQuiz: false,
  cloudSetup: false,
  ad: false,
  withdraw: false,
  viewNote: null,
  search: false,
  notifications: false,
  settings: false,
  editProfile: false,
  notebook: false,
  planner: false,
  library: false,
  wallet: false,
  spin: false,
  referral: false,
  supportGroup: false,
  manageExams: false,
  manageColleges: false,
  purchaseContent: false,
  upiPayment: false,
};

const STORAGE_KEYS = {
  profiles: 'studcrack_public_profiles',
  notes: 'studcrack_public_notes',
  quizzes: 'studcrack_public_quizzes',
};

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught error:', error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
          <div className="max-w-lg w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-elevated space-y-4">
            <h1 className="font-display font-extrabold text-2xl text-rose-600">Something went wrong</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Studcrack ran into an unexpected error. Resetting local cache usually resolves it.
            </p>
            <pre className="bg-slate-900 text-emerald-300 p-4 rounded-2xl text-[11px] text-left overflow-x-auto whitespace-pre-wrap break-all max-h-48">
              {this.state.error?.stack || String(this.state.error)}
            </pre>
            <button
              type="button"
              onClick={() => {
                localStorage.clear();
                window.location.reload();
              }}
              className="px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold"
            >
              Reset Cache & Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <StudcrackApp />
    </ErrorBoundary>
  );
}

function createCleanUser(uid) {
  return {
    uid,
    onboardingComplete: false,
    username: `user_${uid.slice(-5)}`,
    displayName: '',
    balance: 0,
    referrals: 0,
    streak: 1,
    lastActive: Date.now(),
    exams: [],
    colleges: [],
    followers: 0,
    following: 0,
    profileColor: 'from-indigo-600 via-blue-600 to-cyan-500',
    avatarSeed: uid,
    isPremium: false,
    joinedAt: Date.now(),
    notebook: [],
    planner: [],
    library: [],
    likedNotes: [],
    transactions: [],
    notifications: [],
    completedQuizzes: [],
    followingUids: [],
    purchasedContent: [],
  };
}

function readLocalList(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function StudcrackApp() {
  // Theme preference
  const [isDark, setIsDark] = useState(() => {
    try {
      const saved = localStorage.getItem('studcrack_theme');
      if (saved) return saved === 'dark';
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches || false;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem('studcrack_theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  // Core data & lifecycle
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [notes, setNotes] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [allProfiles, setAllProfiles] = useState([]);
  const [isFallback, setIsFallback] = useState(initialFallback);
  const [dataReady, setDataReady] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [splashProgress, setSplashProgress] = useState(0);

  // UI state
  const [activeTab, setActiveTab] = useState('feed');
  const [feedCategory, setFeedCategory] = useState('All');
  const [rankingTab, setRankingTab] = useState('emeralds');
  const [contentFilter, setContentFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [notification, setNotification] = useState(null);
  const [pushEnabled, setPushEnabled] = useState(true);
  const [uploadTypePreset, setUploadTypePreset] = useState('NOTE');
  const [isUploading, setIsUploading] = useState(false);

  // Gamification
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinRotation, setSpinRotation] = useState(0);
  const [adTimer, setAdTimer] = useState(0);

  // Quiz state
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [quizQuestionIndex, setQuizQuestionIndex] = useState(0);
  const [quizSelectedOption, setQuizSelectedOption] = useState(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  // Payments & modals
  const [purchaseItem, setPurchaseItem] = useState(null);
  const [upiPaymentDetail, setUpiPaymentDetail] = useState(null);
  const [isVerifyingUpi, setIsVerifyingUpi] = useState(false);
  const [modals, setModals] = useState(EMPTY_MODALS);

  const closeAllModals = useCallback(() => {
    setModals({ ...EMPTY_MODALS });
    setActiveQuiz(null);
    setPurchaseItem(null);
  }, []);

  const notify = useCallback((message, type = 'success') => {
    setNotification({ message, type, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!notification) return;
    const t = setTimeout(() => setNotification(null), 3200);
    return () => clearTimeout(t);
  }, [notification]);

  // Ctrl+K / Cmd+K quick search
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setModals((p) => ({ ...p, search: !p.search }));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Auth init
  useEffect(() => {
    if (isFallback) {
      let localUid = localStorage.getItem('studcrack_local_uid');
      if (!localUid) {
        localUid = `user_${Math.random().toString(36).substring(2, 10)}`;
        localStorage.setItem('studcrack_local_uid', localUid);
      }
      setUser({ uid: localUid, isAnonymous: true });
      return;
    }

    const initAuth = async () => {
      try {
        const token = typeof window !== 'undefined' ? window.__initial_auth_token : undefined;
        if (token && auth) {
          await signInWithCustomToken(auth, token);
        } else if (auth) {
          await signInAnonymously(auth);
        } else {
          throw new Error('Auth unavailable');
        }
      } catch (err) {
        console.warn('Firebase Auth unavailable, switching to local sync mode:', err);
        setIsFallback(true);
      }
    };
    initAuth();
    if (auth) return onAuthStateChanged(auth, setUser);
  }, [isFallback]);

  // Load local collections helper
  const refreshLocalState = useCallback((uid) => {
    setAllProfiles(readLocalList(STORAGE_KEYS.profiles));
    setNotes(readLocalList(STORAGE_KEYS.notes).sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0)));
    setQuizzes(readLocalList(STORAGE_KEYS.quizzes).sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0)));
    if (uid) {
      const u = JSON.parse(localStorage.getItem(`studcrack_user_${uid}`) || 'null');
      if (u) setUserData(u);
    }
  }, []);

  // Realtime Data Sync (Firestore when configured, local + BroadcastChannel otherwise)
  useEffect(() => {
    if (!user) return;

    if (isFallback) {
      const localKey = `studcrack_user_${user.uid}`;
      let localUser = JSON.parse(localStorage.getItem(localKey) || 'null');
      if (!localUser) {
        localUser = createCleanUser(user.uid);
        localStorage.setItem(localKey, JSON.stringify(localUser));
      }
      setUserData(localUser);
      refreshLocalState();
      setDataReady(true);

      const unsubBroadcast = subscribeSync(() => refreshLocalState(user.uid));
      const onStorage = (e) => {
        if (Object.values(STORAGE_KEYS).includes(e.key) || e.key === localKey) {
          refreshLocalState(user.uid);
        }
      };
      window.addEventListener('storage', onStorage);
      return () => {
        unsubBroadcast();
        window.removeEventListener('storage', onStorage);
      };
    }

    try {
      const userRef = doc(db, 'artifacts', appId, 'users', user.uid);
      const unsubUser = onSnapshot(
        userRef,
        (snap) => {
          if (snap.exists()) {
            setUserData(snap.data());
          } else {
            setDoc(userRef, createCleanUser(user.uid));
          }
        },
        () => setIsFallback(true)
      );

      const unsubProfiles = onSnapshot(
        collection(db, 'artifacts', appId, 'public', 'data', 'profiles'),
        (snap) => setAllProfiles(snap.docs.map((d) => d.data())),
        () => setIsFallback(true)
      );

      const unsubNotes = onSnapshot(
        collection(db, 'artifacts', appId, 'public', 'data', 'notes'),
        (snap) => {
          setNotes(
            snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
          );
          setDataReady(true);
        },
        () => setIsFallback(true)
      );

      const unsubQuizzes = onSnapshot(
        collection(db, 'artifacts', appId, 'public', 'data', 'quizzes'),
        (snap) => {
          setQuizzes(
            snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
          );
        },
        () => {}
      );

      return () => {
        unsubUser();
        unsubProfiles();
        unsubNotes();
        unsubQuizzes();
      };
    } catch {
      setIsFallback(true);
    }
  }, [user, isFallback, refreshLocalState]);

  // Splash animation
  useEffect(() => {
    const timer = setInterval(() => {
      setSplashProgress((prev) => (prev >= 100 ? 100 : Math.min(100, prev + 12)));
    }, 35);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (splashProgress >= 100 && dataReady) {
      const hide = setTimeout(() => setShowSplash(false), 220);
      return () => clearTimeout(hide);
    }
  }, [splashProgress, dataReady]);

  // Keep viewer modal synced with live likes/views updates
  useEffect(() => {
    if (!modals.viewNote?.id) return;
    const live = notes.find((n) => n.id === modals.viewNote.id);
    if (live && (live.likes !== modals.viewNote.likes || live.views !== modals.viewNote.views)) {
      setModals((p) => (p.viewNote ? { ...p, viewNote: live } : p));
    }
  }, [notes, modals.viewNote?.id]);

  // Sync public profile entry helper
  const syncPublicProfile = useCallback(
    async (profileObj) => {
      if (!profileObj?.uid || !profileObj?.onboardingComplete) return;
      const publicEntry = {
        uid: profileObj.uid,
        username: profileObj.username,
        displayName: profileObj.displayName,
        balance: profileObj.balance || 0,
        referrals: profileObj.referrals || 0,
        avatarSeed: profileObj.avatarSeed,
        streak: profileObj.streak || 1,
        colleges: profileObj.colleges || [],
      };

      if (isFallback) {
        const list = readLocalList(STORAGE_KEYS.profiles);
        const idx = list.findIndex((p) => p.uid === profileObj.uid);
        if (idx > -1) list[idx] = publicEntry;
        else list.push(publicEntry);
        localStorage.setItem(STORAGE_KEYS.profiles, JSON.stringify(list));
        setAllProfiles(list);
        broadcastSync('profiles');
      } else if (db) {
        try {
          await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'profiles', profileObj.uid), publicEntry, {
            merge: true,
          });
        } catch (err) {
          console.error('Public profile sync error:', err);
        }
      }
    },
    [isFallback]
  );

  // Update user profile (private + public leaderboard entry)
  const updateProfile = useCallback(
    async (fields) => {
      if (!user) return;
      if (isFallback) {
        setUserData((prev) => {
          if (!prev) return prev;
          const updated = { ...prev };
          Object.keys(fields).forEach((key) => {
            const val = fields[key];
            if (val && typeof val === 'object' && val.operand !== undefined) {
              updated[key] = (updated[key] || 0) + val.operand;
            } else {
              updated[key] = val;
            }
          });
          localStorage.setItem(`studcrack_user_${user.uid}`, JSON.stringify(updated));
          syncPublicProfile(updated);
          return updated;
        });
      } else if (db) {
        try {
          await updateDoc(doc(db, 'artifacts', appId, 'users', user.uid), fields);
          if (userData) {
            const merged = { ...userData };
            Object.keys(fields).forEach((k) => {
              const v = fields[k];
              merged[k] = v && typeof v === 'object' && v.operand !== undefined ? (merged[k] || 0) + v.operand : v;
            });
            syncPublicProfile(merged);
          }
        } catch (err) {
          console.error('Firestore update error:', err);
        }
      }
    },
    [user, isFallback, userData, syncPublicProfile]
  );

  const addNotification = useCallback(
    (title, content) => {
      const item = {
        id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        title,
        content,
        read: false,
        timestamp: Date.now(),
      };
      if (isFallback && user) {
        setUserData((prev) => {
          if (!prev) return prev;
          const updated = { ...prev, notifications: [item, ...(prev.notifications || [])] };
          localStorage.setItem(`studcrack_user_${user.uid}`, JSON.stringify(updated));
          return updated;
        });
      } else if (userData) {
        updateProfile({ notifications: [item, ...(userData.notifications || [])] });
      }
    },
    [isFallback, user, userData, updateProfile]
  );

  // First-time real profile onboarding
  const handleCompleteOnboarding = async (details) => {
    await updateProfile({
      ...details,
      onboardingComplete: true,
      joinedAt: Date.now(),
      lastActive: Date.now(),
    });
    notify(`Welcome, ${details.displayName}! Your profile is now live.`);
    addNotification('Profile Created', `Welcome @${details.username}! Upload real notes, lectures, or PYQs to climb the leaderboard.`);
  };

  // Daily streak check
  useEffect(() => {
    if (!user || !userData?.onboardingComplete || !userData?.lastActive) return;
    const now = Date.now();
    const diffDays = Math.floor((now - userData.lastActive) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      const newStreak = (userData.streak || 0) + 1;
      const reward = 10 * newStreak;
      updateProfile({ streak: newStreak, lastActive: now, balance: increment(reward) });
      addNotification('Streak Extended!', `${newStreak} days active! +${reward} EMD earned.`);
    } else if (diffDays > 1) {
      updateProfile({ streak: 1, lastActive: now });
    }
  }, [user, dataReady, userData?.onboardingComplete]);

  // Clipboard
  const handleCopy = useCallback(
    async (text) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
        else {
          const el = document.createElement('textarea');
          el.value = text;
          document.body.appendChild(el);
          el.select();
          document.execCommand('copy');
          document.body.removeChild(el);
        }
        notify('Copied to clipboard');
      } catch {
        notify('Could not copy automatically', 'error');
      }
    },
    [notify]
  );

  const handleCopyNoteLink = (note) => handleCopy(`${window.location.origin}/?item=${note.id}`);

  // Spin Wheel
  const handleSpin = () => {
    if (isSpinning || !user) return;
    setIsSpinning(true);
    const sliceAngle = 360 / WHEEL_PRIZES.length;
    const prizeIndex = Math.floor(Math.random() * WHEEL_PRIZES.length);
    const desiredFinalAngle = (360 - (prizeIndex * sliceAngle + sliceAngle / 2)) % 360;
    const currentMod = ((spinRotation % 360) + 360) % 360;
    const delta = (desiredFinalAngle - currentMod + 360) % 360;

    setSpinRotation((prev) => prev + 6 * 360 + delta);
    setTimeout(() => {
      const prize = WHEEL_PRIZES[prizeIndex];
      updateProfile({ balance: increment(prize.emd) });
      setIsSpinning(false);
      notify(prize.emd > 0 ? `Won +${prize.emd} EMD!` : 'Better luck next spin!', prize.emd > 0 ? 'success' : 'info');
      addNotification('Lucky Wheel Spin', `Landed on ${prize.label} (${prize.badge}).`);
    }, 4100);
  };

  // Ad break reward
  const handleWatchAd = () => {
    if (adTimer > 0) {
      notify(`Wait ${adTimer}s before next break`, 'info');
      return;
    }
    setModals((p) => ({ ...p, ad: true }));
    let left = 10;
    setAdTimer(left);
    const timer = setInterval(() => {
      left -= 1;
      setAdTimer(left);
      if (left <= 0) {
        clearInterval(timer);
        setModals((p) => ({ ...p, ad: false }));
        updateProfile({ balance: increment(25) });
        notify('Earned +25 EMD!');
        addNotification('Ad Reward Credited', 'Completed study-break reward (+25 EMD).');
      }
    }, 1000);
  };

  // Real study material / lecture / PYQ / playlist upload
  const handleUpload = async (e, opts = {}) => {
    const formData = new FormData(e.currentTarget);
    const title = String(formData.get('title') || '').trim();
    const exam = String(formData.get('exam') || 'GATE');
    const subject = String(formData.get('subject') || 'General / Other');
    const summary = String(formData.get('summary') || '').trim();
    const type = opts.type || 'NOTE';
    const file = opts.file || null;
    const externalUrl = String(opts.externalUrl || '').trim();
    const year = formData.get('year') ? Number(formData.get('year')) : null;
    const paperSet = String(formData.get('paperSet') || '').trim();
    const isPremium = Boolean(opts.isPremium);

    if (!title) {
      notify('Please enter a title', 'error');
      return;
    }
    if (!file && !externalUrl && !summary) {
      notify('Attach a real file, add a YouTube/Drive link, or write a summary', 'error');
      return;
    }

    setIsUploading(true);
    try {
      const materialId = `mat_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
      let fileUrl = null;
      let localFileId = null;
      let fileStorage = null;

      if (file) {
        if (!isFallback && storage) {
          try {
            const path = `materials/${user.uid}/${materialId}_${file.name}`;
            const ref = storageRef(storage, path);
            await uploadBytes(ref, file);
            fileUrl = await getDownloadURL(ref);
            fileStorage = 'firebase';
          } catch (uploadErr) {
            console.warn('Firebase Storage upload failed, saving locally in IndexedDB:', uploadErr);
            await saveLocalFile(materialId, file);
            localFileId = materialId;
            fileStorage = 'indexeddb';
          }
        } else {
          await saveLocalFile(materialId, file);
          localFileId = materialId;
          fileStorage = 'indexeddb';
        }
      }

      const ytId = extractYouTubeId(externalUrl);
      const newItem = {
        title,
        type,
        exam,
        subject,
        summary,
        ...(year ? { year } : {}),
        ...(paperSet ? { paperSet } : {}),
        ...(externalUrl ? { externalUrl } : {}),
        ...(ytId ? { thumbnailUrl: `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` } : {}),
        ...(file
          ? {
              fileName: file.name,
              fileType: file.type || 'application/octet-stream',
              fileSize: file.size,
              fileStorage,
              ...(fileUrl ? { fileUrl } : {}),
              ...(localFileId ? { localFileId } : {}),
            }
          : {}),
        authorName: userData.displayName || userData.username,
        authorSeed: userData.avatarSeed,
        authorId: user.uid,
        views: 0,
        likes: 0,
        timestamp: Date.now(),
        ...(isPremium
          ? {
              isPremium: true,
              priceInr: Math.max(10, Number(formData.get('priceInr')) || 29),
              priceEmd: Math.max(100, Number(formData.get('priceEmd')) || 1450),
            }
          : {}),
      };

      if (isFallback) {
        newItem.id = materialId;
        const updated = [newItem, ...readLocalList(STORAGE_KEYS.notes)];
        localStorage.setItem(STORAGE_KEYS.notes, JSON.stringify(updated));
        setNotes(updated);
        broadcastSync('notes');
      } else if (db) {
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'notes'), newItem);
      }

      // Real reward for contributing study material
      await updateProfile({ balance: increment(10) });
      setModals((p) => ({ ...p, upload: false }));
      notify(`Published live! Earned +10 EMD`);
      addNotification('Upload Published', `"${title}" is now live in ${type === 'PYQ' ? 'PYQs' : type === 'LECTURE' ? 'Lectures' : type === 'PLAYLIST' ? 'Playlists' : 'Notes'}.`);
    } catch (err) {
      console.error('Upload failed:', err);
      notify('Upload failed. Please try again.', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  // Delete material (author only)
  const handleDeleteNote = async (item) => {
    if (!item || item.authorId !== user?.uid) return;
    if (item.localFileId) {
      await deleteLocalFile(item.localFileId);
    }
    if (isFallback) {
      const updated = readLocalList(STORAGE_KEYS.notes).filter((n) => n.id !== item.id);
      localStorage.setItem(STORAGE_KEYS.notes, JSON.stringify(updated));
      setNotes(updated);
      broadcastSync('notes');
    } else if (db) {
      try {
        await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'notes', item.id));
      } catch (err) {
        console.error('Delete failed:', err);
      }
    }
    notify('Upload removed', 'info');
  };

  // Real quiz creation & deletion
  const handleCreateQuiz = async (quizPayload) => {
    const quizDoc = {
      ...quizPayload,
      authorId: user.uid,
      authorName: userData.displayName || userData.username,
      timestamp: Date.now(),
    };
    if (isFallback) {
      quizDoc.id = `quiz_${Date.now()}`;
      const updated = [quizDoc, ...readLocalList(STORAGE_KEYS.quizzes)];
      localStorage.setItem(STORAGE_KEYS.quizzes, JSON.stringify(updated));
      setQuizzes(updated);
      broadcastSync('quizzes');
    } else if (db) {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'quizzes'), quizDoc);
    }
    await updateProfile({ balance: increment(10) });
    notify('Quiz published live! (+10 EMD)');
  };

  const handleDeleteQuiz = async (quiz) => {
    if (!quiz || quiz.authorId !== user?.uid) return;
    if (isFallback) {
      const updated = readLocalList(STORAGE_KEYS.quizzes).filter((q) => q.id !== quiz.id);
      localStorage.setItem(STORAGE_KEYS.quizzes, JSON.stringify(updated));
      setQuizzes(updated);
      broadcastSync('quizzes');
    } else if (db) {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'quizzes', quiz.id));
    }
    notify('Quiz deleted', 'info');
  };

  // Real view counter increment when opening a material
  const handleSelectNote = async (note) => {
    const isOwned = note.authorId === user?.uid || userData?.purchasedContent?.includes(note.id);
    if (note.isPremium && !isOwned) {
      setPurchaseItem(note);
      setModals((p) => ({ ...p, purchaseContent: true }));
      return;
    }

    setModals((p) => ({ ...p, viewNote: note }));

    if (isFallback) {
      const list = readLocalList(STORAGE_KEYS.notes).map((n) =>
        n.id === note.id ? { ...n, views: (n.views || 0) + 1 } : n
      );
      localStorage.setItem(STORAGE_KEYS.notes, JSON.stringify(list));
      setNotes(list);
      broadcastSync('notes');
    } else if (db) {
      updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'notes', note.id), {
        views: increment(1),
      }).catch(() => {});
    }
  };

  // Real like toggle persisted on both user & material
  const toggleLikeNote = async (noteId) => {
    const current = userData?.likedNotes || [];
    const wasLiked = current.includes(noteId);
    const updatedUserLikes = wasLiked ? current.filter((id) => id !== noteId) : [...current, noteId];
    updateProfile({ likedNotes: updatedUserLikes });

    if (isFallback) {
      const list = readLocalList(STORAGE_KEYS.notes).map((n) =>
        n.id === noteId ? { ...n, likes: Math.max(0, (n.likes || 0) + (wasLiked ? -1 : 1)) } : n
      );
      localStorage.setItem(STORAGE_KEYS.notes, JSON.stringify(list));
      setNotes(list);
      broadcastSync('notes');
    } else if (db) {
      updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'notes', noteId), {
        likes: increment(wasLiked ? -1 : 1),
      }).catch(() => {});
    }
  };

  const toggleSaveOffline = (noteId) => {
    const current = userData?.library || [];
    const exists = current.includes(noteId);
    updateProfile({ library: exists ? current.filter((id) => id !== noteId) : [...current, noteId] });
    notify(exists ? 'Removed from saved library' : 'Bookmarked to library', exists ? 'info' : 'success');
  };

  const toggleFollowUser = (authorId, authorName) => {
    if (!userData || authorId === user?.uid) return;
    const current = userData.followingUids || [];
    const isFollowing = current.includes(authorId);
    if (isFollowing) {
      updateProfile({
        following: Math.max(0, (userData.following || 0) - 1),
        followingUids: current.filter((id) => id !== authorId),
      });
      notify(`Unfollowed ${authorName}`, 'info');
    } else {
      updateProfile({
        following: (userData.following || 0) + 1,
        followingUids: [...current, authorId],
      });
      notify(`Following ${authorName}`);
      addNotification('New Connection', `You are now following ${authorName}.`);
    }
  };

  const handleOpenUploadWithType = (type = 'NOTE') => {
    setUploadTypePreset(type);
    setModals((m) => ({ ...m, upload: true }));
  };

  const handleNavigate = (tab) => {
    setActiveTab(tab);
    if (tab === 'profile') setContentFilter('All');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetDemo = () => {
    localStorage.clear();
    window.location.reload();
  };

  const unreadCount = userData?.notifications?.filter((n) => !n.read).length || 0;

  if (showSplash || !userData) return <SplashScreen progress={splashProgress} />;

  return (
    <div className="min-h-screen bg-[#F6F8FC] dark:bg-[#090F1D] text-slate-900 dark:text-slate-100 flex transition-colors duration-300 overflow-x-clip">
      <Toast notification={notification} />

      <OnboardingModal
        open={!userData.onboardingComplete}
        initialSeed={userData.avatarSeed}
        onComplete={handleCompleteOnboarding}
      />

      <Sidebar
        activeTab={activeTab}
        onNavigate={handleNavigate}
        userData={userData}
        onOpenUpload={() => handleOpenUploadWithType('NOTE')}
        onOpenWallet={() => setModals((m) => ({ ...m, wallet: true }))}
        onOpenSpin={() => setModals((m) => ({ ...m, spin: true }))}
      />

      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <Header
          activeTab={activeTab}
          userData={userData}
          unreadCount={unreadCount}
          isDark={isDark}
          onToggleTheme={() => setIsDark((d) => !d)}
          onOpenSearch={() => setModals((m) => ({ ...m, search: true }))}
          onOpenNotifications={() => setModals((m) => ({ ...m, notifications: true }))}
          onOpenSettings={() => setModals((m) => ({ ...m, settings: true }))}
          onOpenWallet={() => setModals((m) => ({ ...m, wallet: true }))}
          onNavigate={handleNavigate}
          isFallback={isFallback}
        />

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-28 lg:pb-12">
          {activeTab === 'feed' && (
            <FeedView
              notes={notes}
              quizzes={quizzes}
              category={feedCategory}
              setCategory={setFeedCategory}
              onViewNote={handleSelectNote}
              onStartQuiz={(q) => setActiveQuiz(q)}
              onDeleteNote={handleDeleteNote}
              onDeleteQuiz={handleDeleteQuiz}
              onToggleSave={toggleSaveOffline}
              onToggleLike={toggleLikeNote}
              onOpenModal={(key) => setModals((m) => ({ ...m, [key]: true }))}
              onOpenUploadWithType={handleOpenUploadWithType}
              userData={userData}
              onNavigate={handleNavigate}
              isFallback={isFallback}
            />
          )}

          {activeTab === 'discover' && (
            <DiscoverView
              notes={notes}
              profiles={allProfiles}
              userData={userData}
              onSearchTag={(tag) => {
                setSearchQuery(tag);
                setModals((m) => ({ ...m, search: true }));
              }}
              onViewNote={handleSelectNote}
              onDeleteNote={handleDeleteNote}
              onToggleSave={toggleSaveOffline}
              onToggleLike={toggleLikeNote}
              onNavigate={handleNavigate}
              onOpenUpload={() => handleOpenUploadWithType('NOTE')}
            />
          )}

          {activeTab === 'hub' && (
            <StudyHubView
              userData={userData}
              quizzes={quizzes}
              onOpenModal={(key) => setModals((m) => ({ ...m, [key]: true }))}
              onWatchAd={handleWatchAd}
              adTimer={adTimer}
              onStartQuiz={(q) => setActiveQuiz(q)}
              onDeleteQuiz={handleDeleteQuiz}
            />
          )}

          {activeTab === 'ranking' && (
            <RankingView
              users={allProfiles}
              notes={notes}
              tab={rankingTab}
              setTab={setRankingTab}
              currentUid={user?.uid}
              onOpenReferral={() => setModals((m) => ({ ...m, referral: true }))}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              userData={userData}
              notes={notes}
              filter={contentFilter}
              setFilter={setContentFilter}
              onModal={(key) => setModals((m) => ({ ...m, [key]: true }))}
              onWatchAd={handleWatchAd}
              adTimer={adTimer}
              onCopy={handleCopy}
              onSelectNote={handleSelectNote}
              onDeleteNote={handleDeleteNote}
              onToggleSave={toggleSaveOffline}
              onToggleLike={toggleLikeNote}
            />
          )}
        </main>

        <footer className="hidden lg:block border-t border-slate-200/70 dark:border-slate-800/70 py-5 px-8">
          <div className="max-w-7xl mx-auto flex items-center justify-between text-xs text-slate-400">
            <span>© 2026 Studcrack Tech · 100% real user-uploaded content</span>
            <div className="flex items-center gap-4">
              <button type="button" onClick={() => setModals((m) => ({ ...m, cloudSetup: true }))} className="hover:text-indigo-500 transition-colors">
                Cloud Sync
              </button>
              <button type="button" onClick={() => setModals((m) => ({ ...m, supportGroup: true }))} className="hover:text-indigo-500 transition-colors">
                Community
              </button>
              <button type="button" onClick={() => setModals((m) => ({ ...m, settings: true }))} className="hover:text-indigo-500 transition-colors">
                Settings
              </button>
            </div>
          </div>
        </footer>
      </div>

      <BottomNav
        activeTab={activeTab}
        onNavigate={handleNavigate}
        onOpenUpload={() => handleOpenUploadWithType('NOTE')}
      />

      <ModalSystem
        modals={modals}
        setModals={setModals}
        closeAllModals={closeAllModals}
        userData={userData}
        notes={notes}
        quizzes={quizzes}
        allProfiles={allProfiles}
        setAllProfiles={setAllProfiles}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onCopy={handleCopy}
        onSpin={handleSpin}
        isSpinning={isSpinning}
        spinRotation={spinRotation}
        adTimer={adTimer}
        handleUpload={handleUpload}
        isUploading={isUploading}
        uploadTypePreset={uploadTypePreset}
        handleCreateQuiz={handleCreateQuiz}
        pushEnabled={pushEnabled}
        setPushEnabled={setPushEnabled}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        user={user}
        appId={appId}
        notify={notify}
        updateProfile={updateProfile}
        addNotification={addNotification}
        toggleFollowUser={toggleFollowUser}
        handleCopyNoteLink={handleCopyNoteLink}
        handleSelectNote={handleSelectNote}
        handleDeleteNote={handleDeleteNote}
        toggleSaveOffline={toggleSaveOffline}
        toggleLikeNote={toggleLikeNote}
        isFirebaseFallback={isFallback}
        activeQuiz={activeQuiz}
        setActiveQuiz={setActiveQuiz}
        quizScore={quizScore}
        setQuizScore={setQuizScore}
        quizQuestionIndex={quizQuestionIndex}
        setQuizQuestionIndex={setQuizQuestionIndex}
        quizSelectedOption={quizSelectedOption}
        setQuizSelectedOption={setQuizSelectedOption}
        quizFinished={quizFinished}
        setQuizFinished={setQuizFinished}
        purchaseItem={purchaseItem}
        setPurchaseItem={setPurchaseItem}
        upiPaymentDetail={upiPaymentDetail}
        setUpiPaymentDetail={setUpiPaymentDetail}
        isVerifyingUpi={isVerifyingUpi}
        setIsVerifyingUpi={setIsVerifyingUpi}
        onResetDemo={handleResetDemo}
      />
    </div>
  );
}
