import React, { useMemo } from 'react';
import { Search, TrendingUp, ArrowUpRight, Flame, Upload, Users, FileCheck2 } from 'lucide-react';
import { EXAMS_LIST } from '../../data/seedData';
import { MaterialCard } from '../cards/ContentCards';
import { Avatar, EmptyState } from '../ui/Primitives';

export function DiscoverView({
  notes,
  profiles,
  userData,
  onSearchTag,
  onViewNote,
  onDeleteNote,
  onToggleSave,
  onToggleLike,
  onNavigate,
  onOpenUpload,
}) {
  const topScholars = useMemo(
    () =>
      [...profiles]
        .sort((a, b) => (b.balance || 0) - (a.balance || 0) || (b.uploads || 0) - (a.uploads || 0))
        .slice(0, 5),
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
      {/* Search Hero */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-soft dot-pattern relative overflow-hidden">
        <div className="max-w-2xl space-y-4 relative z-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-xs font-semibold">
            <TrendingUp size={13} /> Real-Time Library
          </span>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">
            Search real notes, lectures, PYQs & contributors.
          </h2>
          <button
            type="button"
            onClick={() => onSearchTag('')}
            className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500 text-left transition-all shadow-sm"
          >
            <Search size={19} className="text-indigo-500 shrink-0" />
            <span className="text-sm text-slate-500 dark:text-slate-400 font-medium">
              Search by title, subject, exam, year, or author…
            </span>
          </button>
        </div>
      </section>

      {/* Exam Targets with Live Counts */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">Browse by Exam</h3>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">{notes.length} total uploads</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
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
            const count = examCounts[tag] || 0;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => onSearchTag(tag)}
                className="group p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-soft hover:shadow-elevated hover:-translate-y-0.5 transition-all text-left flex items-center justify-between"
              >
                <div className="min-w-0">
                  <div className={`w-2.5 h-2.5 rounded-full bg-gradient-to-br ${palettes[i % palettes.length]} mb-2`} />
                  <p className="font-display font-bold text-sm text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 truncate">
                    #{tag}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                    {count} {count === 1 ? 'upload' : 'uploads'}
                  </p>
                </div>
                <ArrowUpRight size={16} className="text-slate-300 group-hover:text-indigo-500 transition-colors shrink-0" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Real Contributors Strip */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">Active Members</h3>
          <button
            type="button"
            onClick={() => onNavigate('ranking')}
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Full leaderboard →
          </button>
        </div>

        {topScholars.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {topScholars.map((s, idx) => (
              <div
                key={s.uid}
                onClick={() => onSearchTag(s.displayName || s.username)}
                className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-soft hover:shadow-elevated transition-all text-center cursor-pointer flex flex-col items-center"
              >
                <div className="relative mb-2.5">
                  <Avatar src={s.avatarUrl} seed={s.avatarSeed || s.username} size="lg" ring />
                  <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-slate-900 dark:bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white dark:ring-slate-900">
                    #{idx + 1}
                  </span>
                </div>
                <p className="font-display font-bold text-sm text-slate-900 dark:text-white truncate max-w-full">
                  {s.displayName || s.username}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">@{s.username}</p>
                <p className="mt-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold tabular-nums">
                  {Math.floor(s.balance || 0)} EMD
                </p>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Users}
            title="No members yet"
            description="Complete your profile setup or connect Firebase Cloud to sync real members live."
          />
        )}
      </section>

      {/* Latest Uploads */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white flex items-center gap-2">
            <Flame size={18} className="text-orange-500" /> Recently Uploaded
          </h3>
        </div>
        {notes.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {notes.slice(0, 9).map((item) => (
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
            icon={FileCheck2}
            title="Library is fresh & empty"
            description="Upload your first real study note, YouTube lecture, PYQ paper, or playlist to populate the live library."
            action={
              <button
                type="button"
                onClick={onOpenUpload}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-2"
              >
                <Upload size={14} /> Upload First Material
              </button>
            }
          />
        )}
      </section>
    </div>
  );
}
