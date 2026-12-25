import React, { useMemo } from 'react';
import { Search, TrendingUp, Crown, ArrowUpRight, Flame } from 'lucide-react';
import { EXAMS_LIST, COURSES_DATA } from '../../data/seedData';
import { NoteCard, CourseCard } from '../cards/ContentCards';
import { Avatar } from '../ui/Primitives';

export function DiscoverView({
  notes,
  profiles,
  userData,
  onSearchTag,
  onViewNote,
  onSelectCourse,
  onToggleSave,
  onToggleLike,
  onNavigate,
}) {
  const premiumNotes = useMemo(() => notes.filter((n) => n.isPremium), [notes]);
  const topScholars = useMemo(
    () => [...profiles].sort((a, b) => b.balance - a.balance).slice(0, 5),
    [profiles]
  );

  const examCounts = useMemo(() => {
    const map = {};
    notes.forEach((n) => {
      map[n.exam] = (map[n.exam] || 0) + 1;
    });
    return map;
  }, [notes]);

  return (
    <div className="space-y-8 anim-fade-up">
      {/* Prominent Search Hero */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-soft dot-pattern relative overflow-hidden">
        <div className="max-w-2xl space-y-4 relative z-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-xs font-semibold">
            <TrendingUp size={13} /> Explore Library
          </span>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">
            Find the exact cheat sheet, course, or PYQ pack you need.
          </h2>
          <button
            type="button"
            onClick={() => onSearchTag('')}
            className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500 text-left transition-all shadow-sm"
          >
            <Search size={19} className="text-indigo-500 shrink-0" />
            <span className="text-sm text-slate-500 dark:text-slate-400 font-medium">
              Search by topic, exam (GATE, WBJEE, JEE), or author…
            </span>
          </button>
        </div>
      </section>

      {/* Trending Exam Targets */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">Trending Exam Targets</h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">Tap to filter</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {EXAMS_LIST.map((tag, i) => {
            const palettes = [
              'from-indigo-500 to-blue-600',
              'from-emerald-500 to-teal-600',
              'from-amber-500 to-orange-600',
              'from-rose-500 to-pink-600',
              'from-purple-500 to-indigo-600',
              'from-cyan-500 to-sky-600',
              'from-slate-700 to-slate-900',
              'from-fuchsia-500 to-purple-600',
            ];
            return (
              <button
                key={tag}
                type="button"
                onClick={() => onSearchTag(tag)}
                className="group p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-soft hover:shadow-elevated hover:-translate-y-0.5 transition-all text-left flex items-center justify-between"
              >
                <div>
                  <div className={`w-2.5 h-2.5 rounded-full bg-gradient-to-br ${palettes[i % palettes.length]} mb-2`} />
                  <p className="font-display font-bold text-sm text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                    #{tag}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                    {examCounts[tag] || 0} materials
                  </p>
                </div>
                <ArrowUpRight size={16} className="text-slate-300 group-hover:text-indigo-500 transition-colors" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Top Scholars Strip */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">Top Contributors</h3>
          <button
            type="button"
            onClick={() => onNavigate('ranking')}
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            View leaderboard →
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {topScholars.map((s, idx) => (
            <div
              key={s.uid}
              onClick={() => onSearchTag(s.displayName)}
              className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-soft hover:shadow-elevated transition-all text-center cursor-pointer flex flex-col items-center"
            >
              <div className="relative mb-2.5">
                <Avatar seed={s.avatarSeed || s.username} size="lg" ring />
                <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-slate-900 dark:bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white dark:ring-slate-900">
                  #{idx + 1}
                </span>
              </div>
              <p className="font-display font-bold text-sm text-slate-900 dark:text-white truncate max-w-full">
                {s.displayName || s.username}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">@{s.username}</p>
              <p className="mt-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold tabular-nums">
                {Math.floor(s.balance)} EMD
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Courses */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">Featured Courses</h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">{COURSES_DATA.length} curated</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {COURSES_DATA.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              onSelect={onSelectCourse}
              userData={userData}
            />
          ))}
        </div>
      </section>

      {/* Fresh Contributions */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
            <Flame size={18} className="text-orange-500" /> Fresh Notes & Guides
          </h3>
          {premiumNotes.length > 0 && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
              <Crown size={13} /> {premiumNotes.length} premium picks
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {notes.slice(0, 6).map((note) => (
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
      </section>
    </div>
  );
}
