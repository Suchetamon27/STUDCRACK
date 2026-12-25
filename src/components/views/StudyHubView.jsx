import React from 'react';
import {
  BookOpen, Target, DownloadCloud, Wallet, Users, Gift,
  PlayCircle, MessageCircle, ArrowRight, Flame, Gem, CheckCircle2, Plus, Trophy,
} from 'lucide-react';
import { ProgressRing, EmptyState } from '../ui/Primitives';
import { QuizCard } from '../cards/ContentCards';

export function StudyHubView({
  userData,
  quizzes,
  onOpenModal,
  onWatchAd,
  adTimer,
  onStartQuiz,
  onDeleteQuiz,
}) {
  const notebookCount = userData?.notebook?.length || 0;
  const planner = userData?.planner || [];
  const completedTasks = planner.filter((t) => t.status === 'Completed').length;
  const plannerPct = planner.length > 0 ? Math.round((completedTasks / planner.length) * 100) : 0;
  const libraryCount = userData?.library?.length || 0;
  const balance = Math.floor(userData?.balance || 0);

  const tools = [
    {
      id: 'notebook',
      title: 'Formula Notebook',
      description: 'Store your real cheat formulas, definitions, and theorems by subject.',
      meta: `${notebookCount} saved`,
      icon: BookOpen,
      gradient: 'from-teal-500 to-emerald-600',
      action: () => onOpenModal('notebook'),
    },
    {
      id: 'planner',
      title: 'Study Planner',
      description: 'Schedule revision goals, mock tests, and track completion progress.',
      meta: `${completedTasks}/${planner.length} done`,
      icon: Target,
      gradient: 'from-violet-600 to-indigo-600',
      action: () => onOpenModal('planner'),
    },
    {
      id: 'library',
      title: 'Offline Library',
      description: 'Access your bookmarked notes, lectures, and PYQs anytime.',
      meta: `${libraryCount} saved`,
      icon: DownloadCloud,
      gradient: 'from-sky-500 to-blue-600',
      action: () => onOpenModal('library'),
    },
    {
      id: 'wallet',
      title: 'Emerald Wallet',
      description: 'Track earned Emeralds from real uploads, quizzes, streaks, or UPI.',
      meta: `${balance.toLocaleString()} EMD`,
      icon: Wallet,
      gradient: 'from-slate-800 to-slate-950 dark:from-indigo-600 dark:to-blue-700',
      action: () => onOpenModal('wallet'),
    },
  ];

  const rewards = [
    {
      title: 'Lucky Spin Wheel',
      subtitle: 'Spin to win up to 10 EMD bonus credits.',
      cta: 'Spin Now',
      icon: Gift,
      color: 'text-amber-600 bg-amber-50 dark:bg-amber-500/15 dark:text-amber-300',
      onClick: () => onOpenModal('spin'),
    },
    {
      title: 'Study-Break Ad Reward',
      subtitle: 'Watch a 10-second break screen to earn +25 EMD.',
      cta: adTimer > 0 ? `Wait ${adTimer}s` : 'Claim +25 EMD',
      icon: PlayCircle,
      color: 'text-rose-600 bg-rose-50 dark:bg-rose-500/15 dark:text-rose-300',
      onClick: onWatchAd,
    },
    {
      title: 'Refer & Earn',
      subtitle: 'Share your invite handle for +25 EMD each.',
      cta: 'Invite Friends',
      icon: Users,
      color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-500/15 dark:text-indigo-300',
      onClick: () => onOpenModal('referral'),
    },
    {
      title: 'WhatsApp Study Hub',
      subtitle: 'Connect with real exam aspirants.',
      cta: 'Open Group',
      icon: MessageCircle,
      color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-500/15 dark:text-emerald-300',
      onClick: () => onOpenModal('supportGroup'),
    },
  ];

  return (
    <div className="space-y-8 anim-fade-up">
      {/* Live Summary Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-soft flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Task Completion</p>
            <p className="font-display font-extrabold text-2xl text-slate-900 dark:text-white mt-0.5 tabular-nums">
              {plannerPct}%
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">{completedTasks} completed targets</p>
          </div>
          <ProgressRing
            progress={plannerPct}
            size={56}
            stroke={6}
            trackColor="rgba(148,163,184,0.2)"
            barColor="#6366f1"
          >
            <CheckCircle2 size={18} className="text-indigo-500" />
          </ProgressRing>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-soft flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Active Streak</p>
            <p className="font-display font-extrabold text-2xl text-slate-900 dark:text-white mt-0.5 tabular-nums">
              {userData?.streak || 1} Days
            </p>
            <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-0.5 font-medium">
              +{((userData?.streak || 1) + 1) * 10} EMD tomorrow
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-500/15 text-amber-500 flex items-center justify-center">
            <Flame size={24} />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-soft flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Wallet Value</p>
            <p className="font-display font-extrabold text-2xl text-slate-900 dark:text-white mt-0.5 tabular-nums">
              ₹{(balance * 0.02).toFixed(2)}
            </p>
            <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-0.5 font-medium tabular-nums">
              {balance.toLocaleString()} EMD available
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-500 flex items-center justify-center">
            <Gem size={24} />
          </div>
        </div>
      </section>

      {/* Core Workspace Tools */}
      <section className="space-y-4">
        <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">Core Study Tools</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {tools.map(({ id, title, description, meta, icon: Icon, gradient, action }) => (
            <button
              key={id}
              type="button"
              onClick={action}
              className={`group relative rounded-2xl p-6 text-left text-white bg-gradient-to-br ${gradient} shadow-elevated hover:-translate-y-0.5 transition-all overflow-hidden`}
            >
              <Icon size={110} className="absolute -right-6 -bottom-6 opacity-10 group-hover:scale-110 transition-transform duration-500" />
              <div className="relative z-10 flex flex-col h-full">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-11 h-11 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                    <Icon size={22} />
                  </div>
                  <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold tabular-nums">
                    {meta}
                  </span>
                </div>
                <h4 className="font-display font-bold text-xl">{title}</h4>
                <p className="text-xs sm:text-sm text-white/85 mt-1.5 leading-relaxed max-w-sm">
                  {description}
                </p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold group-hover:gap-2.5 transition-all">
                  Open tool <ArrowRight size={14} />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Rewards & Community */}
      <section className="space-y-4">
        <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">Earn & Connect</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {rewards.map((r) => (
            <div
              key={r.title}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-soft flex flex-col"
            >
              <div className={`w-11 h-11 rounded-xl ${r.color} flex items-center justify-center mb-3.5`}>
                <r.icon size={21} />
              </div>
              <h4 className="font-display font-bold text-sm text-slate-900 dark:text-white">{r.title}</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed flex-1">
                {r.subtitle}
              </p>
              <button
                type="button"
                onClick={r.onClick}
                className="mt-4 w-full py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-600 dark:hover:bg-indigo-600 text-slate-800 dark:text-slate-200 hover:text-white text-xs font-semibold transition-colors"
              >
                {r.cta}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Community Quizzes */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">Community Quizzes</h3>
          <button
            type="button"
            onClick={() => onOpenModal('createQuiz')}
            className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Plus size={14} /> Create Quiz
          </button>
        </div>

        {quizzes.length > 0 ? (
          <div className="space-y-3">
            {quizzes.map((q) => (
              <QuizCard
                key={q.id}
                quiz={q}
                completed={userData?.completedQuizzes?.includes(q.id)}
                onStart={onStartQuiz}
                isAuthor={q.authorId === userData?.uid}
                onDelete={onDeleteQuiz}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Trophy}
            title="No quizzes created yet"
            description="Create real MCQ practice quizzes from your exam syllabus and challenge your study group."
            action={
              <button
                type="button"
                onClick={() => onOpenModal('createQuiz')}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Plus size={14} /> Create First Quiz
              </button>
            }
          />
        )}
      </section>
    </div>
  );
}
