import React, { useMemo, useState } from 'react';
import {
  Flame, Gem, Target, Sparkles, Upload, BookOpen,
  PlayCircle, FileText, FileCheck2, Trophy, Users,
  DownloadCloud, Gift, Plus, Cloud,
} from 'lucide-react';
import { FEED_CATEGORIES, EXAMS_LIST } from '../../data/seedData';
import { MaterialCard, QuizCard } from '../cards/ContentCards';
import { EmptyState, ProgressRing } from '../ui/Primitives';

const CATEGORY_TO_TYPE = {
  Notes: 'NOTE',
  Lectures: 'LECTURE',
  PYQs: 'PYQ',
  Playlists: 'PLAYLIST',
};

export function FeedView({
  notes,
  quizzes,
  category,
  setCategory,
  onViewNote,
  onStartQuiz,
  onDeleteNote,
  onDeleteQuiz,
  onToggleSave,
  onToggleLike,
  onOpenModal,
  onOpenUploadWithType,
  userData,
  onNavigate,
  isFallback,
}) {
  const [examFilter, setExamFilter] = useState('All');

  const planner = userData?.planner || [];
  const completedTasks = planner.filter((t) => t.status === 'Completed').length;
  const plannerPct = planner.length > 0 ? Math.round((completedTasks / planner.length) * 100) : 0;
  const streak = userData?.streak || 1;
  const balance = Math.floor(userData?.balance || 0);
  const savedCount = userData?.library?.length || 0;
  const quizzesDone = userData?.completedQuizzes?.length || 0;

  const counts = useMemo(() => ({
    total: notes.length,
    notes: notes.filter((n) => (n.type || 'NOTE') === 'NOTE').length,
    lectures: notes.filter((n) => n.type === 'LECTURE').length,
    pyqs: notes.filter((n) => n.type === 'PYQ').length,
    playlists: notes.filter((n) => n.type === 'PLAYLIST').length,
  }), [notes]);

  const displayedMaterials = useMemo(() => {
    let list = notes;
    if (category === 'Following') {
      const followingUids = userData?.followingUids || [];
      list = list.filter((n) => followingUids.includes(n.authorId));
    } else if (CATEGORY_TO_TYPE[category]) {
      const targetType = CATEGORY_TO_TYPE[category];
      list = list.filter((n) => (n.type || 'NOTE') === targetType);
    }
    if (examFilter !== 'All') {
      list = list.filter((n) => n.exam === examFilter);
    }
    return list;
  }, [notes, category, examFilter, userData?.followingUids]);

  const displayedQuizzes = useMemo(() => {
    if (examFilter === 'All') return quizzes;
    return quizzes.filter((q) => q.category === examFilter);
  }, [quizzes, examFilter]);

  const greeting = useMemo(() => {
    const hr = new Date().getHours();
    if (hr < 12) return 'Good morning';
    if (hr < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  return (
    <div className="space-y-7 anim-fade-up">
      {/* Hero Banner */}
      <section className="hero-mesh relative rounded-3xl overflow-hidden p-6 sm:p-8 text-white shadow-elevated">
        <div className="absolute inset-0 subtle-grid pointer-events-none" />
        <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-cyan-400/20 blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-medium text-indigo-100">
              <Sparkles size={13} className="text-amber-300" />
              <span>{greeting}, {userData?.displayName?.split(' ')[0] || 'Scholar'}</span>
            </div>

            <h2 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl leading-[1.12] tracking-tight">
              Real notes, lectures & PYQs uploaded by real students.
            </h2>

            <p className="text-sm text-indigo-100/80 max-w-xl leading-relaxed">
              Zero dummy content. Upload actual PDFs, YouTube lectures, PYQ papers, and playlists — updates sync live in real time.
            </p>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onOpenUploadWithType('NOTE')}
                className="px-4 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-indigo-50 font-semibold text-xs sm:text-sm flex items-center gap-2 shadow-lg transition-all active:scale-95"
              >
                <Upload size={15} className="text-indigo-600" />
                <span>Upload Material</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenUploadWithType('PYQ')}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white font-semibold text-xs sm:text-sm flex items-center gap-2 transition-all active:scale-95"
              >
                <FileCheck2 size={15} />
                <span>Share PYQ</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenUploadWithType('LECTURE')}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white font-semibold text-xs sm:text-sm flex items-center gap-2 transition-all active:scale-95"
              >
                <PlayCircle size={15} />
                <span>Add Lecture</span>
              </button>
            </div>
          </div>

          {/* Live Stats Bento */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
              <div className="flex items-center justify-between text-indigo-100/80 text-xs mb-2">
                <span>Daily Streak</span>
                <Flame size={15} className="text-amber-300" />
              </div>
              <p className="font-display font-extrabold text-2xl tabular-nums">{streak}d</p>
              <p className="text-[11px] text-indigo-200/75 mt-0.5 tabular-nums">{counts.total} real uploads</p>
            </div>

            <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
              <div className="flex items-center justify-between text-indigo-100/80 text-xs mb-2">
                <span>Emeralds</span>
                <Gem size={15} className="text-emerald-300" />
              </div>
              <p className="font-display font-extrabold text-2xl tabular-nums">{balance.toLocaleString()}</p>
              <p className="text-[11px] text-emerald-200/85 mt-0.5 tabular-nums">≈ ₹{(balance * 0.02).toFixed(2)}</p>
            </div>

            <button
              type="button"
              onClick={() => onOpenModal('planner')}
              className="col-span-2 rounded-2xl bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/15 p-4 flex items-center justify-between transition-colors text-left"
            >
              <div>
                <p className="text-xs text-indigo-100/80">Study Planner Progress</p>
                <p className="font-display font-bold text-lg mt-0.5">
                  {planner.length > 0 ? `${completedTasks} of ${planner.length} done` : 'No targets yet — tap to add'}
                </p>
                <p className="text-[11px] text-indigo-200/75 mt-0.5 tabular-nums">
                  {quizzesDone} quizzes passed · {savedCount} saved offline
                </p>
              </div>
              <ProgressRing progress={plannerPct} size={56} stroke={5.5}>
                <span className="text-xs font-bold tabular-nums">{plannerPct}%</span>
              </ProgressRing>
            </button>
          </div>
        </div>
      </section>

      {/* Local Mode Notice Banner (if Firebase not configured yet) */}
      {isFallback && (
        <div className="rounded-2xl border border-indigo-200/80 dark:border-indigo-500/30 bg-indigo-50/70 dark:bg-indigo-500/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5">
              <Cloud size={18} />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                Syncing live across tabs on this device
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Connect your free Firebase project in Settings to share real users, leaderboard, notes, lectures, and PYQs across all devices worldwide.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenModal('cloudSetup')}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shrink-0 transition-colors"
          >
            Connect Firebase
          </button>
        </div>
      )}

      {/* Main Content + Right Rail */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-7 items-start">
        <div className="xl:col-span-8 space-y-5 min-w-0">
          {/* Category Segmented Tabs */}
          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-x-auto no-scrollbar">
            {FEED_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                    active
                      ? 'bg-slate-900 dark:bg-indigo-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Exam Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {['All', ...EXAMS_LIST].map((exam) => {
              const active = examFilter === exam;
              return (
                <button
                  key={exam}
                  type="button"
                  onClick={() => setExamFilter(exam)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-all ${
                    active
                      ? 'bg-indigo-50 dark:bg-indigo-500/20 border-indigo-300 dark:border-indigo-500/50 text-indigo-700 dark:text-indigo-300'
                      : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  {exam === 'All' ? 'All Exams' : exam}
                </button>
              );
            })}
          </div>

          {/* Quizzes Tab */}
          {category === 'Quizzes' ? (
            displayedQuizzes.length > 0 ? (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => onOpenModal('createQuiz')}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Plus size={14} /> Create Quiz
                  </button>
                </div>
                {displayedQuizzes.map((quiz) => (
                  <QuizCard
                    key={quiz.id}
                    quiz={quiz}
                    completed={userData?.completedQuizzes?.includes(quiz.id)}
                    onStart={onStartQuiz}
                    isAuthor={quiz.authorId === userData?.uid}
                    onDelete={onDeleteQuiz}
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Trophy}
                title="No quizzes published yet"
                description="Create a real practice quiz with MCQs for your target exam. Students earn Emeralds for scoring 100%!"
                action={
                  <button
                    type="button"
                    onClick={() => onOpenModal('createQuiz')}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-2 transition-colors"
                  >
                    <Plus size={15} /> Create First Quiz
                  </button>
                }
              />
            )
          ) : displayedMaterials.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {displayedMaterials.map((item) => (
                <MaterialCard
                  key={item.id}
                  item={item}
                  onView={onViewNote}
                  userData={userData}
                  onToggleSave={onToggleSave}
                  onToggleLike={onToggleLike}
                  onDelete={onDeleteNote}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={
                category === 'Lectures'
                  ? PlayCircle
                  : category === 'PYQs'
                  ? FileCheck2
                  : category === 'Following'
                  ? Users
                  : FileText
              }
              title={
                category === 'Following'
                  ? 'No posts from followed users yet'
                  : examFilter !== 'All'
                  ? `No ${category.toLowerCase()} for ${examFilter} yet`
                  : `No ${category === 'All' ? 'study materials' : category.toLowerCase()} uploaded yet`
              }
              description={
                category === 'Following'
                  ? 'Follow real contributors on their uploaded notes, lectures, or PYQs to see their latest posts here.'
                  : 'Be the first to upload a real PDF note, YouTube lecture, previous year question paper (PYQ), or playlist.'
              }
              action={
                <div className="flex flex-wrap gap-2 justify-center">
                  {examFilter !== 'All' && (
                    <button
                      type="button"
                      onClick={() => setExamFilter('All')}
                      className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold"
                    >
                      Clear exam filter
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onOpenUploadWithType(CATEGORY_TO_TYPE[category] || 'NOTE')}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-2 transition-colors"
                  >
                    <Upload size={14} /> Upload {category === 'PYQs' ? 'PYQ' : category === 'Lectures' ? 'Lecture' : category === 'Playlists' ? 'Playlist' : 'Material'}
                  </button>
                </div>
              }
            />
          )}
        </div>

        {/* Desktop Right Rail */}
        <aside className="hidden xl:flex xl:col-span-4 flex-col gap-5 sticky top-24">
          {/* Live Platform Counts */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-soft space-y-3">
            <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white">Live Library</h3>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { label: 'Study Notes', count: counts.notes, icon: FileText, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-500/15 dark:text-indigo-300', tab: 'Notes' },
                { label: 'Lectures', count: counts.lectures, icon: PlayCircle, color: 'text-rose-600 bg-rose-50 dark:bg-rose-500/15 dark:text-rose-300', tab: 'Lectures' },
                { label: 'PYQ Papers', count: counts.pyqs, icon: FileCheck2, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-500/15 dark:text-emerald-300', tab: 'PYQs' },
                { label: 'Quizzes', count: quizzes.length, icon: Trophy, color: 'text-amber-600 bg-amber-50 dark:bg-amber-500/15 dark:text-amber-300', tab: 'Quizzes' },
              ].map((stat) => (
                <button
                  key={stat.label}
                  type="button"
                  onClick={() => setCategory(stat.tab)}
                  className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-indigo-200 dark:hover:border-indigo-500/40 bg-slate-50/60 dark:bg-slate-800/40 text-left transition-all"
                >
                  <div className={`w-8 h-8 rounded-lg ${stat.color} flex items-center justify-center mb-2`}>
                    <stat.icon size={15} />
                  </div>
                  <p className="font-display font-extrabold text-xl text-slate-900 dark:text-white tabular-nums leading-none">
                    {stat.count}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{stat.label}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Quick Tools */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-soft space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white">Quick Study Tools</h3>
              <button
                type="button"
                onClick={() => onNavigate('hub')}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                See all
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { label: 'Notebook', sub: `${userData?.notebook?.length || 0} formulas`, icon: BookOpen, color: 'text-teal-600 bg-teal-50 dark:bg-teal-500/15 dark:text-teal-300', modal: 'notebook' },
                { label: 'Planner', sub: `${planner.length} targets`, icon: Target, color: 'text-purple-600 bg-purple-50 dark:bg-purple-500/15 dark:text-purple-300', modal: 'planner' },
                { label: 'Offline', sub: `${savedCount} saved`, icon: DownloadCloud, color: 'text-sky-600 bg-sky-50 dark:bg-sky-500/15 dark:text-sky-300', modal: 'library' },
                { label: 'Spin Wheel', sub: 'Earn EMD', icon: Gift, color: 'text-amber-600 bg-amber-50 dark:bg-amber-500/15 dark:text-amber-300', modal: 'spin' },
              ].map((item) => (
                <button
                  key={item.modal}
                  type="button"
                  onClick={() => onOpenModal(item.modal)}
                  className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-indigo-200 dark:hover:border-indigo-500/40 bg-slate-50/60 dark:bg-slate-800/40 text-left transition-all group"
                >
                  <div className={`w-8 h-8 rounded-lg ${item.color} flex items-center justify-center mb-2`}>
                    <item.icon size={16} />
                  </div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                    {item.label}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{item.sub}</p>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
