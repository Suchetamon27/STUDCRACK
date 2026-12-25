import React, { useMemo, useState } from 'react';
import { doc, getDoc, updateDoc, increment } from 'firebase/firestore';
import {
  Search, Bell, ToggleLeft, ToggleRight, UserCircle, Trash2, Lightbulb,
  FileQuestion, UserPlus, Headphones, ChevronRight, Crown, Gem, Landmark,
  ArrowUpRight, CheckCircle2, Clock, Check, Copy, Users, Share2, DownloadCloud,
  Heart, Eye, BookOpen, ShieldCheck, QrCode, CreditCard, RotateCw, X,
  MessageCircle, ExternalLink, PlayCircle, Sparkles, Send, Trophy,
  CheckCheck, Sun, Moon, RefreshCw, Plus, FileText,
} from 'lucide-react';
import {
  EXAMS_LIST, COLLEGES_LIST, COVER_THEMES, TOP_UP_PACKS, QUIZZES_DATA,
  WHATSAPP_COMMUNITY_LINK, UPLOAD_COVER_PRESETS, formatRelativeTime,
} from '../../data/seedData';
import { db } from '../../services/firebase';
import { Modal, Avatar, ProgressRing, EmptyState } from '../ui/Primitives';
import { SpinWheel } from '../ui/SpinWheel';
import { NoteCard } from '../cards/ContentCards';

export function ModalSystem({
  modals,
  setModals,
  closeAllModals,
  userData,
  notes,
  allProfiles,
  setAllProfiles,
  searchQuery,
  setSearchQuery,
  onCopy,
  onSpin,
  isSpinning,
  spinRotation,
  adTimer,
  handleUpload,
  pushEnabled,
  setPushEnabled,
  isDark,
  onToggleTheme,
  user,
  appId,
  notify,
  updateProfile,
  addNotification,
  toggleFollowUser,
  handleCopyNoteLink,
  handleSelectNote,
  toggleSaveOffline,
  toggleLikeNote,
  isFirebaseFallback,
  // Quiz
  activeQuiz,
  setActiveQuiz,
  quizScore,
  setQuizScore,
  quizQuestionIndex,
  setQuizQuestionIndex,
  quizSelectedOption,
  setQuizSelectedOption,
  quizFinished,
  setQuizFinished,
  // Purchase & UPI
  purchaseItem,
  setPurchaseItem,
  upiPaymentDetail,
  setUpiPaymentDetail,
  isVerifyingUpi,
  setIsVerifyingUpi,
  // Course & Playlist preview
  activeCourse,
  setActiveCourse,
  activePlaylist,
  setActivePlaylist,
  onResetDemo,
}) {
  const [notebookFilter, setNotebookFilter] = useState('All');
  const [plannerFilter, setPlannerFilter] = useState('All');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [uploadIsPremium, setUploadIsPremium] = useState(false);
  const [uploadCover, setUploadCover] = useState(UPLOAD_COVER_PRESETS[0]);

  const close = () => {
    closeAllModals();
  };

  // --- SEARCH RESULTS ---
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return notes.slice(0, 6);
    return notes.filter(
      (n) =>
        n.title?.toLowerCase().includes(q) ||
        n.exam?.toLowerCase().includes(q) ||
        n.authorName?.toLowerCase().includes(q) ||
        n.summary?.toLowerCase().includes(q)
    );
  }, [notes, searchQuery]);

  const savedNotes = useMemo(
    () => notes.filter((n) => userData?.library?.includes(n.id)),
    [notes, userData?.library]
  );

  // --- WITHDRAWAL ---
  const handleWithdrawSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const upi = String(formData.get('upi') || '').trim();
    const amount = parseInt(formData.get('amount'), 10);

    if (!upi || !upi.includes('@')) {
      notify('Enter a valid UPI ID (e.g. name@upi)', 'error');
      return;
    }
    if (!amount || amount < 500) {
      notify('Minimum withdrawal is 500 EMD', 'error');
      return;
    }
    if (userData.balance < amount) {
      notify('Insufficient Emerald balance', 'error');
      return;
    }

    const newTxId = `tx_${Date.now()}`;
    const newTx = {
      id: newTxId,
      amount,
      upi,
      type: 'Withdrawal',
      timestamp: Date.now(),
      status: 'Pending',
    };

    updateProfile({
      balance: increment(-amount),
      transactions: [newTx, ...(userData.transactions || [])],
    });

    notify(`Withdrawal of ${amount} EMD requested`);
    addNotification(
      'Withdrawal Initiated',
      `Redemption of ${amount} EMD (₹${(amount * 0.02).toFixed(2)}) to ${upi} is pending.`
    );
    setWithdrawAmount('');
    setModals((p) => ({ ...p, withdraw: false, wallet: true }));

    setTimeout(() => {
      if (isFirebaseFallback) {
        const localKey = `studcrack_user_${user.uid}`;
        const localUser = JSON.parse(localStorage.getItem(localKey) || 'null');
        if (localUser?.transactions) {
          const updatedTxs = localUser.transactions.map((t) =>
            t.id === newTxId ? { ...t, status: 'Completed' } : t
          );
          updateProfile({ transactions: updatedTxs });
        }
      } else if (db) {
        const userRef = doc(db, 'artifacts', appId, 'users', user.uid);
        getDoc(userRef)
          .then((snap) => {
            if (snap.exists()) {
              const txs = snap.data().transactions || [];
              const updatedTxs = txs.map((t) => (t.id === newTxId ? { ...t, status: 'Completed' } : t));
              updateDoc(userRef, { transactions: updatedTxs });
            }
          })
          .catch((err) => console.error('Transaction completion error:', err));
      }
      addNotification(
        'Withdrawal Completed',
        `Your payout of ${amount} EMD (₹${(amount * 0.02).toFixed(2)}) has been processed to ${upi}.`
      );
    }, 10000);
  };

  // --- REFERRAL ---
  const handleRedeemReferral = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const code = String(formData.get('refCode') || '').trim().toLowerCase().replace(/^@/, '');

    if (!code) return;
    if (userData.redeemedReferralCode) {
      notify('You already redeemed a referral code', 'info');
      return;
    }
    if (code === userData.username.toLowerCase()) {
      notify('You cannot redeem your own referral code', 'error');
      return;
    }

    const targetUser = allProfiles.find((p) => p.username.toLowerCase() === code);
    if (!targetUser) {
      notify('Referral code not found. Try e.g. rohan_cse', 'error');
      return;
    }

    updateProfile({
      balance: increment(25),
      redeemedReferralCode: code,
    });
    notify('Claimed +25 EMD referral bonus!');
    addNotification('Referral Redeemed', `You earned 25 EMD using @${targetUser.username}'s invite code.`);

    if (isFirebaseFallback) {
      const publicProfiles = JSON.parse(localStorage.getItem('studcrack_public_profiles') || '[]');
      const idx = publicProfiles.findIndex((p) => p.uid === targetUser.uid);
      if (idx > -1) {
        publicProfiles[idx].balance = (publicProfiles[idx].balance || 0) + 25;
        publicProfiles[idx].referrals = (publicProfiles[idx].referrals || 0) + 1;
        localStorage.setItem('studcrack_public_profiles', JSON.stringify(publicProfiles));
        setAllProfiles(publicProfiles);
      }
    } else if (db) {
      updateDoc(doc(db, 'artifacts', appId, 'users', targetUser.uid), {
        balance: increment(25),
        referrals: increment(1),
      }).catch((err) => console.error('Referrer credit failed:', err));
    }
    e.currentTarget.reset();
  };

  // --- NOTEBOOK ---
  const handleAddFormula = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newFormula = {
      id: `formula_${Date.now()}`,
      title: String(formData.get('title') || '').trim(),
      category: String(formData.get('category') || 'Mathematics'),
      content: String(formData.get('content') || '').trim(),
      timestamp: Date.now(),
    };
    updateProfile({ notebook: [newFormula, ...(userData.notebook || [])] });
    e.currentTarget.reset();
    notify('Formula saved to notebook');
  };

  const handleDeleteFormula = (id) => {
    updateProfile({ notebook: (userData.notebook || []).filter((f) => f.id !== id) });
    notify('Formula removed', 'info');
  };

  // --- PLANNER ---
  const handleAddTask = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newTask = {
      id: `task_${Date.now()}`,
      title: String(formData.get('title') || '').trim(),
      category: String(formData.get('category') || 'Syllabus'),
      targetDate: String(formData.get('targetDate') || ''),
      status: 'Todo',
      timestamp: Date.now(),
    };
    updateProfile({ planner: [newTask, ...(userData.planner || [])] });
    e.currentTarget.reset();
    notify('Target added to planner');
  };

  const toggleTaskStatus = (id) => {
    const updated = (userData.planner || []).map((t) => {
      if (t.id !== id) return t;
      const nextStatus =
        t.status === 'Todo' ? 'In Progress' : t.status === 'In Progress' ? 'Completed' : 'Todo';
      return { ...t, status: nextStatus };
    });
    updateProfile({ planner: updated });
  };

  const handleDeleteTask = (id) => {
    updateProfile({ planner: (userData.planner || []).filter((t) => t.id !== id) });
    notify('Target deleted', 'info');
  };

  // --- QUIZ ---
  const handleQuizComplete = (quizId, score, total) => {
    const quiz = QUIZZES_DATA.find((q) => q.id === quizId);
    if (!quiz) return;
    const completed = userData.completedQuizzes || [];
    if (completed.includes(quizId)) {
      notify(`Completed! Score: ${score}/${total}`, 'info');
      return;
    }
    if (score === total) {
      updateProfile({
        balance: increment(quiz.reward),
        completedQuizzes: [...completed, quizId],
      });
      notify(`Perfect score! Earned +${quiz.reward} EMD`);
      addNotification('Quiz Mastered', `You scored ${score}/${total} on "${quiz.title}" and earned +${quiz.reward} EMD.`);
    } else {
      notify(`Score: ${score}/${total}. Score 100% to claim EMD`, 'info');
    }
  };

  const handleQuizSubmit = () => {
    if (quizSelectedOption === null || !activeQuiz) return;
    const currentQ = activeQuiz.questions[quizQuestionIndex];
    const nextScore = quizSelectedOption === currentQ.answer ? quizScore + 1 : quizScore;
    setQuizScore(nextScore);

    if (quizQuestionIndex + 1 < activeQuiz.questions.length) {
      setQuizQuestionIndex((i) => i + 1);
      setQuizSelectedOption(null);
    } else {
      setQuizFinished(true);
      handleQuizComplete(activeQuiz.id, nextScore, activeQuiz.questions.length);
    }
  };

  const resetQuizModal = () => {
    setQuizScore(0);
    setQuizQuestionIndex(0);
    setQuizSelectedOption(null);
    setQuizFinished(false);
    setActiveQuiz(null);
  };

  const retakeQuiz = () => {
    setQuizScore(0);
    setQuizQuestionIndex(0);
    setQuizSelectedOption(null);
    setQuizFinished(false);
  };

  // --- PAYMENTS ---
  const triggerTopupPayment = (pack) => {
    setUpiPaymentDetail({ type: 'topup', item: pack, amount: pack.inr, emdReward: pack.emd });
    setModals((p) => ({ ...p, wallet: false, upiPayment: true }));
  };

  const triggerContentPayment = (item) => {
    setUpiPaymentDetail({ type: 'content', item, amount: item.priceInr, emdReward: 0 });
    setModals((p) => ({ ...p, purchaseContent: false, upiPayment: true }));
  };

  const handlePurchaseWithEmd = (item) => {
    if (userData.balance < item.priceEmd) {
      notify('Insufficient EMD balance. Try UPI or top up.', 'error');
      return;
    }
    updateProfile({
      balance: increment(-item.priceEmd),
      purchasedContent: [...(userData.purchasedContent || []), item.id],
    });
    notify('Unlocked successfully with Emeralds!');
    addNotification('Content Unlocked', `Unlocked "${item.title}" using ${item.priceEmd.toLocaleString()} EMD.`);
    setModals((p) => ({ ...p, purchaseContent: false }));
    setPurchaseItem(null);

    if (item.type === 'COURSE') {
      setActiveCourse(item);
    } else {
      setModals((p) => ({ ...p, viewNote: item }));
    }
  };

  const handleUpiVerificationSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const utr = String(formData.get('utr') || '').trim();
    if (!/^\d{12}$/.test(utr)) {
      notify('Enter a valid 12-digit UTR number', 'error');
      return;
    }
    setIsVerifyingUpi(true);

    setTimeout(() => {
      setIsVerifyingUpi(false);
      if (upiPaymentDetail.type === 'content') {
        updateProfile({
          purchasedContent: [...(userData.purchasedContent || []), upiPaymentDetail.item.id],
        });
        notify('Payment verified! Content unlocked.');
        addNotification(
          'Payment Verified',
          `Payment of ₹${upiPaymentDetail.amount} (UTR: ${utr}) unlocked "${upiPaymentDetail.item.title}".`
        );
        const item = upiPaymentDetail.item;
        setUpiPaymentDetail(null);
        setModals((p) => ({ ...p, upiPayment: false }));
        if (item.type === 'COURSE') {
          setActiveCourse(item);
        } else {
          setModals((p) => ({ ...p, viewNote: item }));
        }
      } else {
        const newTx = {
          id: `tx_topup_${Date.now()}`,
          amount: upiPaymentDetail.emdReward,
          type: 'Top-up Credit',
          timestamp: Date.now(),
          status: 'Completed',
          upi: `UTR ${utr}`,
        };
        updateProfile({
          balance: increment(upiPaymentDetail.emdReward),
          transactions: [newTx, ...(userData.transactions || [])],
        });
        notify(`Top-up complete! +${upiPaymentDetail.emdReward.toLocaleString()} EMD`);
        addNotification(
          'Emerald Deposit Credited',
          `+${upiPaymentDetail.emdReward.toLocaleString()} EMD added via UPI.`
        );
        setUpiPaymentDetail(null);
        setModals((p) => ({ ...p, upiPayment: false, wallet: true }));
      }
    }, 1500);
  };

  if (!userData) return null;

  const filteredNotebook = (userData.notebook || []).filter(
    (f) => notebookFilter === 'All' || f.category === notebookFilter
  );

  const plannerItems = userData.planner || [];
  const plannerDone = plannerItems.filter((t) => t.status === 'Completed').length;
  const plannerPct = plannerItems.length > 0 ? Math.round((plannerDone / plannerItems.length) * 100) : 0;
  const filteredPlanner = plannerItems.filter(
    (t) => plannerFilter === 'All' || t.status === plannerFilter
  );

  const handleUploadFormSubmit = (e) => {
    handleUpload(e, { isPremium: uploadIsPremium, cover: uploadCover });
    setUploadIsPremium(false);
  };

  return (
    <>
      {/* SEARCH MODAL */}
      <Modal
        open={modals.search}
        onClose={close}
        title="Search Library"
        subtitle="Find notes by title, exam, or contributor"
        maxWidth="max-w-xl"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-transparent focus-within:border-indigo-400 focus-within:bg-white dark:focus-within:bg-slate-900 transition-all">
            <Search size={18} className="text-slate-400 shrink-0" />
            <input
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search algorithms, WBJEE, Rohan..."
              className="w-full bg-transparent outline-none text-sm font-medium text-slate-900 dark:text-white placeholder:text-slate-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {EXAMS_LIST.slice(0, 6).map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSearchQuery(tag)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                  searchQuery.toLowerCase() === tag.toLowerCase()
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-500/20'
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>

          <div className="space-y-2 pt-1">
            {searchResults.length > 0 ? (
              searchResults.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    close();
                    handleSelectNote(n);
                  }}
                  className="w-full p-3 rounded-2xl border border-slate-100 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:bg-slate-50 dark:hover:bg-slate-800/50 flex items-center gap-3.5 text-left transition-all"
                >
                  <img src={n.image} alt={n.title} className="w-14 h-12 rounded-xl object-cover shrink-0 bg-slate-100 dark:bg-slate-800" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{n.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {n.exam} · by {n.authorName}
                    </p>
                  </div>
                  {n.isPremium && <Crown size={15} className="text-amber-500 shrink-0" />}
                </button>
              ))
            ) : (
              <EmptyState
                icon={Search}
                title="No matching materials"
                description={`We couldn't find anything matching "${searchQuery}".`}
              />
            )}
          </div>
        </div>
      </Modal>

      {/* NOTE VIEWER */}
      <Modal
        open={Boolean(modals.viewNote)}
        onClose={close}
        title={modals.viewNote?.exam || 'Study Note'}
        subtitle={modals.viewNote ? `${modals.viewNote.pages || 12} pages · ${modals.viewNote.readTime || '10 min read'}` : ''}
        maxWidth="max-w-2xl"
        headerRight={
          modals.viewNote && (
            <button
              type="button"
              onClick={() => handleCopyNoteLink(modals.viewNote)}
              aria-label="Share link"
              className="p-2 rounded-xl text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/15 transition-colors"
            >
              <Share2 size={18} />
            </button>
          )
        }
        footer={
          modals.viewNote && (
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1 tabular-nums">
                  <Eye size={15} /> {modals.viewNote.views}
                </span>
                <button
                  type="button"
                  onClick={() => toggleLikeNote(modals.viewNote.id)}
                  className={`flex items-center gap-1 tabular-nums transition-colors ${
                    userData.likedNotes?.includes(modals.viewNote.id) ? 'text-rose-500 font-semibold' : 'hover:text-rose-500'
                  }`}
                >
                  <Heart
                    size={15}
                    fill={userData.likedNotes?.includes(modals.viewNote.id) ? 'currentColor' : 'none'}
                  />
                  {(modals.viewNote.likes || 0) + (userData.likedNotes?.includes(modals.viewNote.id) ? 1 : 0)}
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleSaveOffline(modals.viewNote.id)}
                  className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-colors ${
                    userData.library?.includes(modals.viewNote.id)
                      ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <DownloadCloud size={15} />
                  <span className="hidden sm:inline">
                    {userData.library?.includes(modals.viewNote.id) ? 'Saved Offline' : 'Save Offline'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => notify('Preparing downloadable PDF study sheet…', 'info')}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition-colors"
                >
                  Download PDF
                </button>
              </div>
            </div>
          )
        }
      >
        {modals.viewNote && (
          <div className="space-y-5">
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-slate-900 dark:text-white leading-tight">
              {modals.viewNote.title}
            </h2>

            <div className="aspect-video rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-800">
              <img src={modals.viewNote.image} alt={modals.viewNote.title} className="w-full h-full object-cover" />
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <Avatar seed={modals.viewNote.authorName} size="md" ring />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {modals.viewNote.authorName}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Contributor · {formatRelativeTime(modals.viewNote.timestamp)}
                  </p>
                </div>
              </div>
              {modals.viewNote.authorId !== user?.uid && (
                <button
                  type="button"
                  onClick={() => toggleFollowUser(modals.viewNote.authorId, modals.viewNote.authorName)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 ${
                    userData.followingUids?.includes(modals.viewNote.authorId)
                      ? 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-100'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                  }`}
                >
                  {userData.followingUids?.includes(modals.viewNote.authorId) ? 'Following' : 'Follow'}
                </button>
              )}
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Overview</h4>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {modals.viewNote.summary ||
                  'Curated exam-ready study sheet covering essential concepts, worked shortcuts, diagrams, and quick active-recall prompts.'}
              </p>
            </div>

            {modals.viewNote.highlights && (
              <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 space-y-2.5">
                <h4 className="text-xs font-bold text-indigo-800 dark:text-indigo-300 flex items-center gap-1.5">
                  <Sparkles size={14} /> Key Highlights Inside
                </h4>
                <ul className="space-y-1.5">
                  {modals.viewNote.highlights.map((h) => (
                    <li key={h} className="text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2">
                      <CheckCircle2 size={14} className="text-emerald-500 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* COURSE VIEWER */}
      <Modal
        open={Boolean(activeCourse)}
        onClose={() => setActiveCourse(null)}
        title={activeCourse?.provider || 'Course'}
        subtitle={activeCourse ? `${activeCourse.lessons} lessons · ${activeCourse.duration || '5h+'}` : ''}
        maxWidth="max-w-xl"
      >
        {activeCourse && (
          <div className="space-y-5">
            <div className="aspect-video rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800">
              <img src={activeCourse.image} alt={activeCourse.title} className="w-full h-full object-cover" />
            </div>
            <div>
              <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white leading-snug">
                {activeCourse.title}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                {activeCourse.description}
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Course Modules</h4>
              {(activeCourse.modules || []).map((mod, i) => (
                <button
                  key={mod}
                  type="button"
                  onClick={() => notify(`Opening module ${i + 1}: ${mod}`, 'info')}
                  className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-indigo-50 dark:hover:bg-indigo-500/15 border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 text-left transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                      {i + 1}
                    </span>
                    <span className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                      {mod}
                    </span>
                  </div>
                  <PlayCircle size={17} className="text-indigo-500 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}
      </Modal>

      {/* PLAYLIST VIEWER */}
      <Modal
        open={Boolean(activePlaylist)}
        onClose={() => setActivePlaylist(null)}
        title={activePlaylist?.exam || 'Playlist'}
        subtitle={activePlaylist ? `${activePlaylist.count} videos · ${activePlaylist.duration}` : ''}
        maxWidth="max-w-xl"
      >
        {activePlaylist && (
          <div className="space-y-5">
            <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800">
              <img src={activePlaylist.image} alt={activePlaylist.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/20 to-transparent flex items-end p-5">
                <div>
                  <h2 className="font-display font-bold text-lg text-white leading-snug">
                    {activePlaylist.title}
                  </h2>
                  <p className="text-xs text-slate-200 mt-0.5">
                    By {activePlaylist.creator || 'Studcrack'} · {activePlaylist.views} views
                  </p>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Up Next</h4>
              {(activePlaylist.tracks || []).map((t) => (
                <button
                  key={t.title}
                  type="button"
                  onClick={() => notify(`Now playing: ${t.title}`, 'info')}
                  className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-indigo-50 dark:hover:bg-indigo-500/15 border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 text-left transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <PlayCircle size={18} className="text-indigo-500 shrink-0" />
                    <span className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                      {t.title}
                    </span>
                  </div>
                  <span className="text-xs text-slate-400 tabular-nums shrink-0">{t.duration}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </Modal>

      {/* WALLET */}
      <Modal
        open={modals.wallet}
        onClose={close}
        title="Emerald Wallet"
        subtitle="Manage balance, top-ups & UPI withdrawals"
        maxWidth="max-w-xl"
      >
        <div className="space-y-6">
          {/* Balance Card */}
          <div className="rounded-2xl p-6 hero-mesh text-white relative overflow-hidden shadow-elevated">
            <div className="absolute inset-0 subtle-grid opacity-40" />
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
                  <Gem size={14} /> Available Balance
                </p>
                <div className="flex items-baseline gap-2 mt-1.5">
                  <h2 className="font-display font-extrabold text-4xl sm:text-5xl tabular-nums">
                    {Math.floor(userData.balance).toLocaleString()}
                  </h2>
                  <span className="text-sm font-semibold text-indigo-200">EMD</span>
                </div>
                <p className="text-xs text-indigo-100/80 mt-2 inline-flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-full tabular-nums">
                  <Landmark size={13} /> Worth ₹{(userData.balance * 0.02).toFixed(2)} INR
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModals((p) => ({ ...p, wallet: false, withdraw: true }))}
                className="px-5 py-3 rounded-xl bg-white text-slate-900 hover:bg-indigo-50 text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg transition-all active:scale-95 shrink-0"
              >
                <ArrowUpRight size={15} /> Withdraw
              </button>
            </div>
          </div>

          {/* Premium Banner */}
          <div className="rounded-2xl p-4 bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-transparent border border-amber-200/70 dark:border-amber-500/25 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center shrink-0">
                <Crown size={20} />
              </div>
              <div className="min-w-0">
                <p className="font-display font-bold text-sm text-slate-900 dark:text-white">Studcrack Premium</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">Ad-free workspace & priority PDFs</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => notify('Studcrack Premium membership is launching soon!', 'info')}
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold shrink-0 transition-colors"
            >
              Coming Soon
            </button>
          </div>

          {/* Top-up Packs */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Top-Up via UPI</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {TOP_UP_PACKS.map((pack) => (
                <button
                  key={pack.emd}
                  type="button"
                  onClick={() => triggerTopupPayment(pack)}
                  className={`relative p-4 rounded-2xl border text-left transition-all active:scale-95 ${
                    pack.featured
                      ? 'bg-indigo-50/70 dark:bg-indigo-500/10 border-indigo-300 dark:border-indigo-500/50 shadow-sm'
                      : 'bg-white dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 hover:border-indigo-300'
                  }`}
                >
                  {pack.tag && (
                    <span
                      className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-md mb-2 ${
                        pack.featured
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {pack.tag}
                    </span>
                  )}
                  <p className="font-display font-extrabold text-lg text-slate-900 dark:text-white tabular-nums">
                    +{pack.emd.toLocaleString()}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{pack.title}</p>
                  <p className="mt-2 text-sm font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    ₹{pack.inr}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Transaction Ledger */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Transaction Ledger</h4>
            {userData.transactions && userData.transactions.length > 0 ? (
              <div className="space-y-2">
                {userData.transactions.map((tx) => {
                  const isCredit = tx.type === 'Top-up Credit';
                  return (
                    <div
                      key={tx.id}
                      className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {isCredit ? 'UPI Top-Up' : `Withdrawal · ${tx.upi}`}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {new Date(tx.timestamp).toLocaleString()}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p
                          className={`text-xs sm:text-sm font-bold tabular-nums ${
                            isCredit ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'
                          }`}
                        >
                          {isCredit ? '+' : '-'}{tx.amount.toLocaleString()} EMD
                        </p>
                        <span
                          className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-md mt-0.5 ${
                            tx.status === 'Completed'
                              ? 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : 'bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          {tx.status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-400 text-center py-6 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                No transactions recorded yet.
              </p>
            )}
          </div>
        </div>
      </Modal>

      {/* WITHDRAW MODAL */}
      <Modal
        open={modals.withdraw}
        onClose={close}
        title="Withdraw Emeralds"
        subtitle="Minimum 500 EMD (₹10.00 INR)"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleWithdrawSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">UPI ID</label>
            <input
              name="upi"
              required
              placeholder="yourname@okaxis"
              className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:border-indigo-500 text-sm font-medium text-slate-900 dark:text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Emeralds to Redeem
            </label>
            <input
              name="amount"
              type="number"
              min="500"
              required
              value={withdrawAmount}
              onChange={(e) => setWithdrawAmount(e.target.value)}
              placeholder="500"
              className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:border-indigo-500 font-display font-bold text-2xl text-emerald-600 dark:text-emerald-400 tabular-nums"
            />
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-1">
              <span>Available: {Math.floor(userData.balance).toLocaleString()} EMD</span>
              {Number(withdrawAmount) > 0 && (
                <span className="font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  ≈ ₹{(Number(withdrawAmount) * 0.02).toFixed(2)} INR
                </span>
              )}
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition-all active:scale-[0.98]"
          >
            Confirm Withdrawal
          </button>
        </form>
      </Modal>

      {/* SPIN WHEEL */}
      <Modal
        open={modals.spin}
        onClose={close}
        title="Lucky Wheel"
        subtitle="Spin to win bonus Emeralds instantly"
        maxWidth="max-w-md"
      >
        <div className="space-y-6 py-2 text-center">
          <SpinWheel rotation={spinRotation} isSpinning={isSpinning} />
          <div className="space-y-1">
            <p className="font-display font-bold text-lg text-slate-900 dark:text-white">
              {isSpinning ? 'Spinning for your prize…' : 'Ready to try your luck?'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Current balance: <span className="font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">{Math.floor(userData.balance).toLocaleString()} EMD</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onSpin}
            disabled={isSpinning}
            className={`w-full py-3.5 rounded-xl text-sm font-bold shadow-glow-brand transition-all active:scale-[0.98] ${
              isSpinning
                ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed shadow-none'
                : 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white'
            }`}
          >
            {isSpinning ? 'Good luck…' : 'Spin for Free'}
          </button>
        </div>
      </Modal>

      {/* FORMULA NOTEBOOK */}
      <Modal
        open={modals.notebook}
        onClose={close}
        title="Formula Notebook"
        subtitle={`${userData.notebook?.length || 0} saved cheat formulas`}
        maxWidth="max-w-2xl"
      >
        <div className="space-y-6">
          <form
            onSubmit={handleAddFormula}
            className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800 space-y-3"
          >
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Add New Formula
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                name="title"
                required
                placeholder="Name (e.g. Euler's Identity)"
                className="sm:col-span-2 px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none focus:border-indigo-500 text-sm text-slate-900 dark:text-white"
              />
              <select
                name="category"
                className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none focus:border-indigo-500 text-sm font-medium text-slate-900 dark:text-white"
              >
                <option value="Mathematics">Mathematics</option>
                <option value="Physics">Physics</option>
                <option value="Chemistry">Chemistry</option>
                <option value="Computer Science">Computer Science</option>
              </select>
            </div>
            <textarea
              name="content"
              required
              rows={2}
              placeholder="e^(iπ) + 1 = 0"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none focus:border-indigo-500 font-mono text-sm text-indigo-600 dark:text-indigo-300"
            />
            <button
              type="submit"
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Plus size={14} /> Save Formula
            </button>
          </form>

          {/* Subject Filter */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {['All', 'Mathematics', 'Physics', 'Chemistry', 'Computer Science'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setNotebookFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  notebookFilter === cat
                    ? 'bg-slate-900 dark:bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {filteredNotebook.length > 0 ? (
            <div className="space-y-3">
              {filteredNotebook.map((f) => (
                <div
                  key={f.id}
                  className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-teal-50 dark:bg-teal-500/15 text-teal-700 dark:text-teal-300 text-[11px] font-semibold">
                      {f.category}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onCopy(f.content)}
                        aria-label="Copy formula"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Copy size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteFormula(f.id)}
                        aria-label="Delete formula"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <h4 className="font-display font-bold text-sm text-slate-900 dark:text-white">{f.title}</h4>
                  <pre className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-100 dark:border-slate-800 font-mono text-xs sm:text-sm text-indigo-700 dark:text-indigo-300 overflow-x-auto whitespace-pre-wrap">
                    {f.content}
                  </pre>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={BookOpen}
              title="No formulas saved yet"
              description="Keep your most important equations and quick definitions right here for instant revision."
            />
          )}
        </div>
      </Modal>

      {/* STUDY PLANNER */}
      <Modal
        open={modals.planner}
        onClose={close}
        title="Study Planner"
        subtitle="Stay consistent with daily targets"
        maxWidth="max-w-2xl"
      >
        <div className="space-y-6">
          {/* Progress Banner */}
          <div className="rounded-2xl p-5 bg-gradient-to-br from-violet-600 to-indigo-600 text-white flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-indigo-100">Overall Completion</p>
              <h3 className="font-display font-extrabold text-2xl sm:text-3xl mt-0.5 tabular-nums">
                {plannerPct}% Complete
              </h3>
              <p className="text-xs text-indigo-100/80 mt-1">
                {plannerDone} of {plannerItems.length} targets completed
              </p>
            </div>
            <ProgressRing progress={plannerPct} size={68} stroke={6.5}>
              <span className="text-sm font-bold tabular-nums">{plannerPct}%</span>
            </ProgressRing>
          </div>

          <form
            onSubmit={handleAddTask}
            className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800 space-y-3"
          >
            <input
              name="title"
              required
              placeholder="Target (e.g. Complete Organic Chemistry PYQs)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none focus:border-indigo-500 text-sm text-slate-900 dark:text-white"
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                name="category"
                className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none focus:border-indigo-500 text-sm text-slate-900 dark:text-white"
              >
                <option value="Syllabus">Syllabus</option>
                <option value="Revision">Revision</option>
                <option value="Mock Test">Mock Test</option>
                <option value="Homework">Homework</option>
              </select>
              <input
                type="date"
                name="targetDate"
                required
                className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none focus:border-indigo-500 text-sm text-slate-900 dark:text-white"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Plus size={14} /> Add Target
              </button>
            </div>
          </form>

          {/* Filter Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {['All', 'Todo', 'In Progress', 'Completed'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setPlannerFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  plannerFilter === st
                    ? 'bg-slate-900 dark:bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {filteredPlanner.length > 0 ? (
            <div className="space-y-2.5">
              {filteredPlanner.map((t) => (
                <div
                  key={t.id}
                  className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => toggleTaskStatus(t.id)}
                      title="Click to cycle status"
                      className={`mt-0.5 w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 transition-all ${
                        t.status === 'Completed'
                          ? 'bg-emerald-500 border-emerald-500 text-white'
                          : t.status === 'In Progress'
                          ? 'bg-amber-100 dark:bg-amber-500/20 border-amber-400 text-amber-600 dark:text-amber-300'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-400'
                      }`}
                    >
                      {t.status === 'Completed' ? <Check size={14} strokeWidth={3} /> : <Clock size={13} />}
                    </button>
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-semibold leading-snug ${
                          t.status === 'Completed'
                            ? 'line-through text-slate-400'
                            : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {t.title}
                      </p>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-semibold">
                          {t.category}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                            t.status === 'Completed'
                              ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : t.status === 'In Progress'
                              ? 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                          }`}
                        >
                          {t.status}
                        </span>
                        {t.targetDate && (
                          <span className="text-[11px] text-slate-400">Due {t.targetDate}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteTask(t.id)}
                    aria-label="Delete target"
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 shrink-0"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Clock}
              title="No targets here yet"
              description="Add a daily target above and tap the status icon to move it from Todo → In Progress → Completed."
            />
          )}
        </div>
      </Modal>

      {/* OFFLINE LIBRARY */}
      <Modal
        open={modals.library}
        onClose={close}
        title="Offline Library"
        subtitle={`${savedNotes.length} saved materials cached locally`}
        maxWidth="max-w-2xl"
      >
        {savedNotes.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {savedNotes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                onView={(n) => {
                  close();
                  handleSelectNote(n);
                }}
                userData={userData}
                onToggleSave={toggleSaveOffline}
                onToggleLike={toggleLikeNote}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={DownloadCloud}
            title="Your offline library is empty"
            description="Tap the bookmark icon on any note card to save it here for quick offline reading."
          />
        )}
      </Modal>

      {/* NOTIFICATIONS */}
      <Modal
        open={modals.notifications}
        onClose={close}
        title="Notifications"
        subtitle="Streaks, rewards & payment alerts"
        maxWidth="max-w-lg"
        headerRight={
          (userData.notifications || []).some((n) => !n.read) && (
            <button
              type="button"
              onClick={() => {
                updateProfile({
                  notifications: (userData.notifications || []).map((n) => ({ ...n, read: true })),
                });
                notify('All notifications marked read');
              }}
              className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/15 flex items-center gap-1"
            >
              <CheckCheck size={14} /> Mark all
            </button>
          )
        }
      >
        {userData.notifications && userData.notifications.length > 0 ? (
          <div className="space-y-2.5">
            {userData.notifications.map((n) => (
              <div
                key={n.id}
                onClick={() => {
                  if (n.read) return;
                  updateProfile({
                    notifications: userData.notifications.map((x) =>
                      x.id === n.id ? { ...x, read: true } : x
                    ),
                  });
                }}
                className={`p-4 rounded-2xl border transition-all cursor-pointer relative ${
                  n.read
                    ? 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 opacity-75'
                    : 'bg-indigo-50/70 dark:bg-indigo-500/10 border-indigo-200/80 dark:border-indigo-500/30'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {!n.read && <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0" />}
                      <h4 className="font-semibold text-sm text-slate-900 dark:text-white">{n.title}</h4>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{n.content}</p>
                    <p className="text-[11px] text-slate-400 mt-2">{formatRelativeTime(n.timestamp)}</p>
                  </div>
                  <button
                    type="button"
                    aria-label="Delete notification"
                    onClick={(e) => {
                      e.stopPropagation();
                      updateProfile({
                        notifications: userData.notifications.filter((x) => x.id !== n.id),
                      });
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 shrink-0"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState icon={Bell} title="All caught up!" description="You have no new notifications right now." />
        )}
      </Modal>

      {/* SETTINGS */}
      <Modal
        open={modals.settings}
        onClose={close}
        title="Settings"
        subtitle="Preferences & account controls"
        maxWidth="max-w-lg"
      >
        <div className="space-y-6">
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-1">Appearance & Alerts</h4>
            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
              <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-500 flex items-center justify-center">
                    {isDark ? <Moon size={18} /> : <Sun size={18} />}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">Dark Mode</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Easier on the eyes at night</p>
                  </div>
                </div>
                <button type="button" onClick={onToggleTheme} className="text-indigo-600 dark:text-indigo-400">
                  {isDark ? <ToggleRight size={34} /> : <ToggleLeft size={34} className="text-slate-300" />}
                </button>
              </div>

              <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-500/15 text-rose-500 flex items-center justify-center">
                    <Bell size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">Push Alerts</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Streak & quiz reward reminders</p>
                  </div>
                </div>
                <button type="button" onClick={() => setPushEnabled(!pushEnabled)}>
                  {pushEnabled ? (
                    <ToggleRight size={34} className="text-indigo-600 dark:text-indigo-400" />
                  ) : (
                    <ToggleLeft size={34} className="text-slate-300" />
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-1">Account & Community</h4>
            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
              <button
                type="button"
                onClick={() => setModals((p) => ({ ...p, settings: false, editProfile: true }))}
                className="w-full p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-500 flex items-center justify-center">
                    <UserCircle size={18} />
                  </div>
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">Customize Profile</span>
                </div>
                <ChevronRight size={16} className="text-slate-300" />
              </button>
              {[
                { label: 'Request a Feature', icon: Lightbulb, color: 'text-amber-500 bg-amber-50 dark:bg-amber-500/15' },
                { label: 'Request Study Material', icon: FileQuestion, color: 'text-orange-500 bg-orange-50 dark:bg-orange-500/15' },
                { label: 'Become a Campus Rep', icon: UserPlus, color: 'text-sky-500 bg-sky-50 dark:bg-sky-500/15' },
                { label: 'Contact Support', icon: Headphones, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-500/15' },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => notify(`${item.label} request submitted!`)}
                  className="w-full p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-xl ${item.color} flex items-center justify-center`}>
                      <item.icon size={18} />
                    </div>
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">{item.label}</span>
                  </div>
                  <ChevronRight size={16} className="text-slate-300" />
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onResetDemo}
            className="w-full py-3 rounded-xl border border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <RefreshCw size={14} /> Reset Local Cache & Reload
          </button>
        </div>
      </Modal>

      {/* REFERRAL */}
      <Modal
        open={modals.referral}
        onClose={close}
        title="Refer & Earn"
        subtitle="Share your code to earn +25 EMD each"
        maxWidth="max-w-md"
      >
        <div className="space-y-5 text-center">
          <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto">
            <Users size={28} />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Your Personal Invite Code</p>
            <div className="mt-2 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-dashed border-indigo-300 dark:border-indigo-500/50 flex items-center justify-between gap-2">
              <span className="font-display font-extrabold text-lg text-slate-900 dark:text-white px-2 truncate">
                @{userData.username}
              </span>
              <button
                type="button"
                onClick={() => onCopy(userData.username)}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 shrink-0"
              >
                <Copy size={13} /> Copy
              </button>
            </div>
          </div>

          <hr className="border-slate-100 dark:border-slate-800" />

          <form onSubmit={handleRedeemReferral} className="space-y-2.5 text-left">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Have a friend's invite code?
            </label>
            <div className="flex gap-2">
              <input
                name="refCode"
                required
                placeholder="e.g. rohan_cse"
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:border-indigo-500 text-sm text-slate-900 dark:text-white"
              />
              <button
                type="submit"
                className="px-5 rounded-xl bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-700 text-white text-xs font-semibold shrink-0"
              >
                Claim
              </button>
            </div>
            {userData.redeemedReferralCode && (
              <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                Redeemed: @{userData.redeemedReferralCode}
              </p>
            )}
          </form>
        </div>
      </Modal>

      {/* UPLOAD MATERIAL */}
      <Modal
        open={modals.upload}
        onClose={close}
        title="Publish Material"
        subtitle="Share your notes with fellow aspirants"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleUploadFormSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Material Title</label>
            <input
              name="title"
              required
              placeholder="e.g. Thermodynamics Complete Revision Sheet"
              className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:border-indigo-500 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Target Exam</label>
              <select
                name="exam"
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:border-indigo-500 text-sm font-medium text-slate-900 dark:text-white"
              >
                {EXAMS_LIST.map((e) => (
                  <option key={e} value={e}>{e}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Access Type</label>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => setUploadIsPremium(false)}
                  className={`py-2 rounded-lg text-xs font-semibold transition-all ${
                    !uploadIsPremium ? 'bg-white dark:bg-slate-900 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500'
                  }`}
                >
                  Free
                </button>
                <button
                  type="button"
                  onClick={() => setUploadIsPremium(true)}
                  className={`py-2 rounded-lg text-xs font-semibold transition-all ${
                    uploadIsPremium ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-500'
                  }`}
                >
                  Premium
                </button>
              </div>
            </div>
          </div>

          {uploadIsPremium && (
            <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200/70 dark:border-amber-500/20">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-amber-800 dark:text-amber-300">Price (INR)</label>
                <input
                  name="priceInr"
                  type="number"
                  min="10"
                  defaultValue="29"
                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-500/30 text-sm font-semibold outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-amber-800 dark:text-amber-300">Price (EMD)</label>
                <input
                  name="priceEmd"
                  type="number"
                  min="100"
                  defaultValue="1450"
                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-500/30 text-sm font-semibold outline-none"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Short Summary</label>
            <textarea
              name="summary"
              rows={2}
              placeholder="Briefly describe what topics or PYQs are included…"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:border-indigo-500 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Cover Style</label>
            <div className="grid grid-cols-4 gap-2">
              {UPLOAD_COVER_PRESETS.map((url) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => setUploadCover(url)}
                  className={`aspect-[16/10] rounded-xl overflow-hidden border-2 transition-all ${
                    uploadCover === url ? 'border-indigo-600 ring-2 ring-indigo-200 dark:ring-indigo-500/40' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={url} alt="Cover option" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white text-sm font-semibold shadow-glow-brand flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
          >
            <FileText size={16} /> Publish Now
          </button>
        </form>
      </Modal>

      {/* EDIT PROFILE */}
      <Modal
        open={modals.editProfile}
        onClose={close}
        title="Customize Profile"
        subtitle="Update your name, avatar & cover theme"
        maxWidth="max-w-lg"
      >
        <div className="space-y-6">
          <div className="flex flex-col items-center gap-3">
            <div className="rounded-full p-1 bg-gradient-to-br from-indigo-500 to-cyan-400 shadow-lg">
              <Avatar seed={userData.avatarSeed} size="xl" />
            </div>
            <button
              type="button"
              onClick={() => updateProfile({ avatarSeed: Math.random().toString(36).substring(2, 9) })}
              className="px-4 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 text-xs font-semibold flex items-center gap-1.5"
            >
              <Sparkles size={14} /> Shuffle Avatar
            </button>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Display Name</label>
            <input
              value={userData.displayName || ''}
              onChange={(e) => updateProfile({ displayName: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:border-indigo-500 text-sm font-medium text-slate-900 dark:text-white"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Cover Theme</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {COVER_THEMES.map((g) => {
                const selected = userData.profileColor === g.val;
                return (
                  <button
                    key={g.val}
                    type="button"
                    onClick={() => updateProfile({ profileColor: g.val })}
                    className={`h-20 rounded-2xl p-3 bg-gradient-to-br ${g.val} flex items-end justify-between border-2 transition-all ${
                      selected ? 'border-slate-900 dark:border-white scale-[1.02] shadow-md' : 'border-transparent opacity-85 hover:opacity-100'
                    }`}
                  >
                    <span className="text-[11px] font-semibold text-white bg-black/25 backdrop-blur-sm px-2 py-0.5 rounded-md">
                      {g.name}
                    </span>
                    {selected && <CheckCircle2 size={16} className="text-white" />}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={close}
            className="w-full py-3 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-sm font-semibold"
          >
            Done
          </button>
        </div>
      </Modal>

      {/* MANAGE COLLEGES */}
      <Modal
        open={modals.manageColleges}
        onClose={close}
        title="Select Campuses"
        subtitle="Highlight your colleges or institutes"
        maxWidth="max-w-md"
      >
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {COLLEGES_LIST.map((c) => {
              const active = userData.colleges?.includes(c);
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    const updated = active
                      ? userData.colleges.filter((i) => i !== c)
                      : [...(userData.colleges || []), c];
                    updateProfile({ colleges: updated });
                  }}
                  className={`px-4 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                    active
                      ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {c}
                </button>
              );
            })}
          </div>
          <button type="button" onClick={close} className="w-full py-3 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-sm font-semibold">
            Save Campuses
          </button>
        </div>
      </Modal>

      {/* MANAGE EXAMS */}
      <Modal
        open={modals.manageExams}
        onClose={close}
        title="Target Exams"
        subtitle="Personalize your study feed"
        maxWidth="max-w-md"
      >
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {EXAMS_LIST.map((e) => {
              const active = userData.exams?.includes(e);
              return (
                <button
                  key={e}
                  type="button"
                  onClick={() => {
                    const updated = active
                      ? userData.exams.filter((i) => i !== e)
                      : [...(userData.exams || []), e];
                    updateProfile({ exams: updated });
                  }}
                  className={`px-4 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                    active
                      ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {e}
                </button>
              );
            })}
          </div>
          <button type="button" onClick={close} className="w-full py-3 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-sm font-semibold">
            Save Goals
          </button>
        </div>
      </Modal>

      {/* SUPPORT GROUP */}
      <Modal
        open={modals.supportGroup}
        onClose={close}
        title="WhatsApp Study Hub"
        subtitle="Join peers preparing for top exams"
        maxWidth="max-w-md"
      >
        <div className="space-y-5 text-center py-2">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto">
            <MessageCircle size={32} />
          </div>
          <div>
            <h3 className="font-display font-bold text-xl text-slate-900 dark:text-white">Official Community</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              Discuss doubts, grab daily PYQs, and collaborate with WBJEE, GATE, JEE & NEET aspirants.
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.open(WHATSAPP_COMMUNITY_LINK, '_blank', 'noopener,noreferrer')}
            className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-glow-emerald transition-all"
          >
            <span>Join WhatsApp Group</span>
            <ExternalLink size={15} />
          </button>
        </div>
      </Modal>

      {/* AD REWARD OVERLAY */}
      {modals.ad && (
        <div className="fixed inset-0 z-[2200] bg-slate-950/95 backdrop-blur-xl flex flex-col items-center justify-center p-8 text-center text-white anim-fade-in">
          <div className="w-24 h-24 rounded-full border-4 border-white/15 flex items-center justify-center mb-6 relative">
            <span className="font-display font-extrabold text-3xl tabular-nums">{adTimer}s</span>
          </div>
          <h3 className="font-display font-bold text-2xl">Study-Break Reward</h3>
          <p className="text-sm text-slate-400 mt-2 max-w-xs">
            Hang tight! +25 EMD will be added to your wallet when the timer finishes.
          </p>
          <div className="mt-8 w-full max-w-xs h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-1000 linear"
              style={{ width: `${((10 - adTimer) / 10) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* QUIZ MODAL */}
      <Modal
        open={Boolean(activeQuiz)}
        onClose={resetQuizModal}
        title={activeQuiz?.title || 'Quiz Challenge'}
        subtitle={
          activeQuiz && !quizFinished
            ? `Question ${quizQuestionIndex + 1} of ${activeQuiz.questions.length} · +${activeQuiz.reward} EMD reward`
            : 'Quiz Summary'
        }
        maxWidth="max-w-xl"
        footer={
          activeQuiz && (
            <div className="flex items-center justify-end gap-2">
              {!quizFinished ? (
                <button
                  type="button"
                  onClick={handleQuizSubmit}
                  disabled={quizSelectedOption === null}
                  className={`px-6 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${
                    quizSelectedOption === null
                      ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm'
                  }`}
                >
                  <span>
                    {quizQuestionIndex + 1 === activeQuiz.questions.length ? 'Finish Quiz' : 'Next Question'}
                  </span>
                  <Send size={13} />
                </button>
              ) : (
                <>
                  {quizScore < activeQuiz.questions.length && (
                    <button
                      type="button"
                      onClick={retakeQuiz}
                      className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      Retake Quiz
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={resetQuizModal}
                    className="px-6 py-2.5 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-xs font-semibold"
                  >
                    Done
                  </button>
                </>
              )}
            </div>
          )
        }
      >
        {activeQuiz && !quizFinished && (
          <div className="space-y-5">
            <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-indigo-600 transition-all duration-300"
                style={{ width: `${(quizQuestionIndex / activeQuiz.questions.length) * 100}%` }}
              />
            </div>

            <h3 className="font-display font-bold text-lg sm:text-xl text-slate-900 dark:text-white leading-snug">
              {activeQuiz.questions[quizQuestionIndex].question}
            </h3>

            <div className="space-y-2.5">
              {activeQuiz.questions[quizQuestionIndex].options.map((opt, idx) => {
                const selected = quizSelectedOption === idx;
                const letter = ['A', 'B', 'C', 'D'][idx] || idx + 1;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setQuizSelectedOption(idx)}
                    className={`w-full p-3.5 rounded-2xl border text-left flex items-center gap-3.5 transition-all ${
                      selected
                        ? 'bg-indigo-50 dark:bg-indigo-500/15 border-indigo-500 text-indigo-800 dark:text-indigo-200 shadow-sm'
                        : 'bg-white dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 hover:border-indigo-300 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 ${
                        selected
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300'
                      }`}
                    >
                      {letter}
                    </span>
                    <span className="text-sm font-medium">{opt}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeQuiz && quizFinished && (
          <div className="text-center py-6 space-y-4">
            <div
              className={`w-20 h-20 rounded-3xl mx-auto flex items-center justify-center ${
                quizScore === activeQuiz.questions.length
                  ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-500'
                  : 'bg-amber-50 dark:bg-amber-500/15 text-amber-500'
              }`}
            >
              <Trophy size={40} />
            </div>
            <div>
              <h3 className="font-display font-extrabold text-2xl text-slate-900 dark:text-white">
                {quizScore === activeQuiz.questions.length ? 'Perfect Score!' : 'Good Effort!'}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                You answered <b className="text-slate-900 dark:text-white">{quizScore}</b> out of{' '}
                <b className="text-slate-900 dark:text-white">{activeQuiz.questions.length}</b> correctly.
              </p>
            </div>
            <div
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold ${
                quizScore === activeQuiz.questions.length
                  ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300'
              }`}
            >
              {quizScore === activeQuiz.questions.length
                ? `+${activeQuiz.reward} EMD Reward Unlocked!`
                : 'Score 100% on a retake to claim the Emerald reward.'}
            </div>
          </div>
        )}
      </Modal>

      {/* PREMIUM PURCHASE MODAL */}
      <Modal
        open={Boolean(modals.purchaseContent && purchaseItem)}
        onClose={() => {
          setPurchaseItem(null);
          setModals((p) => ({ ...p, purchaseContent: false }));
        }}
        title="Unlock Premium Material"
        subtitle={purchaseItem?.provider || purchaseItem?.exam || 'Premium access'}
        maxWidth="max-w-md"
      >
        {purchaseItem && (
          <div className="space-y-5 text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center mx-auto shadow-lg">
              <Crown size={30} />
            </div>
            <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white leading-snug">
              {purchaseItem.title}
            </h3>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">UPI Instant Pay</span>
                <span className="font-bold text-slate-900 dark:text-white tabular-nums">₹{purchaseItem.priceInr}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Emerald Wallet</span>
                <span className="font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                  {purchaseItem.priceEmd.toLocaleString()} EMD
                </span>
              </div>
              <div className="pt-2 border-t border-slate-200/80 dark:border-slate-700 flex justify-between text-xs">
                <span className="text-slate-400">Your balance</span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {Math.floor(userData.balance).toLocaleString()} EMD
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => triggerContentPayment(purchaseItem)}
                className="w-full py-3.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 text-xs font-bold flex items-center justify-center gap-2 transition-all"
              >
                <QrCode size={15} /> Pay ₹{purchaseItem.priceInr} via UPI QR
              </button>
              <button
                type="button"
                onClick={() => handlePurchaseWithEmd(purchaseItem)}
                className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all"
              >
                <CreditCard size={15} /> Unlock with {purchaseItem.priceEmd.toLocaleString()} EMD
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* DYNAMIC UPI QR MODAL */}
      <Modal
        open={Boolean(modals.upiPayment && upiPaymentDetail)}
        onClose={() => setModals((p) => ({ ...p, upiPayment: false }))}
        title="UPI Checkout"
        subtitle="Scan QR with any UPI app & confirm UTR"
        maxWidth="max-w-md"
      >
        {upiPaymentDetail && (
          <div className="space-y-5 text-center">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Amount Payable</p>
              <p className="font-display font-extrabold text-4xl text-slate-900 dark:text-white tabular-nums mt-0.5">
                ₹{upiPaymentDetail.amount}.00
              </p>
              <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-1">
                {upiPaymentDetail.type === 'topup'
                  ? `Credits +${upiPaymentDetail.emdReward.toLocaleString()} EMD`
                  : `Unlocks: ${upiPaymentDetail.item.title}`}
              </p>
            </div>

            <div className="w-48 h-48 mx-auto p-3 rounded-2xl bg-white border border-slate-200 shadow-inner">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
                  `upi://pay?pa=studcrack@upi&pn=Studcrack&am=${upiPaymentDetail.amount}.00&cu=INR&tn=${
                    upiPaymentDetail.type === 'topup' ? 'EMD_Topup' : 'Unlock_Content'
                  }`
                )}`}
                alt="UPI QR Code"
                className="w-full h-full object-contain"
              />
            </div>

            <button
              type="button"
              onClick={() => onCopy('studcrack@upi')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
            >
              studcrack@upi <Copy size={12} />
            </button>

            <form onSubmit={handleUpiVerificationSubmit} className="space-y-3 text-left pt-2 border-t border-slate-100 dark:border-slate-800">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block">
                12-Digit UTR / UPI Reference Number
              </label>
              <input
                name="utr"
                required
                pattern="\d{12}"
                title="UTR must be exactly 12 digits"
                placeholder="e.g. 627192837482"
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:border-indigo-500 font-mono text-sm text-center tracking-widest text-slate-900 dark:text-white"
              />
              <button
                type="submit"
                disabled={isVerifyingUpi}
                className={`w-full py-3.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 text-white transition-all ${
                  isVerifyingUpi
                    ? 'bg-slate-400 cursor-wait'
                    : 'bg-indigo-600 hover:bg-indigo-700 shadow-glow-brand'
                }`}
              >
                {isVerifyingUpi ? (
                  <>
                    <RotateCw size={14} className="animate-spin" />
                    <span>Verifying Payment…</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck size={15} />
                    <span>Verify & Confirm</span>
                  </>
                )}
              </button>
            </form>
          </div>
        )}
      </Modal>
    </>
  );
}
