import React, { useMemo, useState } from 'react';
import {
  Flame, Gem, Target, Sparkles, ArrowRight, BookOpen,
  PlayCircle, FileText, Trophy, Users, DownloadCloud, Gift,
} from 'lucide-react';
import { FEED_CATEGORIES, EXAMS_LIST, COURSES_DATA, PLAYLISTS_DATA, QUIZZES_DATA } from '../../data/seedData';
import { NoteCard, CourseCard, PlaylistCard, QuizCard } from '../cards/ContentCards';
import { EmptyState, ProgressRing } from '../ui/Primitives';

export function FeedView({
  notes,
  category,
  setCategory,
  onViewNote,
  onSelectCourse,
  onSelectPlaylist,
  onStartQuiz,
  onToggleSave,
  onToggleLike,
  onOpenModal,
  userData,
  onNavigate,
}) {
  const [examFilter, setExamFilter] = useState('All');

  const planner = userData?.planner || [];
  const completedTasks = planner.filter((t) => t.status === 'Completed').length;
  const plannerPct = planner.length > 0 ? Math.round((completedTasks / planner.length) * 100) : 0;
  const streak = userData?.streak || 1;
  const balance = Math.floor(userData?.balance || 0);
  const savedCount = userData?.library?.length || 0;
  const quizzesDone = userData?.completedQuizzes?.length || 0;

  const displayedNotes = useMemo(() => {
    let list = notes;
    if (category === 'Following') {
      const followingUids = userData?.followingUids || [];
      list = list.filter((n) => followingUids.includes(n.authorId));
    }
    if (examFilter !== 'All') {
      list = list.filter((n) => n.exam === examFilter);
    }
    return list;
  }, [notes, category, examFilter, userData?.followingUids]);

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
              Your focused workspace for cracking top exams.
            </h2>

            <p className="text-sm text-indigo-100/80 max-w-xl leading-relaxed">
              Access peer-verified notes, structured courses, and quick quizzes. Maintain your streak daily to earn Emerald rewards.
            </p>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setCategory('Quizzes')}
                className="px-4 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-indigo-50 font-semibold text-xs sm:text-sm flex items-center gap-2 shadow-lg transition-all active:scale-95"
              >
                <Trophy size={15} className="text-indigo-600" />
                <span>Take a Quiz</span>
                <ArrowRight size={14} />
              </button>
              <button
                type="button"
                onClick={() => onOpenModal('planner')}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white font-semibold text-xs sm:text-sm flex items-center gap-2 transition-all active:scale-95"
              >
                <Target size={15} />
                <span>Study Planner</span>
              </button>
            </div>
          </div>

          {/* Stats Bento inside Hero */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4">
              <div className="flex items-center justify-between text-indigo-100/80 text-xs mb-2">
                <span>Daily Streak</span>
                <Flame size={15} className="text-amber-300" />
              </div>
              <p className="font-display font-extrabold text-2xl tabular-nums">{streak}d</p>
              <p className="text-[11px] text-indigo-200/75 mt-0.5">Keep it going!</p>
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
                  {planner.length > 0 ? `${completedTasks} of ${planner.length} done` : 'Plan your first target'}
                </p>
                <p className="text-[11px] text-indigo-200/75 mt-0.5">
                  {quizzesDone}/{QUIZZES_DATA.length} quizzes mastered · {savedCount} saved offline
                </p>
              </div>
              <ProgressRing progress={plannerPct} size={56} stroke={5.5}>
                <span className="text-xs font-bold tabular-nums">{plannerPct}%</span>
              </ProgressRing>
            </button>
          </div>
        </div>
      </section>

      {/* Main Content + Right Rail */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-7 items-start">
        <div className="xl:col-span-8 space-y-5 min-w-0">
          {/* Category Segmented Tabs */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-x-auto no-scrollbar">
              {FEED_CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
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
          </div>

          {/* Exam Filter Pills (shown on Notes / Following) */}
          {(category === 'Notes' || category === 'Following') && (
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
          )}

          {/* Category Views */}
          {category === 'Notes' && (
            displayedNotes.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {displayedNotes.map((note) => (
                  <NoteCard
                    key={note.id}
                    note={note}
                    onView={onViewNote}
                    userData={userData}
                    onToggleSave={onToggleSave}
                    onToggleLike={onToggleLike}
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={FileText}
                title={`No notes for ${examFilter}`}
                description="Try switching to another exam filter or upload your own study sheet to earn respect from peers."
                action={
                  <button
                    type="button"
                    onClick={() => setExamFilter('All')}
                    className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors"
                  >
                    Show all exams
                  </button>
                }
              />
            )
          )}

          {category === 'Courses' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {COURSES_DATA.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  onSelect={onSelectCourse}
                  userData={userData}
                />
              ))}
            </div>
          )}

          {category === 'Playlists' && (
            <div className="grid grid-cols-1 gap-4">
              {PLAYLISTS_DATA.map((pl) => (
                <PlaylistCard key={pl.id} playlist={pl} onSelect={onSelectPlaylist} />
              ))}
            </div>
          )}

          {category === 'Following' && (
            displayedNotes.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {displayedNotes.map((note) => (
                  <NoteCard
                    key={note.id}
                    note={note}
                    onView={onViewNote}
                    userData={userData}
                    onToggleSave={onToggleSave}
                    onToggleLike={onToggleLike}
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Users}
                title="Your following feed is quiet"
                description="Open any note from a scholar you enjoy and tap Follow to see their newest materials here."
                action={
                  <button
                    type="button"
                    onClick={() => setCategory('Notes')}
                    className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors"
                  >
                    Browse all notes
                  </button>
                }
              />
            )
          )}

          {category === 'Quizzes' && (
            <div className="space-y-4">
              {QUIZZES_DATA.map((quiz) => (
                <QuizCard
                  key={quiz.id}
                  quiz={quiz}
                  completed={userData?.completedQuizzes?.includes(quiz.id)}
                  onStart={onStartQuiz}
                />
              ))}
            </div>
          )}
        </div>

        {/* Desktop Right Rail */}
        <aside className="hidden xl:flex xl:col-span-4 flex-col gap-5 sticky top-24">
          {/* Quick Actions */}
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
                { label: 'Spin Wheel', sub: 'Free EMD', icon: Gift, color: 'text-amber-600 bg-amber-50 dark:bg-amber-500/15 dark:text-amber-300', modal: 'spin' },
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

          {/* Daily Reward Card */}
          <div className="rounded-2xl p-5 bg-gradient-to-br from-amber-500 via-orange-500 to-rose-500 text-white shadow-elevated relative overflow-hidden">
            <Sparkles className="absolute -right-4 -bottom-4 opacity-20" size={110} />
            <div className="relative z-10 space-y-3">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/20 text-[11px] font-semibold">
                Earn Free EMD
              </span>
              <h3 className="font-display font-bold text-lg leading-snug">
                Spin the Lucky Wheel or watch a short break ad
              </h3>
              <p className="text-xs text-white/85 leading-relaxed">
                Stack up to 25 EMD per ad break and use your balance to unlock premium notes or redeem via UPI.
              </p>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenModal('spin')}
                  className="flex-1 py-2 px-3 rounded-xl bg-white text-slate-900 font-semibold text-xs hover:bg-amber-50 transition-colors"
                >
                  Spin Wheel
                </button>
                <button
                  type="button"
                  onClick={() => onOpenModal('referral')}
                  className="flex-1 py-2 px-3 rounded-xl bg-black/20 hover:bg-black/30 text-white font-semibold text-xs transition-colors"
                >
                  Invite Friends
                </button>
              </div>
            </div>
          </div>

          {/* Featured Playlist */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-soft space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                <PlayCircle size={15} className="text-indigo-500" /> Up Next
              </h3>
              <button
                type="button"
                onClick={() => setCategory('Playlists')}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                All
              </button>
            </div>
            <button
              type="button"
              onClick={() => onSelectPlaylist(PLAYLISTS_DATA[0])}
              className="w-full text-left group"
            >
              <div className="aspect-video rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 mb-2.5 relative">
                <img
                  src={PLAYLISTS_DATA[0].image}
                  alt={PLAYLISTS_DATA[0].title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-slate-950/30 flex items-center justify-center">
                  <PlayCircle size={34} className="text-white drop-shadow-md group-hover:scale-110 transition-transform" />
                </div>
              </div>
              <p className="font-display font-bold text-sm text-slate-900 dark:text-white line-clamp-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                {PLAYLISTS_DATA[0].title}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {PLAYLISTS_DATA[0].count} videos • {PLAYLISTS_DATA[0].views} views
              </p>
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
