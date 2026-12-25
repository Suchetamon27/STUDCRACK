import React, { useMemo, useState, useEffect } from 'react';
import { doc, getDoc, updateDoc, increment } from 'firebase/firestore';
import {
  Search, Bell, ToggleLeft, ToggleRight, UserCircle, Trash2, Lightbulb,
  FileQuestion, UserPlus, Headphones, ChevronRight, Crown, Gem, Landmark,
  ArrowUpRight, CheckCircle2, Clock, Check, Copy, Users, Share2, DownloadCloud,
  Heart, Eye, BookOpen, ShieldCheck, QrCode, CreditCard, RotateCw, X,
  MessageCircle, ExternalLink, PlayCircle, Sparkles, Send, Trophy,
  CheckCheck, Sun, Moon, RefreshCw, Plus, FileText, FileCheck2, ListVideo,
  Upload, Paperclip, Cloud, AlertCircle, Link2, Download, LogOut, Smartphone,
} from 'lucide-react';
import {
  EXAMS_LIST, COLLEGES_LIST, SUBJECTS_LIST, COVER_THEMES, TOP_UP_PACKS,
  WHATSAPP_COMMUNITY_LINK, MATERIAL_TYPES, formatRelativeTime, formatFileSize,
  extractYouTubeId, extractYouTubePlaylistId, getMaterialThumbnail,
} from '../../data/seedData';
import {
  db, configSource, saveFirebaseConfigFromText, clearSavedFirebaseConfig,
} from '../../services/firebase';
import { getLocalFile } from '../../services/storage';
import { Modal, Avatar, ProgressRing, EmptyState } from '../ui/Primitives';
import { AvatarPicker } from '../ui/AvatarPicker';
import { SpinWheel } from '../ui/SpinWheel';
import { MaterialCard } from '../cards/ContentCards';

function RealFileViewer({ item, notify }) {
  const [blobUrl, setBlobUrl] = useState(null);
  const [loading, setLoading] = useState(false);

  const ytId = extractYouTubeId(item?.externalUrl);
  const ytPlaylistId = extractYouTubePlaylistId(item?.externalUrl);
  const fileUrl = item?.fileUrl || blobUrl;
  const isPdf = (item?.fileType || '').includes('pdf') || (item?.fileName || '').toLowerCase().endsWith('.pdf');
  const isImage = (item?.fileType || '').startsWith('image/');

  useEffect(() => {
    let active = true;
    let createdUrl = null;

    if (!item?.fileUrl && item?.localFileId) {
      setLoading(true);
      getLocalFile(item.localFileId)
        .then((rec) => {
          if (!active) return;
          if (rec?.blob) {
            createdUrl = URL.createObjectURL(rec.blob);
            setBlobUrl(createdUrl);
          }
          setLoading(false);
        })
        .catch(() => {
          if (active) setLoading(false);
        });
    } else {
      setBlobUrl(null);
      setLoading(false);
    }

    return () => {
      active = false;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [item?.id, item?.fileUrl, item?.localFileId]);

  const handleDownload = () => {
    if (!fileUrl) {
      if (item?.externalUrl) {
        window.open(item.externalUrl, '_blank', 'noopener,noreferrer');
      } else {
        notify('No downloadable file attached to this post', 'info');
      }
      return;
    }
    const a = document.createElement('a');
    a.href = fileUrl;
    a.download = item.fileName || `${item.title}.pdf`;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    notify(`Downloading ${item.fileName || 'file'}…`);
  };

  return (
    <div className="space-y-4">
      {/* Real YouTube Video Embed */}
      {ytId && (
        <div className="aspect-video w-full rounded-2xl overflow-hidden bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-sm">
          <iframe
            title={item.title}
            src={`https://www.youtube.com/embed/${ytId}${ytPlaylistId ? `?list=${ytPlaylistId}` : ''}`}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}

      {/* Real YouTube Playlist Embed (when only playlist link given) */}
      {!ytId && ytPlaylistId && (
        <div className="aspect-video w-full rounded-2xl overflow-hidden bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-sm">
          <iframe
            title={item.title}
            src={`https://www.youtube.com/embed/videoseries?list=${ytPlaylistId}`}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}

      {/* Real Attached File Preview */}
      {loading && (
        <div className="p-8 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-center text-xs text-slate-500">
          Loading attached file…
        </div>
      )}

      {!loading && fileUrl && isImage && (
        <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800">
          <img src={fileUrl} alt={item.fileName || item.title} className="w-full max-h-[420px] object-contain mx-auto" />
        </div>
      )}

      {!loading && fileUrl && isPdf && (
        <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 h-[380px] sm:h-[460px]">
          <iframe title={item.fileName || item.title} src={fileUrl} className="w-full h-full" />
        </div>
      )}

      {/* File / Link Action Bar */}
      {(item.fileName || item.externalUrl) && (
        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              {item.fileName ? <Paperclip size={17} /> : <Link2 size={17} />}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                {item.fileName || item.externalUrl}
              </p>
              <p className="text-[11px] text-slate-400">
                {item.fileSize ? formatFileSize(item.fileSize) : item.fileStorage === 'firebase' ? 'Cloud hosted' : item.localFileId ? 'Stored locally in browser' : 'External link'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {item.externalUrl && (
              <a
                href={item.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 flex items-center gap-1.5"
              >
                <ExternalLink size={13} /> Open Link
              </a>
            )}
            {(fileUrl || item.fileName) && (
              <button
                type="button"
                onClick={handleDownload}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Download size={13} /> Download
              </button>
            )}
          </div>
        </div>
      )}

      {!loading && !fileUrl && item.localFileId && (
        <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200/70 dark:border-amber-500/20 text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2">
          <AlertCircle size={15} className="shrink-0 mt-0.5" />
          <span>
            This file was uploaded in local browser storage on another browser/device. Connect Firebase Storage in Settings for cross-device file downloads.
          </span>
        </div>
      )}
    </div>
  );
}

export function ModalSystem({
  modals,
  setModals,
  closeAllModals,
  userData,
  notes,
  quizzes,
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
  isUploading,
  uploadTypePreset,
  handleCreateQuiz,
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
  handleDeleteNote,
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
  onLogout,
  onResetDemo,
  upiSettings,
  onSaveUpiSettings,
  payoutRequests = [],
  onCreatePayout,
  onSettlePayout,
  onRefundPayout,
}) {
  const [notebookFilter, setNotebookFilter] = useState('All');
  const [plannerFilter, setPlannerFilter] = useState('All');
  const [withdrawAmount, setWithdrawAmount] = useState('');

  // Upload form local state
  const [uploadType, setUploadType] = useState(uploadTypePreset || 'NOTE');
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadUrl, setUploadUrl] = useState('');
  const [uploadIsPremium, setUploadIsPremium] = useState(false);

  // Sync preset when opening upload modal from quick CTAs
  useEffect(() => {
    if (modals.upload && uploadTypePreset) {
      setUploadType(uploadTypePreset);
    }
  }, [modals.upload, uploadTypePreset]);

  // Create Quiz state
  const [quizTitle, setQuizTitle] = useState('');
  const [quizExam, setQuizExam] = useState('GATE');
  const [quizReward, setQuizReward] = useState(50);
  const [quizQuestions, setQuizQuestions] = useState([
    { question: '', options: ['', '', '', ''], answer: 0 },
  ]);

  // Cloud Setup state
  const [firebaseJsonInput, setFirebaseJsonInput] = useState('');
  const [firebaseError, setFirebaseError] = useState('');

  // Merchant UPI Config state
  const [merchantUpiInput, setMerchantUpiInput] = useState(upiSettings?.merchantUpi || 'studcrack@upi');
  const [merchantNameInput, setMerchantNameInput] = useState(upiSettings?.merchantName || 'Studcrack');
  const [payoutApiInput, setPayoutApiInput] = useState(upiSettings?.payoutApiUrl || '');

  const close = () => closeAllModals();

  // Search results (real uploaded materials only)
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return notes.slice(0, 8);
    return notes.filter(
      (n) =>
        n.title?.toLowerCase().includes(q) ||
        n.exam?.toLowerCase().includes(q) ||
        n.subject?.toLowerCase().includes(q) ||
        n.authorName?.toLowerCase().includes(q) ||
        String(n.year || '').includes(q) ||
        n.summary?.toLowerCase().includes(q) ||
        n.type?.toLowerCase().includes(q)
    );
  }, [notes, searchQuery]);

  const savedNotes = useMemo(
    () => notes.filter((n) => userData?.library?.includes(n.id)),
    [notes, userData?.library]
  );

  // --- REAL-LIFE UPI WITHDRAWAL ---
  const handleWithdrawSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const upi = String(formData.get('upi') || '').trim().toLowerCase();
    const amount = parseInt(formData.get('amount'), 10);

    const vpaRegex = /^[a-z0-9._-]{2,256}@[a-z]{2,64}$/;
    if (!vpaRegex.test(upi)) {
      notify('Enter a valid UPI ID (e.g. name@okaxis, phone@ybl)', 'error');
      return;
    }
    if (!amount || amount < 500) {
      notify('Minimum withdrawal is 500 EMD (₹10.00)', 'error');
      return;
    }
    if ((userData.balance || 0) < amount) {
      notify('Insufficient Emerald balance', 'error');
      return;
    }

    const inrAmount = Number((amount * 0.02).toFixed(2));
    const newTxId = `wd_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    let apiStatus = 'Pending Review';
    let note = 'Awaiting UPI settlement';

    // If a real backend payout endpoint (e.g. RazorpayX / Cashfree / Cloud Function) is configured, call it!
    if (upiSettings?.payoutApiUrl) {
      try {
        const res = await fetch(upiSettings.payoutApiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            txId: newTxId,
            uid: user.uid,
            username: userData.username,
            upi,
            amountEmd: amount,
            amountInr: inrAmount,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && (data.status === 'paid' || data.status === 'processed' || data.utr)) {
          apiStatus = 'Paid';
          note = data.utr ? `UTR: ${data.utr}` : 'Disbursed via payout API';
        } else if (res.ok) {
          apiStatus = 'Processing';
          note = data.message || 'Queued with payment gateway';
        } else {
          notify(data.error || 'Payout API rejected the request', 'error');
          return;
        }
      } catch {
        notify('Could not reach payout backend API. Request saved as Pending Review.', 'info');
      }
    }

    const newTx = {
      id: newTxId,
      uid: user.uid,
      username: userData.username,
      displayName: userData.displayName || userData.username,
      amount,
      inrAmount,
      upi,
      type: 'Withdrawal',
      note,
      timestamp: Date.now(),
      status: apiStatus,
    };

    await updateProfile({
      balance: increment(-amount),
      transactions: [newTx, ...(userData.transactions || [])],
    });

    // Record in shared payout requests queue for transparent tracking / settlement
    await onCreatePayout?.(newTx);

    notify(
      apiStatus === 'Paid'
        ? `₹${inrAmount.toFixed(2)} sent to ${upi}!`
        : `Withdrawal request of ₹${inrAmount.toFixed(2)} submitted (${apiStatus}).`
    );
    addNotification(
      apiStatus === 'Paid' ? 'UPI Payout Sent' : 'Withdrawal Request Submitted',
      `${amount.toLocaleString()} EMD (₹${inrAmount.toFixed(2)}) → ${upi} (${apiStatus}).`
    );
    setWithdrawAmount('');
    setModals((p) => ({ ...p, withdraw: false, wallet: true }));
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

    const targetUser = allProfiles.find((p) => p.username?.toLowerCase() === code);
    if (!targetUser) {
      notify('No registered user found with that username', 'error');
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

  // --- QUIZ PLAYER ---
  const handleQuizComplete = (quizId, score, total) => {
    const quiz = quizzes.find((q) => q.id === quizId);
    if (!quiz) return;
    const completed = userData.completedQuizzes || [];
    if (completed.includes(quizId)) {
      notify(`Completed! Score: ${score}/${total}`, 'info');
      return;
    }
    if (score === total) {
      updateProfile({
        balance: increment(quiz.reward || 50),
        completedQuizzes: [...completed, quizId],
      });
      notify(`Perfect score! Earned +${quiz.reward || 50} EMD`);
      addNotification('Quiz Mastered', `You scored ${score}/${total} on "${quiz.title}" and earned +${quiz.reward || 50} EMD.`);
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

  // --- QUIZ CREATOR ---
  const handleQuizFormSubmit = async (e) => {
    e.preventDefault();
    const cleanQuestions = quizQuestions.filter(
      (q) => q.question.trim() && q.options.every((o) => o.trim())
    );
    if (!quizTitle.trim() || cleanQuestions.length === 0) {
      notify('Add a quiz title and fill all question options', 'error');
      return;
    }
    await handleCreateQuiz({
      title: quizTitle.trim(),
      category: quizExam,
      reward: Math.max(10, Number(quizReward) || 50),
      questions: cleanQuestions.map((q) => ({
        question: q.question.trim(),
        options: q.options.map((o) => o.trim()),
        answer: Number(q.answer) || 0,
      })),
    });
    setQuizTitle('');
    setQuizQuestions([{ question: '', options: ['', '', '', ''], answer: 0 }]);
    setModals((p) => ({ ...p, createQuiz: false }));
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
    setModals((p) => ({ ...p, purchaseContent: false, viewNote: item }));
    setPurchaseItem(null);
  };

  const handleUpiVerificationSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const utr = String(formData.get('utr') || '').trim();
    if (!/^\d{12}$/.test(utr)) {
      notify('Enter a valid 12-digit UTR / UPI reference number', 'error');
      return;
    }
    setIsVerifyingUpi(true);

    let verifiedLive = false;
    if (upiSettings?.payoutApiUrl) {
      try {
        const res = await fetch(upiSettings.payoutApiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'verify_deposit',
            uid: user.uid,
            utr,
            amountInr: upiPaymentDetail.amount,
            type: upiPaymentDetail.type,
          }),
        });
        const data = await res.json().catch(() => ({}));
        verifiedLive = Boolean(res.ok && data.verified);
      } catch {
        verifiedLive = false;
      }
    }

    setTimeout(() => {
      setIsVerifyingUpi(false);
      if (upiPaymentDetail.type === 'content') {
        const item = upiPaymentDetail.item;
        updateProfile({
          purchasedContent: [...(userData.purchasedContent || []), item.id],
          transactions: [
            {
              id: `dep_${Date.now()}`,
              type: 'Content Purchase',
              amount: upiPaymentDetail.amount,
              inrAmount: upiPaymentDetail.amount,
              upi: `UTR ${utr}`,
              status: verifiedLive ? 'Verified' : 'Recorded',
              timestamp: Date.now(),
            },
            ...(userData.transactions || []),
          ],
        });
        notify(verifiedLive ? 'Payment verified by server! Unlocked.' : `UTR ${utr} recorded. Content unlocked.`);
        setUpiPaymentDetail(null);
        setModals((p) => ({ ...p, upiPayment: false, viewNote: item }));
      } else {
        const newTx = {
          id: `tx_topup_${Date.now()}`,
          amount: upiPaymentDetail.emdReward,
          inrAmount: upiPaymentDetail.amount,
          type: 'Top-up Credit',
          timestamp: Date.now(),
          status: verifiedLive ? 'Verified' : 'Pending Verification',
          upi: `UTR ${utr}`,
        };
        updateProfile({
          balance: increment(upiPaymentDetail.emdReward),
          transactions: [newTx, ...(userData.transactions || [])],
        });
        notify(
          verifiedLive
            ? `Payment verified! +${upiPaymentDetail.emdReward.toLocaleString()} EMD credited.`
            : `UTR ${utr} submitted (+${upiPaymentDetail.emdReward.toLocaleString()} EMD logged).`
        );
        setUpiPaymentDetail(null);
        setModals((p) => ({ ...p, upiPayment: false, wallet: true }));
      }
    }, 600);
  };

  // --- CLOUD CONFIG ---
  const handleSaveFirebaseConfig = (e) => {
    e.preventDefault();
    try {
      saveFirebaseConfigFromText(firebaseJsonInput);
      setFirebaseError('');
      notify('Firebase config saved! Reloading into live Cloud Sync…');
      setTimeout(() => window.location.reload(), 600);
    } catch (err) {
      setFirebaseError(err.message || 'Invalid JSON config');
    }
  };

  const handleDisconnectFirebase = () => {
    clearSavedFirebaseConfig();
    notify('Disconnected cloud config. Reloading…', 'info');
    setTimeout(() => window.location.reload(), 500);
  };

  const handleUploadFormSubmit = async (e) => {
    e.preventDefault();
    await handleUpload(e, {
      type: uploadType,
      file: uploadFile,
      externalUrl: uploadUrl.trim(),
      isPremium: uploadIsPremium,
    });
    setUploadFile(null);
    setUploadUrl('');
    setUploadIsPremium(false);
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

  const ytPreviewId = extractYouTubeId(uploadUrl);

  return (
    <>
      {/* SEARCH MODAL */}
      <Modal
        open={modals.search}
        onClose={close}
        title="Search Live Library"
        subtitle="Find real notes, lectures, PYQs, subjects & authors"
        maxWidth="max-w-xl"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-transparent focus-within:border-indigo-400 focus-within:bg-white dark:focus-within:bg-slate-900 transition-all">
            <Search size={18} className="text-slate-400 shrink-0" />
            <input
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, exam, subject, year, author…"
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
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>

          <div className="space-y-2 pt-1">
            {searchResults.length > 0 ? (
              searchResults.map((n) => {
                const thumb = getMaterialThumbnail(n);
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      close();
                      handleSelectNote(n);
                    }}
                    className="w-full p-3 rounded-2xl border border-slate-100 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-500/50 hover:bg-slate-50 dark:hover:bg-slate-800/50 flex items-center gap-3.5 text-left transition-all"
                  >
                    {thumb ? (
                      <img src={thumb} alt={n.title} className="w-14 h-12 rounded-xl object-cover shrink-0 bg-slate-100 dark:bg-slate-800" />
                    ) : (
                      <div className="w-14 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0">
                        {n.type === 'LECTURE' ? <PlayCircle size={20} /> : n.type === 'PYQ' ? <FileCheck2 size={20} /> : n.type === 'PLAYLIST' ? <ListVideo size={20} /> : <FileText size={20} />}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{n.title}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {n.type || 'NOTE'} · {n.exam}{n.year ? ` (${n.year})` : ''} · by {n.authorName}
                      </p>
                    </div>
                    {n.isPremium && <Crown size={15} className="text-amber-500 shrink-0" />}
                  </button>
                );
              })
            ) : (
              <EmptyState
                icon={Search}
                title={notes.length === 0 ? 'No materials uploaded yet' : 'No matching materials'}
                description={
                  notes.length === 0
                    ? 'Upload a real study note, lecture, or PYQ paper to see it appear here.'
                    : `No real uploads matched "${searchQuery}".`
                }
              />
            )}
          </div>
        </div>
      </Modal>

      {/* REAL MATERIAL VIEWER */}
      <Modal
        open={Boolean(modals.viewNote)}
        onClose={close}
        title={`${modals.viewNote?.type || 'NOTE'} · ${modals.viewNote?.exam || ''}`}
        subtitle={
          modals.viewNote
            ? [modals.viewNote.subject, modals.viewNote.year, modals.viewNote.paperSet].filter(Boolean).join(' · ')
            : ''
        }
        maxWidth="max-w-3xl"
        headerRight={
          modals.viewNote && (
            <div className="flex items-center gap-1">
              {modals.viewNote.authorId === user?.uid && (
                <button
                  type="button"
                  onClick={() => {
                    const target = modals.viewNote;
                    close();
                    handleDeleteNote(target);
                  }}
                  aria-label="Delete upload"
                  className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
                >
                  <Trash2 size={17} />
                </button>
              )}
              <button
                type="button"
                onClick={() => handleCopyNoteLink(modals.viewNote)}
                aria-label="Share link"
                className="p-2 rounded-xl text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/15 transition-colors"
              >
                <Share2 size={17} />
              </button>
            </div>
          )
        }
        footer={
          modals.viewNote && (
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1 tabular-nums">
                  <Eye size={15} /> {modals.viewNote.views || 0}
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
                  {modals.viewNote.likes || 0}
                </button>
              </div>
              <button
                type="button"
                onClick={() => toggleSaveOffline(modals.viewNote.id)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-colors ${
                  userData.library?.includes(modals.viewNote.id)
                    ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50'
                }`}
              >
                <DownloadCloud size={15} />
                {userData.library?.includes(modals.viewNote.id) ? 'Saved Offline' : 'Bookmark'}
              </button>
            </div>
          )
        }
      >
        {modals.viewNote && (
          <div className="space-y-5">
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-slate-900 dark:text-white leading-tight">
              {modals.viewNote.title}
            </h2>

            <RealFileViewer item={modals.viewNote} notify={notify} />

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <Avatar src={modals.viewNote.authorAvatarUrl} seed={modals.viewNote.authorSeed || modals.viewNote.authorName} size="md" ring />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {modals.viewNote.authorName}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Uploaded {formatRelativeTime(modals.viewNote.timestamp)}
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

            {modals.viewNote.summary && (
              <div className="space-y-1.5">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Description</h4>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {modals.viewNote.summary}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* REAL MATERIAL UPLOAD MODAL */}
      <Modal
        open={modals.upload}
        onClose={close}
        title="Upload Real Study Material"
        subtitle="Notes, YouTube Lectures, PYQ Papers, or Playlists"
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleUploadFormSubmit} className="space-y-4">
          {/* Type Selector */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {MATERIAL_TYPES.map((mt) => {
              const active = uploadType === mt.id;
              return (
                <button
                  key={mt.id}
                  type="button"
                  onClick={() => setUploadType(mt.id)}
                  className={`py-2.5 px-2 rounded-xl border text-xs font-semibold transition-all ${
                    active
                      ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {mt.label}
                </button>
              );
            })}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Title *</label>
            <input
              name="title"
              required
              placeholder={
                uploadType === 'PYQ'
                  ? 'e.g. WBJEE Physics 2024 Question Paper + Key'
                  : uploadType === 'LECTURE'
                  ? 'e.g. Complete Graph Theory One-Shot Lecture'
                  : uploadType === 'PLAYLIST'
                  ? 'e.g. GATE CSE DBMS Full Playlist'
                  : 'e.g. Organic Chemistry Named Reactions PDF'
              }
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:border-indigo-500 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Exam *</label>
              <select
                name="exam"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:border-indigo-500 text-sm font-medium text-slate-900 dark:text-white"
              >
                {EXAMS_LIST.map((e) => (
                  <option key={e} value={e}>{e}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Subject *</label>
              <select
                name="subject"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:border-indigo-500 text-sm font-medium text-slate-900 dark:text-white"
              >
                {SUBJECTS_LIST.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          {/* PYQ Specific Fields */}
          {uploadType === 'PYQ' && (
            <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200/70 dark:border-emerald-500/20">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">Exam Year</label>
                <input
                  name="year"
                  type="number"
                  min="1995"
                  max="2030"
                  defaultValue="2025"
                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-500/30 text-sm font-semibold outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">Shift / Paper Set</label>
                <input
                  name="paperSet"
                  placeholder="e.g. Set A / Shift 1"
                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-500/30 text-sm outline-none"
                />
              </div>
            </div>
          )}

          {/* Real File Upload */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Attach Real File (PDF, Image, DOC, PPT, TXT)
            </label>
            <label className="flex flex-col items-center justify-center gap-1.5 p-4 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-indigo-400 bg-slate-50/70 dark:bg-slate-800/40 cursor-pointer transition-colors">
              <Upload size={20} className="text-indigo-500" />
              {uploadFile ? (
                <div className="text-center">
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-[320px]">
                    {uploadFile.name}
                  </p>
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400">
                    {formatFileSize(uploadFile.size)} · Ready to upload
                  </p>
                </div>
              ) : (
                <div className="text-center">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Click to choose a PDF, photo, or document
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {isFirebaseFallback ? 'Stored in browser IndexedDB locally' : 'Uploaded to Firebase Storage / Cloud'}
                  </p>
                </div>
              )}
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.ppt,.pptx,.txt,.md"
                onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>
            {uploadFile && (
              <button
                type="button"
                onClick={() => setUploadFile(null)}
                className="text-[11px] font-semibold text-rose-500 hover:underline"
              >
                Remove selected file
              </button>
            )}
          </div>

          {/* External Link (YouTube / Google Drive / Docs) */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {uploadType === 'LECTURE' || uploadType === 'PLAYLIST'
                ? 'YouTube Video / Playlist URL'
                : 'Or External Link (Google Drive, YouTube, GitHub)'}
            </label>
            <input
              name="externalUrl"
              type="url"
              value={uploadUrl}
              onChange={(e) => setUploadUrl(e.target.value)}
              placeholder="https://youtube.com/watch?v=... or https://drive.google.com/..."
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:border-indigo-500 text-sm text-slate-900 dark:text-white"
            />
            {ytPreviewId && (
              <div className="flex items-center gap-3 p-2 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200/70 dark:border-rose-500/20">
                <img
                  src={`https://img.youtube.com/vi/${ytPreviewId}/mqdefault.jpg`}
                  alt="YouTube preview"
                  className="w-20 h-12 rounded-lg object-cover shrink-0"
                />
                <p className="text-xs font-medium text-rose-700 dark:text-rose-300">
                  YouTube video detected — will embed playable lecture automatically!
                </p>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Description / Topics Covered</label>
            <textarea
              name="summary"
              rows={2}
              placeholder="Briefly describe the syllabus chapters, key formulas, or answer key notes…"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:border-indigo-500 text-sm text-slate-900 dark:text-white"
            />
          </div>

          {/* Access Pricing */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Mark as Premium (Paid)?</span>
            <button type="button" onClick={() => setUploadIsPremium((p) => !p)}>
              {uploadIsPremium ? (
                <ToggleRight size={30} className="text-amber-500" />
              ) : (
                <ToggleLeft size={30} className="text-slate-300" />
              )}
            </button>
          </div>

          {uploadIsPremium && (
            <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200/70 dark:border-amber-500/20">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-amber-800 dark:text-amber-300">Price (INR)</label>
                <input
                  name="priceInr"
                  type="number"
                  min="10"
                  defaultValue="29"
                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-amber-200 text-sm font-semibold outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-amber-800 dark:text-amber-300">Price (EMD)</label>
                <input
                  name="priceEmd"
                  type="number"
                  min="100"
                  defaultValue="1450"
                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-amber-200 text-sm font-semibold outline-none"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isUploading}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white text-sm font-semibold shadow-glow-brand flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-60"
          >
            {isUploading ? (
              <>
                <RotateCw size={16} className="animate-spin" /> Uploading…
              </>
            ) : (
              <>
                <Upload size={16} /> Publish Live (+10 EMD)
              </>
            )}
          </button>
        </form>
      </Modal>

      {/* CREATE REAL QUIZ MODAL */}
      <Modal
        open={modals.createQuiz}
        onClose={close}
        title="Create Real Practice Quiz"
        subtitle="Publish MCQs for your target exam"
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleQuizFormSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              value={quizTitle}
              onChange={(e) => setQuizTitle(e.target.value)}
              required
              placeholder="Quiz Title (e.g. GATE OS Scheduling)"
              className="sm:col-span-2 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm outline-none focus:border-indigo-500"
            />
            <select
              value={quizExam}
              onChange={(e) => setQuizExam(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm outline-none"
            >
              {EXAMS_LIST.map((ex) => (
                <option key={ex} value={ex}>{ex}</option>
              ))}
            </select>
          </div>

          <div className="space-y-3">
            {quizQuestions.map((q, qIdx) => (
              <div key={qIdx} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">Question {qIdx + 1}</span>
                  {quizQuestions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setQuizQuestions((prev) => prev.filter((_, i) => i !== qIdx))}
                      className="text-rose-500 text-xs font-semibold hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <input
                  value={q.question}
                  onChange={(e) => {
                    const copy = [...quizQuestions];
                    copy[qIdx] = { ...copy[qIdx], question: e.target.value };
                    setQuizQuestions(copy);
                  }}
                  required
                  placeholder="Enter question…"
                  className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm outline-none"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, oIdx) => (
                    <div key={oIdx} className="flex items-center gap-1.5">
                      <input
                        type="radio"
                        name={`answer_${qIdx}`}
                        checked={q.answer === oIdx}
                        onChange={() => {
                          const copy = [...quizQuestions];
                          copy[qIdx] = { ...copy[qIdx], answer: oIdx };
                          setQuizQuestions(copy);
                        }}
                        title="Mark as correct answer"
                        className="accent-emerald-600"
                      />
                      <input
                        value={opt}
                        onChange={(e) => {
                          const copy = [...quizQuestions];
                          const opts = [...copy[qIdx].options];
                          opts[oIdx] = e.target.value;
                          copy[qIdx] = { ...copy[qIdx], options: opts };
                          setQuizQuestions(copy);
                        }}
                        required
                        placeholder={`Option ${['A', 'B', 'C', 'D'][oIdx]}`}
                        className="flex-1 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs outline-none"
                      />
                    </div>
                  ))}
                </div>
                <p className="text-[10px] text-slate-400">Select the radio dot next to the correct answer.</p>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() =>
                setQuizQuestions((prev) => [...prev, { question: '', options: ['', '', '', ''], answer: 0 }])
              }
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1"
            >
              <Plus size={14} /> Add Question
            </button>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500">Reward EMD:</span>
              <input
                type="number"
                min="10"
                max="500"
                value={quizReward}
                onChange={(e) => setQuizReward(e.target.value)}
                className="w-20 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-center outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
          >
            Publish Quiz Live
          </button>
        </form>
      </Modal>

      {/* FIREBASE CLOUD SYNC SETUP MODAL */}
      <Modal
        open={modals.cloudSetup}
        onClose={close}
        title="Real-Time Cloud Sync (Firebase)"
        subtitle="Connect Firebase so real users, leaderboard, notes, lectures & PYQs sync across all devices"
        maxWidth="max-w-lg"
      >
        <div className="space-y-4">
          <div
            className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${
              !isFirebaseFallback
                ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-200'
                : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            <div className="flex items-center gap-2.5 text-xs font-semibold">
              <Cloud size={18} />
              <span>
                {!isFirebaseFallback
                  ? `Connected live to Firebase (${configSource})`
                  : 'Currently running in local browser + multi-tab sync mode'}
              </span>
            </div>
            {configSource === 'settings' && (
              <button
                type="button"
                onClick={handleDisconnectFirebase}
                className="text-xs font-semibold text-rose-600 hover:underline shrink-0"
              >
                Disconnect
              </button>
            )}
          </div>

          <ol className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 list-decimal list-inside leading-relaxed">
            <li>Create a free project at <b>console.firebase.google.com</b>.</li>
            <li>Enable <b>Authentication → Anonymous</b>, <b>Firestore Database</b>, and optionally <b>Storage</b>.</li>
            <li>Add a Web App and paste its JSON config below (or add <code className="text-[11px] bg-slate-100 dark:bg-slate-800 px-1 rounded">VITE_FIREBASE_*</code> secrets in GitHub for all visitors automatically).</li>
          </ol>

          <form onSubmit={handleSaveFirebaseConfig} className="space-y-3">
            <textarea
              value={firebaseJsonInput}
              onChange={(e) => setFirebaseJsonInput(e.target.value)}
              rows={6}
              required
              placeholder={`{\n  "apiKey": "AIza...",\n  "authDomain": "your-app.firebaseapp.com",\n  "projectId": "your-app",\n  "storageBucket": "your-app.appspot.com",\n  "messagingSenderId": "...",\n  "appId": "..."\n}`}
              className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[11px] text-slate-900 dark:text-white outline-none focus:border-indigo-500"
            />
            {firebaseError && <p className="text-xs text-rose-500 font-medium">{firebaseError}</p>}
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm"
            >
              Connect Firebase Cloud
            </button>
          </form>
        </div>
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
          <div className="rounded-2xl p-6 hero-mesh text-white relative overflow-hidden shadow-elevated">
            <div className="absolute inset-0 subtle-grid opacity-40" />
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
                  <Gem size={14} /> Available Balance
                </p>
                <div className="flex items-baseline gap-2 mt-1.5">
                  <h2 className="font-display font-extrabold text-4xl sm:text-5xl tabular-nums">
                    {Math.floor(userData.balance || 0).toLocaleString()}
                  </h2>
                  <span className="text-sm font-semibold text-indigo-200">EMD</span>
                </div>
                <p className="text-xs text-indigo-100/80 mt-2 inline-flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-full tabular-nums">
                  <Landmark size={13} /> Worth ₹{((userData.balance || 0) * 0.02).toFixed(2)} INR
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModals((p) => ({ ...p, wallet: false, withdraw: true }))}
                className="px-5 py-3 rounded-xl bg-white text-slate-900 hover:bg-indigo-50 text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg shrink-0"
              >
                <ArrowUpRight size={15} /> Withdraw
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Top-Up via UPI</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {TOP_UP_PACKS.map((pack) => (
                <button
                  key={pack.emd}
                  type="button"
                  onClick={() => triggerTopupPayment(pack)}
                  className={`p-4 rounded-2xl border text-left transition-all active:scale-95 ${
                    pack.featured
                      ? 'bg-indigo-50/70 dark:bg-indigo-500/10 border-indigo-300 dark:border-indigo-500/50 shadow-sm'
                      : 'bg-white dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 hover:border-indigo-300'
                  }`}
                >
                  <p className="font-display font-extrabold text-lg text-slate-900 dark:text-white tabular-nums">
                    +{pack.emd.toLocaleString()}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{pack.title}</p>
                  <p className="mt-2 text-sm font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">₹{pack.inr}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Transaction Ledger</h4>
            {userData.transactions && userData.transactions.length > 0 ? (
              <div className="space-y-2">
                {userData.transactions.map((tx) => {
                  const isCredit = tx.type === 'Top-up Credit' || tx.type === 'Refund';
                  const isPaid = tx.status === 'Completed' || tx.status === 'Paid' || tx.status === 'Verified';
                  const isRejected = tx.status === 'Rejected';
                  return (
                    <div
                      key={tx.id}
                      className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {tx.type === 'Top-up Credit'
                            ? `UPI Top-Up · ₹${tx.inrAmount || ''}`
                            : tx.type === 'Refund'
                            ? `Refund · ${tx.note || tx.upi}`
                            : tx.type === 'Content Purchase'
                            ? `Unlock · ₹${tx.inrAmount || tx.amount}`
                            : `UPI Payout · ${tx.upi}`}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                          {new Date(tx.timestamp).toLocaleString()}{tx.note ? ` · ${tx.note}` : ''}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className={`text-xs sm:text-sm font-bold tabular-nums ${isCredit ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
                          {tx.type === 'Content Purchase'
                            ? `₹${tx.amount}`
                            : `${isCredit ? '+' : '-'}${tx.amount.toLocaleString()} EMD`}
                        </p>
                        <span className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-md mt-0.5 ${
                          isPaid
                            ? 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : isRejected
                            ? 'bg-rose-100 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300'
                            : 'bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        }`}>
                          {tx.status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-slate-400 text-center py-6 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                No transactions yet.
              </p>
            )}
          </div>

          {/* Payout Requests Queue (Honest manual/API settlement control) */}
          {payoutRequests.length > 0 && (
            <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">UPI Payout Queue</h4>
                <span className="text-[10px] text-slate-400">{payoutRequests.filter((p) => p.status === 'Pending Review' || p.status === 'Processing').length} pending</span>
              </div>
              {payoutRequests.slice(0, 6).map((req) => {
                const isPending = req.status === 'Pending Review' || req.status === 'Processing';
                return (
                  <div key={req.id} className="p-3 rounded-xl bg-white dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 dark:text-white truncate">
                          @{req.username} → {req.upi}
                        </p>
                        <p className="text-[11px] text-slate-500 tabular-nums">
                          {req.amount.toLocaleString()} EMD · ₹{Number(req.inrAmount || req.amount * 0.02).toFixed(2)} INR
                        </p>
                      </div>
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold shrink-0 ${
                        req.status === 'Paid'
                          ? 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : req.status === 'Rejected'
                          ? 'bg-rose-100 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300'
                          : 'bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300'
                      }`}>
                        {req.status}
                      </span>
                    </div>
                    {isPending && (onSettlePayout || onRefundPayout) && (
                      <div className="flex items-center gap-2 pt-1">
                        {onSettlePayout && (
                          <button
                            type="button"
                            onClick={() => onSettlePayout(req)}
                            className="flex-1 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold"
                          >
                            Mark Paid (Enter UTR)
                          </button>
                        )}
                        {onRefundPayout && (
                          <button
                            type="button"
                            onClick={() => onRefundPayout(req)}
                            className="flex-1 py-1.5 rounded-lg border border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 text-[11px] font-semibold"
                          >
                            Reject & Refund
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Modal>

      {/* WITHDRAW */}
      <Modal
        open={modals.withdraw}
        onClose={close}
        title="Withdraw Emeralds"
        subtitle="Minimum 500 EMD (₹10.00 INR)"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleWithdrawSubmit} className="space-y-4">
          <input
            name="upi"
            required
            placeholder="yourname@okaxis"
            className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:border-indigo-500 text-sm font-medium text-slate-900 dark:text-white"
          />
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
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Available: {Math.floor(userData.balance || 0).toLocaleString()} EMD</span>
            {Number(withdrawAmount) > 0 && (
              <span className="font-semibold text-emerald-600 tabular-nums">≈ ₹{(Number(withdrawAmount) * 0.02).toFixed(2)} INR</span>
            )}
          </div>
          <div className="p-3 rounded-xl bg-amber-50/80 dark:bg-amber-500/10 border border-amber-200/70 dark:border-amber-500/20 text-[11px] text-amber-800 dark:text-amber-200 leading-relaxed flex items-start gap-2">
            <AlertCircle size={15} className="shrink-0 mt-0.5" />
            <span>
              {upiSettings?.payoutApiUrl
                ? 'Connected to your Payout Backend API for live bank disbursement.'
                : 'No bank payout API connected yet — requests are locked safely in Pending Review until settled via UPI (or connect RazorpayX / Cashfree API in Settings).'}
            </span>
          </div>
          <button type="submit" className="w-full py-3.5 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-sm font-semibold">
            Submit Withdrawal Request
          </button>
        </form>
      </Modal>

      {/* SPIN WHEEL */}
      <Modal
        open={modals.spin}
        onClose={close}
        title="Lucky Wheel"
        subtitle="Spin to win bonus Emeralds"
        maxWidth="max-w-md"
      >
        <div className="space-y-6 py-2 text-center">
          <SpinWheel rotation={spinRotation} isSpinning={isSpinning} />
          <p className="font-display font-bold text-lg text-slate-900 dark:text-white">
            {isSpinning ? 'Spinning…' : 'Try your luck!'}
          </p>
          <button
            type="button"
            onClick={onSpin}
            disabled={isSpinning}
            className={`w-full py-3.5 rounded-xl text-sm font-bold shadow-glow-brand ${
              isSpinning
                ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed shadow-none'
                : 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white'
            }`}
          >
            {isSpinning ? 'Good luck…' : 'Spin for Free'}
          </button>
        </div>
      </Modal>

      {/* NOTEBOOK */}
      <Modal
        open={modals.notebook}
        onClose={close}
        title="Formula Notebook"
        subtitle={`${userData.notebook?.length || 0} saved formulas`}
        maxWidth="max-w-2xl"
      >
        <div className="space-y-6">
          <form onSubmit={handleAddFormula} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input name="title" required placeholder="Formula name" className="sm:col-span-2 px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm outline-none" />
              <select name="category" className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm outline-none">
                <option value="Mathematics">Mathematics</option>
                <option value="Physics">Physics</option>
                <option value="Chemistry">Chemistry</option>
                <option value="Computer Science">Computer Science</option>
              </select>
            </div>
            <textarea name="content" required rows={2} placeholder="Write formula or definition…" className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-sm text-indigo-600 dark:text-indigo-300 outline-none" />
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center gap-1.5">
              <Plus size={14} /> Save Formula
            </button>
          </form>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {['All', 'Mathematics', 'Physics', 'Chemistry', 'Computer Science'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setNotebookFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                  notebookFilter === cat ? 'bg-slate-900 dark:bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {filteredNotebook.length > 0 ? (
            <div className="space-y-3">
              {filteredNotebook.map((f) => (
                <div key={f.id} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-md bg-teal-50 dark:bg-teal-500/15 text-teal-700 dark:text-teal-300 text-[11px] font-semibold">{f.category}</span>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => onCopy(f.content)} className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600"><Copy size={14} /></button>
                      <button type="button" onClick={() => handleDeleteFormula(f.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500"><Trash2 size={14} /></button>
                    </div>
                  </div>
                  <h4 className="font-display font-bold text-sm text-slate-900 dark:text-white">{f.title}</h4>
                  <pre className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 font-mono text-xs sm:text-sm text-indigo-700 dark:text-indigo-300 whitespace-pre-wrap">{f.content}</pre>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon={BookOpen} title="Notebook is empty" description="Add your real exam formulas and quick definitions above." />
          )}
        </div>
      </Modal>

      {/* PLANNER */}
      <Modal
        open={modals.planner}
        onClose={close}
        title="Study Planner"
        subtitle="Track real daily study targets"
        maxWidth="max-w-2xl"
      >
        <div className="space-y-6">
          <div className="rounded-2xl p-5 bg-gradient-to-br from-violet-600 to-indigo-600 text-white flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-indigo-100">Overall Completion</p>
              <h3 className="font-display font-extrabold text-2xl sm:text-3xl mt-0.5 tabular-nums">{plannerPct}% Complete</h3>
              <p className="text-xs text-indigo-100/80 mt-1">{plannerDone} of {plannerItems.length} targets completed</p>
            </div>
            <ProgressRing progress={plannerPct} size={68} stroke={6.5}>
              <span className="text-sm font-bold tabular-nums">{plannerPct}%</span>
            </ProgressRing>
          </div>

          <form onSubmit={handleAddTask} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800 space-y-3">
            <input name="title" required placeholder="Add a real study target…" className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm outline-none" />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select name="category" className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm outline-none">
                <option value="Syllabus">Syllabus</option>
                <option value="Revision">Revision</option>
                <option value="Mock Test">Mock Test</option>
                <option value="PYQ Practice">PYQ Practice</option>
              </select>
              <input type="date" name="targetDate" required className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm outline-none" />
              <button type="submit" className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5">
                <Plus size={14} /> Add Target
              </button>
            </div>
          </form>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {['All', 'Todo', 'In Progress', 'Completed'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setPlannerFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                  plannerFilter === st ? 'bg-slate-900 dark:bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {filteredPlanner.length > 0 ? (
            <div className="space-y-2.5">
              {filteredPlanner.map((t) => (
                <div key={t.id} className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => toggleTaskStatus(t.id)}
                      className={`mt-0.5 w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${
                        t.status === 'Completed'
                          ? 'bg-emerald-500 border-emerald-500 text-white'
                          : t.status === 'In Progress'
                          ? 'bg-amber-100 dark:bg-amber-500/20 border-amber-400 text-amber-600'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-400'
                      }`}
                    >
                      {t.status === 'Completed' ? <Check size={14} strokeWidth={3} /> : <Clock size={13} />}
                    </button>
                    <div className="min-w-0">
                      <p className={`text-sm font-semibold ${t.status === 'Completed' ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'}`}>{t.title}</p>
                      <div className="flex items-center gap-2 mt-1 flex-wrap text-[10px]">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold">{t.category}</span>
                        <span className="text-slate-400">Due {t.targetDate}</span>
                      </div>
                    </div>
                  </div>
                  <button type="button" onClick={() => handleDeleteTask(t.id)} className="p-2 text-slate-400 hover:text-rose-500 shrink-0"><Trash2 size={15} /></button>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState icon={Clock} title="No study targets yet" description="Add your first real target above." />
          )}
        </div>
      </Modal>

      {/* OFFLINE LIBRARY */}
      <Modal
        open={modals.library}
        onClose={close}
        title="Saved Library"
        subtitle={`${savedNotes.length} bookmarked materials`}
        maxWidth="max-w-2xl"
      >
        {savedNotes.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {savedNotes.map((item) => (
              <MaterialCard
                key={item.id}
                item={item}
                onView={(n) => {
                  close();
                  handleSelectNote(n);
                }}
                userData={userData}
                onToggleSave={toggleSaveOffline}
                onToggleLike={toggleLikeNote}
                onDelete={handleDeleteNote}
              />
            ))}
          </div>
        ) : (
          <EmptyState icon={DownloadCloud} title="No saved materials yet" description="Bookmark any note, lecture, or PYQ to keep it here." />
        )}
      </Modal>

      {/* NOTIFICATIONS */}
      <Modal
        open={modals.notifications}
        onClose={close}
        title="Notifications"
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
              className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1"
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
                className={`p-4 rounded-2xl border cursor-pointer ${
                  n.read
                    ? 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 opacity-75'
                    : 'bg-indigo-50/70 dark:bg-indigo-500/10 border-indigo-200/80 dark:border-indigo-500/30'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h4 className="font-semibold text-sm text-slate-900 dark:text-white">{n.title}</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{n.content}</p>
                    <p className="text-[11px] text-slate-400 mt-2">{formatRelativeTime(n.timestamp)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      updateProfile({ notifications: userData.notifications.filter((x) => x.id !== n.id) });
                    }}
                    className="p-1.5 text-slate-400 hover:text-rose-500 shrink-0"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState icon={Bell} title="All caught up!" description="No new alerts." />
        )}
      </Modal>

      {/* SETTINGS */}
      <Modal open={modals.settings} onClose={close} title="Settings" maxWidth="max-w-lg">
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-500 flex items-center justify-center">
                  {isDark ? <Moon size={18} /> : <Sun size={18} />}
                </div>
                <span className="text-sm font-semibold text-slate-900 dark:text-white">Dark Mode</span>
              </div>
              <button type="button" onClick={onToggleTheme}>
                {isDark ? <ToggleRight size={34} className="text-indigo-500" /> : <ToggleLeft size={34} className="text-slate-300" />}
              </button>
            </div>
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-500/15 text-rose-500 flex items-center justify-center">
                  <Bell size={18} />
                </div>
                <span className="text-sm font-semibold text-slate-900 dark:text-white">Push Alerts</span>
              </div>
              <button type="button" onClick={() => setPushEnabled(!pushEnabled)}>
                {pushEnabled ? <ToggleRight size={34} className="text-indigo-500" /> : <ToggleLeft size={34} className="text-slate-300" />}
              </button>
            </div>
            <button
              type="button"
              onClick={() => setModals((p) => ({ ...p, settings: false, cloudSetup: true }))}
              className="w-full p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-sky-50 dark:bg-sky-500/15 text-sky-500 flex items-center justify-center">
                  <Cloud size={18} />
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">Cloud Sync (Firebase)</p>
                  <p className="text-[11px] text-slate-500">{isFirebaseFallback ? 'Local mode — tap to connect' : 'Live cloud connected'}</p>
                </div>
              </div>
              <ChevronRight size={16} className="text-slate-300" />
            </button>
            <button
              type="button"
              onClick={() => setModals((p) => ({ ...p, settings: false, editProfile: true }))}
              className="w-full p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-500 flex items-center justify-center">
                  <UserCircle size={18} />
                </div>
                <span className="text-sm font-semibold text-slate-900 dark:text-white">Edit Profile</span>
              </div>
              <ChevronRight size={16} className="text-slate-300" />
            </button>
          </div>

          {/* Merchant UPI & Real Payout Backend Settings */}
          <div className="p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-3 bg-slate-50/60 dark:bg-slate-800/30">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Merchant UPI & Payout API
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                value={merchantUpiInput}
                onChange={(e) => setMerchantUpiInput(e.target.value)}
                placeholder="yourmerchant@okicici"
                className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs outline-none"
              />
              <input
                value={merchantNameInput}
                onChange={(e) => setMerchantNameInput(e.target.value)}
                placeholder="Merchant Name"
                className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs outline-none"
              />
            </div>
            <input
              value={payoutApiInput}
              onChange={(e) => setPayoutApiInput(e.target.value)}
              placeholder="Optional Payout Webhook URL (RazorpayX / Cloud Function)"
              className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs outline-none"
            />
            <button
              type="button"
              onClick={() => {
                onSaveUpiSettings?.({
                  merchantUpi: merchantUpiInput.trim() || 'studcrack@upi',
                  merchantName: merchantNameInput.trim() || 'Studcrack',
                  payoutApiUrl: payoutApiInput.trim(),
                });
              }}
              className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
            >
              Save UPI Settings
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              close();
              onLogout?.();
            }}
            className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center justify-center gap-2"
          >
            <LogOut size={15} /> Log Out Account
          </button>

          <button
            type="button"
            onClick={onResetDemo}
            className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold flex items-center justify-center gap-2"
          >
            <RefreshCw size={14} /> Clear Browser Cache
          </button>
        </div>
      </Modal>

      {/* REFERRAL */}
      <Modal open={modals.referral} onClose={close} title="Refer & Earn" subtitle="+25 EMD for both real users" maxWidth="max-w-md">
        <div className="space-y-5 text-center">
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-dashed border-indigo-300 flex items-center justify-between gap-2">
            <span className="font-display font-extrabold text-lg px-2 truncate">@{userData.username}</span>
            <button type="button" onClick={() => onCopy(userData.username)} className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold flex items-center gap-1.5">
              <Copy size={13} /> Copy
            </button>
          </div>
          <form onSubmit={handleRedeemReferral} className="space-y-2.5 text-left">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Redeem a classmate's handle</label>
            <div className="flex gap-2">
              <input name="refCode" required placeholder="username" className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm outline-none" />
              <button type="submit" className="px-5 rounded-xl bg-slate-900 dark:bg-emerald-600 text-white text-xs font-semibold">Claim</button>
            </div>
            {userData.redeemedReferralCode && (
              <p className="text-xs text-emerald-600 font-medium">Redeemed: @{userData.redeemedReferralCode}</p>
            )}
          </form>
        </div>
      </Modal>

      {/* EDIT PROFILE */}
      <Modal open={modals.editProfile} onClose={close} title="Edit Profile" subtitle="Update your photo (Camera / Photos), name & theme" maxWidth="max-w-lg">
        <div className="space-y-5">
          <AvatarPicker
            avatarUrl={userData.avatarUrl}
            avatarSeed={userData.avatarSeed}
            onChangePhoto={(dataUrl) => {
              updateProfile({ avatarUrl: dataUrl || '' });
              notify(dataUrl ? 'Profile photo updated!' : 'Profile photo removed', dataUrl ? 'success' : 'info');
            }}
            onShuffleSeed={() => updateProfile({ avatarSeed: Math.random().toString(36).substring(2, 9) })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Display Name</label>
              <input value={userData.displayName || ''} onChange={(e) => updateProfile({ displayName: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm outline-none" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500">Username</label>
              <input value={userData.username || ''} onChange={(e) => updateProfile({ username: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '') })} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm outline-none" />
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {COVER_THEMES.map((g) => (
              <button
                key={g.val}
                type="button"
                onClick={() => updateProfile({ profileColor: g.val })}
                className={`h-16 rounded-2xl p-2.5 bg-gradient-to-br ${g.val} flex items-end justify-between border-2 ${
                  userData.profileColor === g.val ? 'border-slate-900 dark:border-white' : 'border-transparent opacity-80'
                }`}
              >
                <span className="text-[10px] font-semibold text-white bg-black/25 px-1.5 py-0.5 rounded">{g.name}</span>
                {userData.profileColor === g.val && <CheckCircle2 size={14} className="text-white" />}
              </button>
            ))}
          </div>
          <button type="button" onClick={close} className="w-full py-3 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-sm font-semibold">Done</button>
        </div>
      </Modal>

      {/* MANAGE COLLEGES & EXAMS */}
      <Modal open={modals.manageColleges} onClose={close} title="Select Campuses" maxWidth="max-w-md">
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {COLLEGES_LIST.map((c) => {
              const active = userData.colleges?.includes(c);
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => updateProfile({ colleges: active ? userData.colleges.filter((i) => i !== c) : [...(userData.colleges || []), c] })}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold border ${active ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'}`}
                >
                  {c}
                </button>
              );
            })}
          </div>
          <button type="button" onClick={close} className="w-full py-3 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-sm font-semibold">Save</button>
        </div>
      </Modal>

      <Modal open={modals.manageExams} onClose={close} title="Target Exams" maxWidth="max-w-md">
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {EXAMS_LIST.map((e) => {
              const active = userData.exams?.includes(e);
              return (
                <button
                  key={e}
                  type="button"
                  onClick={() => updateProfile({ exams: active ? userData.exams.filter((i) => i !== e) : [...(userData.exams || []), e] })}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold border ${active ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'}`}
                >
                  {e}
                </button>
              );
            })}
          </div>
          <button type="button" onClick={close} className="w-full py-3 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-sm font-semibold">Save</button>
        </div>
      </Modal>

      {/* SUPPORT GROUP */}
      <Modal open={modals.supportGroup} onClose={close} title="WhatsApp Study Hub" maxWidth="max-w-md">
        <div className="space-y-4 text-center py-2">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto"><MessageCircle size={32} /></div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Connect with fellow exam aspirants for discussions and PYQ updates.</p>
          <button type="button" onClick={() => window.open(WHATSAPP_COMMUNITY_LINK, '_blank', 'noopener,noreferrer')} className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center justify-center gap-2">
            Join WhatsApp Group <ExternalLink size={15} />
          </button>
        </div>
      </Modal>

      {/* AD REWARD */}
      {modals.ad && (
        <div className="fixed inset-0 z-[2200] bg-slate-950/95 backdrop-blur-xl flex flex-col items-center justify-center p-8 text-center text-white anim-fade-in">
          <div className="w-24 h-24 rounded-full border-4 border-white/15 flex items-center justify-center mb-6">
            <span className="font-display font-extrabold text-3xl tabular-nums">{adTimer}s</span>
          </div>
          <h3 className="font-display font-bold text-2xl">Study-Break Reward</h3>
          <p className="text-sm text-slate-400 mt-2">+25 EMD will be credited when the timer completes.</p>
          <div className="mt-8 w-full max-w-xs h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-1000 linear" style={{ width: `${((10 - adTimer) / 10) * 100}%` }} />
          </div>
        </div>
      )}

      {/* QUIZ PLAYER */}
      <Modal
        open={Boolean(activeQuiz)}
        onClose={resetQuizModal}
        title={activeQuiz?.title || 'Quiz'}
        subtitle={activeQuiz && !quizFinished ? `Question ${quizQuestionIndex + 1} of ${activeQuiz.questions.length} · +${activeQuiz.reward || 50} EMD` : 'Summary'}
        maxWidth="max-w-xl"
        footer={
          activeQuiz && (
            <div className="flex justify-end gap-2">
              {!quizFinished ? (
                <button
                  type="button"
                  onClick={handleQuizSubmit}
                  disabled={quizSelectedOption === null}
                  className={`px-6 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${quizSelectedOption === null ? 'bg-slate-200 dark:bg-slate-800 text-slate-400' : 'bg-indigo-600 text-white'}`}
                >
                  {quizQuestionIndex + 1 === activeQuiz.questions.length ? 'Finish Quiz' : 'Next'} <Send size={13} />
                </button>
              ) : (
                <>
                  {quizScore < activeQuiz.questions.length && (
                    <button type="button" onClick={retakeQuiz} className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold">Retake</button>
                  )}
                  <button type="button" onClick={resetQuizModal} className="px-6 py-2.5 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-xs font-semibold">Done</button>
                </>
              )}
            </div>
          )
        }
      >
        {activeQuiz && !quizFinished && (
          <div className="space-y-5">
            <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div className="h-full bg-indigo-600 transition-all" style={{ width: `${(quizQuestionIndex / activeQuiz.questions.length) * 100}%` }} />
            </div>
            <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">{activeQuiz.questions[quizQuestionIndex].question}</h3>
            <div className="space-y-2.5">
              {activeQuiz.questions[quizQuestionIndex].options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setQuizSelectedOption(idx)}
                  className={`w-full p-3.5 rounded-2xl border text-left flex items-center gap-3 ${quizSelectedOption === idx ? 'bg-indigo-50 dark:bg-indigo-500/15 border-indigo-500 text-indigo-800 dark:text-indigo-200' : 'bg-white dark:bg-slate-800/50 border-slate-200 dark:border-slate-700'}`}
                >
                  <span className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 ${quizSelectedOption === idx ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700'}`}>
                    {['A', 'B', 'C', 'D'][idx]}
                  </span>
                  <span className="text-sm font-medium">{opt}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        {activeQuiz && quizFinished && (
          <div className="text-center py-6 space-y-4">
            <div className="w-20 h-20 rounded-3xl mx-auto flex items-center justify-center bg-emerald-50 dark:bg-emerald-500/15 text-emerald-500"><Trophy size={40} /></div>
            <h3 className="font-display font-extrabold text-2xl">{quizScore === activeQuiz.questions.length ? 'Perfect Score!' : 'Good Effort!'}</h3>
            <p className="text-sm text-slate-500">Score: {quizScore} / {activeQuiz.questions.length}</p>
          </div>
        )}
      </Modal>

      {/* PREMIUM PURCHASE */}
      <Modal
        open={Boolean(modals.purchaseContent && purchaseItem)}
        onClose={() => {
          setPurchaseItem(null);
          setModals((p) => ({ ...p, purchaseContent: false }));
        }}
        title="Unlock Premium Material"
        maxWidth="max-w-md"
      >
        {purchaseItem && (
          <div className="space-y-4 text-center">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center mx-auto"><Crown size={28} /></div>
            <h3 className="font-display font-bold text-lg">{purchaseItem.title}</h3>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 space-y-2 text-sm">
              <div className="flex justify-between"><span>UPI</span><span className="font-bold">₹{purchaseItem.priceInr}</span></div>
              <div className="flex justify-between"><span>Emeralds</span><span className="font-bold text-amber-500">{purchaseItem.priceEmd} EMD</span></div>
            </div>
            <button type="button" onClick={() => triggerContentPayment(purchaseItem)} className="w-full py-3 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold flex items-center justify-center gap-2"><QrCode size={15} /> Pay via UPI QR</button>
            <button type="button" onClick={() => handlePurchaseWithEmd(purchaseItem)} className="w-full py-3 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center justify-center gap-2"><CreditCard size={15} /> Unlock with EMD</button>
          </div>
        )}
      </Modal>

      {/* UPI QR & DEEP LINK */}
      <Modal
        open={Boolean(modals.upiPayment && upiPaymentDetail)}
        onClose={() => setModals((p) => ({ ...p, upiPayment: false }))}
        title="UPI Checkout"
        subtitle="Scan QR or open GPay / PhonePe / Paytm directly"
        maxWidth="max-w-md"
      >
        {upiPaymentDetail && (() => {
          const pa = upiSettings?.merchantUpi || 'studcrack@upi';
          const pn = upiSettings?.merchantName || 'Studcrack';
          const am = Number(upiPaymentDetail.amount).toFixed(2);
          const tn = upiPaymentDetail.type === 'topup' ? 'Studcrack_EMD_Topup' : 'Studcrack_Unlock';
          const upiDeepLink = `upi://pay?pa=${encodeURIComponent(pa)}&pn=${encodeURIComponent(pn)}&am=${am}&cu=INR&tn=${encodeURIComponent(tn)}`;
          return (
            <div className="space-y-4 text-center">
              <div>
                <p className="font-display font-extrabold text-3xl tabular-nums">₹{am}</p>
                <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {upiPaymentDetail.type === 'topup'
                    ? `Credits +${upiPaymentDetail.emdReward.toLocaleString()} EMD`
                    : `Unlocks: ${upiPaymentDetail.item.title}`}
                </p>
              </div>
              <div className="w-44 h-44 mx-auto p-2 rounded-2xl bg-white border border-slate-200 shadow-inner">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(upiDeepLink)}`}
                  alt="UPI QR"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex items-center justify-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => onCopy(pa)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium"
                >
                  {pa} <Copy size={12} />
                </button>
                <a
                  href={upiDeepLink}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                >
                  <Smartphone size={13} /> Open UPI App
                </a>
              </div>
              <form onSubmit={handleUpiVerificationSubmit} className="space-y-3 text-left pt-2 border-t border-slate-100 dark:border-slate-800">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block">
                  Enter 12-Digit UTR / UPI Ref No. after paying
                </label>
                <input
                  name="utr"
                  required
                  pattern="\d{12}"
                  title="UTR must be exactly 12 numeric digits"
                  placeholder="12-digit UTR number"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-sm text-center tracking-widest outline-none"
                />
                <button type="submit" disabled={isVerifyingUpi} className="w-full py-3 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center justify-center gap-2">
                  {isVerifyingUpi ? <RotateCw size={14} className="animate-spin" /> : <ShieldCheck size={15} />}
                  {isVerifyingUpi ? 'Checking…' : 'Submit UTR & Confirm'}
                </button>
              </form>
            </div>
          );
        })()}
      </Modal>
    </>
  );
}
