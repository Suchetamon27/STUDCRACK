import React, { useState, useEffect, useCallback } from 'react';
import {
  collection, doc, setDoc, addDoc, onSnapshot, updateDoc, increment,
} from 'firebase/firestore';
import {
  signInAnonymously, signInWithCustomToken, onAuthStateChanged,
} from 'firebase/auth';
import { auth, db, initialFallback, appId } from './services/firebase';
import {
  DEFAULT_PROFILES, DEFAULT_NOTES, WHEEL_PRIZES, UPLOAD_COVER_PRESETS,
} from './data/seedData';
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

const EMPTY_MODALS = {
  upload: false,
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
              Studcrack ran into an unexpected display error. Clearing local cache usually fixes it right away.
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

function createInitialUser(uid) {
  return {
    uid,
    username: `student_${uid.slice(-5)}`,
    displayName: 'Scholar Profile',
    balance: 250,
    referrals: 0,
    streak: 3,
    lastActive: Date.now(),
    exams: ['WBJEE', 'GATE'],
    colleges: ['NSEC'],
    followers: 12,
    following: 4,
    profileColor: 'from-indigo-600 via-blue-600 to-cyan-500',
    avatarSeed: uid,
    isPremium: false,
    joinedAt: Date.now(),
    notebook: [
      {
        id: 'formula_seed_1',
        title: "Euler's Identity",
        category: 'Mathematics',
        content: 'e^(i·π) + 1 = 0',
        timestamp: Date.now() - 86400000,
      },
      {
        id: 'formula_seed_2',
        title: 'Master Theorem (Case 2)',
        category: 'Computer Science',
        content: 'If f(n) = Θ(n^(log_b a) · log^k n), then T(n) = Θ(n^(log_b a) · log^(k+1) n)',
        timestamp: Date.now() - 43200000,
      },
    ],
    planner: [
      {
        id: 'task_seed_1',
        title: 'Revise Graph Theory & BFS/DFS shortest paths',
        category: 'Revision',
        targetDate: new Date().toISOString().slice(0, 10),
        status: 'In Progress',
        timestamp: Date.now() - 7200000,
      },
      {
        id: 'task_seed_2',
        title: 'Solve 15 WBJEE Electromagnetism PYQs',
        category: 'Mock Test',
        targetDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
        status: 'Completed',
        timestamp: Date.now() - 3600000,
      },
    ],
    library: ['note_1'],
    likedNotes: [],
    transactions: [],
    notifications: [
      {
        id: 'welcome',
        title: 'Welcome to Studcrack',
        content: 'Explore notes, take quizzes for perfect scores, organize formulas, and earn Emeralds daily.',
        read: false,
        timestamp: Date.now(),
      },
    ],
    completedQuizzes: [],
    followingUids: [],
    purchasedContent: [],
  };
}

function StudcrackApp() {
  // Theme state (persisted)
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
      // ignore storage errors
    }
  }, [isDark]);

  // Core data & lifecycle
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [notes, setNotes] = useState([]);
  const [allProfiles, setAllProfiles] = useState([]);
  const [isFallback, setIsFallback] = useState(initialFallback);
  const [dataReady, setDataReady] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [splashProgress, setSplashProgress] = useState(0);

  // Navigation & UI
  const [activeTab, setActiveTab] = useState('feed');
  const [feedCategory, setFeedCategory] = useState('Notes');
  const [rankingTab, setRankingTab] = useState('emeralds');
  const [contentFilter, setContentFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [notification, setNotification] = useState(null);
  const [pushEnabled, setPushEnabled] = useState(true);

  // Gamification
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinRotation, setSpinRotation] = useState(0);
  const [adTimer, setAdTimer] = useState(0);

  // Quizzes
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [quizQuestionIndex, setQuizQuestionIndex] = useState(0);
  const [quizSelectedOption, setQuizSelectedOption] = useState(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  // Payments & Preview
  const [purchaseItem, setPurchaseItem] = useState(null);
  const [upiPaymentDetail, setUpiPaymentDetail] = useState(null);
  const [isVerifyingUpi, setIsVerifyingUpi] = useState(false);
  const [activeCourse, setActiveCourse] = useState(null);
  const [activePlaylist, setActivePlaylist] = useState(null);
  const [modals, setModals] = useState(EMPTY_MODALS);

  const closeAllModals = useCallback(() => {
    setModals({ ...EMPTY_MODALS });
    setActiveQuiz(null);
    setActiveCourse(null);
    setActivePlaylist(null);
    setPurchaseItem(null);
  }, []);

  const notify = useCallback((message, type = 'success') => {
    setNotification({ message, type, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!notification) return;
    const t = setTimeout(() => setNotification(null), 3000);
    return () => clearTimeout(t);
  }, [notification]);

  // Ctrl+K / Cmd+K quick search shortcut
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
        localUid = `local_${Math.random().toString(36).substring(2, 9)}`;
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
        console.warn('Auth failure, using LocalStorage mode:', err);
        setIsFallback(true);
      }
    };
    initAuth();
    if (auth) return onAuthStateChanged(auth, setUser);
  }, [isFallback]);

  // Data sync (clean dependencies to avoid re-subscription loops)
  useEffect(() => {
    if (!user) return;

    if (isFallback) {
      const localKey = `studcrack_user_${user.uid}`;
      let localUser = JSON.parse(localStorage.getItem(localKey) || 'null');
      if (!localUser) {
        localUser = createInitialUser(user.uid);
        localStorage.setItem(localKey, JSON.stringify(localUser));
      }
      setUserData(localUser);

      let localProfiles = JSON.parse(localStorage.getItem('studcrack_public_profiles') || 'null');
      if (!localProfiles || localProfiles.length === 0) {
        localProfiles = [...DEFAULT_PROFILES];
      }
      if (!localProfiles.some((p) => p.uid === user.uid)) {
        localProfiles.push({
          uid: user.uid,
          username: localUser.username,
          balance: localUser.balance,
          referrals: localUser.referrals,
          avatarSeed: localUser.avatarSeed,
          displayName: localUser.displayName,
          streak: localUser.streak,
        });
      }
      localStorage.setItem('studcrack_public_profiles', JSON.stringify(localProfiles));
      setAllProfiles(localProfiles);

      let localNotes = JSON.parse(localStorage.getItem('studcrack_public_notes') || 'null');
      if (!localNotes || localNotes.length === 0) {
        localNotes = [...DEFAULT_NOTES];
        localStorage.setItem('studcrack_public_notes', JSON.stringify(localNotes));
      }
      setNotes(localNotes);
      setDataReady(true);
      return;
    }

    try {
      const userRef = doc(db, 'artifacts', appId, 'users', user.uid);
      const unsubUser = onSnapshot(
        userRef,
        (snap) => {
          if (snap.exists()) {
            setUserData(snap.data());
          } else {
            setDoc(userRef, createInitialUser(user.uid));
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
            snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => b.timestamp - a.timestamp)
          );
          setDataReady(true);
        },
        () => setIsFallback(true)
      );

      return () => {
        unsubUser();
        unsubProfiles();
        unsubNotes();
      };
    } catch {
      setIsFallback(true);
    }
  }, [user, isFallback]);

  // Smooth, snappy splash screen
  useEffect(() => {
    const timer = setInterval(() => {
      setSplashProgress((prev) => (prev >= 100 ? 100 : Math.min(100, prev + 10)));
    }, 38);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (splashProgress >= 100 && dataReady) {
      const hide = setTimeout(() => setShowSplash(false), 260);
      return () => clearTimeout(hide);
    }
  }, [splashProgress, dataReady]);

  // Profile updater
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

          const pub = JSON.parse(localStorage.getItem('studcrack_public_profiles') || '[]');
          const idx = pub.findIndex((p) => p.uid === user.uid);
          const entry = {
            uid: user.uid,
            username: updated.username,
            balance: updated.balance,
            referrals: updated.referrals,
            avatarSeed: updated.avatarSeed,
            displayName: updated.displayName,
            streak: updated.streak,
          };
          if (idx > -1) pub[idx] = entry;
          else pub.push(entry);
          localStorage.setItem('studcrack_public_profiles', JSON.stringify(pub));
          setAllProfiles(pub);
          return updated;
        });
      } else if (db) {
        try {
          await updateDoc(doc(db, 'artifacts', appId, 'users', user.uid), fields);
        } catch (err) {
          console.error('Firestore update error:', err);
        }
      }
    },
    [user, isFallback]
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

  // Daily streak check
  useEffect(() => {
    if (!user || !userData?.lastActive) return;
    const now = Date.now();
    const diffDays = Math.floor((now - userData.lastActive) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      const newStreak = (userData.streak || 0) + 1;
      const reward = 10 * newStreak;
      updateProfile({ streak: newStreak, lastActive: now, balance: increment(reward) });
      addNotification('Streak Extended!', `${newStreak} days in a row! +${reward} EMD bonus added.`);
    } else if (diffDays > 1) {
      updateProfile({ streak: 1, lastActive: now });
      addNotification('Streak Reset', "Welcome back! Your streak restarted at Day 1.");
    }
  }, [user, dataReady]);

  // Modern clipboard helper
  const handleCopy = useCallback(
    async (text) => {
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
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

  const handleCopyNoteLink = (note) => handleCopy(`${window.location.origin}/?note=${note.id}`);

  // Spin Wheel (exact pointer-at-top angle alignment)
  const handleSpin = () => {
    if (isSpinning || !user) return;
    setIsSpinning(true);
    const sliceAngle = 360 / WHEEL_PRIZES.length;
    const prizeIndex = Math.floor(Math.random() * WHEEL_PRIZES.length);
    const targetSliceCenter = prizeIndex * sliceAngle + sliceAngle / 2;
    const desiredFinalAngle = (360 - targetSliceCenter) % 360;
    const currentMod = ((spinRotation % 360) + 360) % 360;
    const delta = (desiredFinalAngle - currentMod + 360) % 360;
    const extraSpins = 6 * 360;

    setSpinRotation((prev) => prev + extraSpins + delta);
    setTimeout(() => {
      const prize = WHEEL_PRIZES[prizeIndex];
      updateProfile({ balance: increment(prize.emd) });
      setIsSpinning(false);
      notify(prize.emd > 0 ? `Won +${prize.emd} EMD!` : 'Better luck next spin!', prize.emd > 0 ? 'success' : 'info');
      addNotification('Lucky Wheel Spin', `You landed on ${prize.label} (${prize.badge}).`);
    }, 4100);
  };

  // Ad break reward
  const handleWatchAd = () => {
    if (adTimer > 0) {
      notify(`Please wait ${adTimer}s before next break`, 'info');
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
        addNotification('Ad Reward Credited', 'Completed study-break reward and earned +25 EMD.');
      }
    }, 1000);
  };

  // Upload
  const handleUpload = async (e, opts = {}) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const title = String(formData.get('title') || '').trim();
    const exam = String(formData.get('exam') || 'GATE');
    const summary = String(formData.get('summary') || '').trim();
    const isPremium = Boolean(opts.isPremium);
    const newNote = {
      title,
      exam,
      summary: summary || 'Community-contributed study note shared on Studcrack.',
      authorName: userData.displayName,
      authorId: user.uid,
      views: 1,
      likes: 0,
      pages: Math.floor(8 + Math.random() * 18),
      readTime: '10 min read',
      timestamp: Date.now(),
      image: opts.cover || UPLOAD_COVER_PRESETS[0],
      type: 'NOTE',
      ...(isPremium
        ? {
            isPremium: true,
            priceInr: Math.max(10, Number(formData.get('priceInr')) || 29),
            priceEmd: Math.max(100, Number(formData.get('priceEmd')) || 1450),
          }
        : {}),
    };

    if (isFallback) {
      newNote.id = `local_note_${Date.now()}`;
      const updated = [newNote, ...notes];
      localStorage.setItem('studcrack_public_notes', JSON.stringify(updated));
      setNotes(updated);
      setModals((p) => ({ ...p, upload: false }));
      notify('Material published!');
      addNotification('Material Live', `"${title}" is now visible to the community.`);
    } else if (db) {
      try {
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'notes'), newNote);
        setModals((p) => ({ ...p, upload: false }));
        notify('Material published!');
      } catch {
        notify('Could not publish note', 'error');
      }
    }
  };

  // Interactive note helpers
  const toggleSaveOffline = (noteId) => {
    const current = userData?.library || [];
    const exists = current.includes(noteId);
    const updated = exists ? current.filter((id) => id !== noteId) : [...current, noteId];
    updateProfile({ library: updated });
    notify(exists ? 'Removed from offline library' : 'Saved to offline library', exists ? 'info' : 'success');
  };

  const toggleLikeNote = (noteId) => {
    const current = userData?.likedNotes || [];
    const exists = current.includes(noteId);
    const updated = exists ? current.filter((id) => id !== noteId) : [...current, noteId];
    updateProfile({ likedNotes: updated });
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

  const handleSelectNote = (note) => {
    const isOwned = note.authorId === user?.uid || userData?.purchasedContent?.includes(note.id);
    if (note.isPremium && !isOwned) {
      setPurchaseItem(note);
      setModals((p) => ({ ...p, purchaseContent: true }));
    } else {
      setModals((p) => ({ ...p, viewNote: note }));
    }
  };

  const handleSelectCourse = (course) => {
    const isOwned = userData?.purchasedContent?.includes(course.id);
    if (course.isPremium && !isOwned) {
      setPurchaseItem({ ...course, type: 'COURSE' });
      setModals((p) => ({ ...p, purchaseContent: true }));
    } else {
      setActiveCourse(course);
    }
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

      <Sidebar
        activeTab={activeTab}
        onNavigate={handleNavigate}
        userData={userData}
        onOpenUpload={() => setModals((m) => ({ ...m, upload: true }))}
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
              category={feedCategory}
              setCategory={setFeedCategory}
              onViewNote={handleSelectNote}
              onSelectCourse={handleSelectCourse}
              onSelectPlaylist={setActivePlaylist}
              onStartQuiz={(q) => setActiveQuiz(q)}
              onToggleSave={toggleSaveOffline}
              onToggleLike={toggleLikeNote}
              onOpenModal={(key) => setModals((m) => ({ ...m, [key]: true }))}
              userData={userData}
              onNavigate={handleNavigate}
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
              onSelectCourse={handleSelectCourse}
              onToggleSave={toggleSaveOffline}
              onToggleLike={toggleLikeNote}
              onNavigate={handleNavigate}
            />
          )}

          {activeTab === 'hub' && (
            <StudyHubView
              userData={userData}
              onOpenModal={(key) => setModals((m) => ({ ...m, [key]: true }))}
              onWatchAd={handleWatchAd}
              adTimer={adTimer}
              onStartQuiz={(q) => setActiveQuiz(q)}
            />
          )}

          {activeTab === 'ranking' && (
            <RankingView
              users={allProfiles}
              tab={rankingTab}
              setTab={setRankingTab}
              currentUid={user?.uid}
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
              onSelectCourse={handleSelectCourse}
              onToggleSave={toggleSaveOffline}
              onToggleLike={toggleLikeNote}
            />
          )}
        </main>

        {/* Clean Subtle Footer (Desktop) */}
        <footer className="hidden lg:block border-t border-slate-200/70 dark:border-slate-800/70 py-5 px-8">
          <div className="max-w-7xl mx-auto flex items-center justify-between text-xs text-slate-400">
            <span>© 2026 Studcrack Tech · Built for focused exam prep</span>
            <div className="flex items-center gap-4">
              <button type="button" onClick={() => setModals((m) => ({ ...m, supportGroup: true }))} className="hover:text-indigo-500 transition-colors">
                Community
              </button>
              <button type="button" onClick={() => setModals((m) => ({ ...m, settings: true }))} className="hover:text-indigo-500 transition-colors">
                Preferences
              </button>
              <span className="font-mono text-[11px]">v3.1</span>
            </div>
          </div>
        </footer>
      </div>

      <BottomNav
        activeTab={activeTab}
        onNavigate={handleNavigate}
        onOpenUpload={() => setModals((m) => ({ ...m, upload: true }))}
      />

      <ModalSystem
        modals={modals}
        setModals={setModals}
        closeAllModals={closeAllModals}
        userData={userData}
        notes={notes}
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
        activeCourse={activeCourse}
        setActiveCourse={setActiveCourse}
        activePlaylist={activePlaylist}
        setActivePlaylist={setActivePlaylist}
        onResetDemo={handleResetDemo}
      />
    </div>
  );
}
