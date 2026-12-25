import React, { useMemo } from 'react';
import {
  Sparkles, Share2, Edit3, Landmark, Plus, Target, BookOpen,
  DownloadCloud, Wallet, Users, Gift, MessageCircle, ChevronRight,
  Flame, Gem, LayoutGrid, FileText, FileCheck2, Crown, Settings,
  PlayCircle, Cloud, LogOut, Camera,
} from 'lucide-react';
import { Avatar, EmptyState } from '../ui/Primitives';
import { MaterialCard } from '../cards/ContentCards';

export function ProfileView({
  userData,
  notes,
  filter,
  setFilter,
  onModal,
  onWatchAd,
  adTimer,
  onCopy,
  onSelectNote,
  onDeleteNote,
  onToggleSave,
  onToggleLike,
  onLogout,
}) {
  const myMaterials = useMemo(
    () => notes.filter((n) => n.authorId === userData.uid),
    [notes, userData.uid]
  );

  const displayedContent = useMemo(() => {
    if (filter === 'Notes') return myMaterials.filter((n) => (n.type || 'NOTE') === 'NOTE');
    if (filter === 'Lectures') return myMaterials.filter((n) => n.type === 'LECTURE' || n.type === 'PLAYLIST');
    if (filter === 'PYQs') return myMaterials.filter((n) => n.type === 'PYQ');
    if (filter === 'Unlocked') return notes.filter((n) => userData?.purchasedContent?.includes(n.id));
    return myMaterials;
  }, [filter, myMaterials, notes, userData?.purchasedContent]);

  const filterTabs = [
    { id: 'All', label: 'All Uploads', icon: LayoutGrid },
    { id: 'Notes', label: 'Notes', icon: FileText },
    { id: 'Lectures', label: 'Lectures', icon: PlayCircle },
    { id: 'PYQs', label: 'PYQs', icon: FileCheck2 },
    { id: 'Unlocked', label: 'Unlocked', icon: Crown },
  ];

  const menuRows = [
    { icon: Wallet, label: 'Emerald Wallet', sub: 'Balance, ledger & UPI withdrawal', val: `${Math.floor(userData.balance || 0).toLocaleString()} EMD`, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-500/15 dark:text-emerald-300', onClick: () => onModal('wallet') },
    { icon: Cloud, label: 'Cloud Sync (Firebase)', sub: 'Sync real users & files across devices', color: 'text-sky-600 bg-sky-50 dark:bg-sky-500/15 dark:text-sky-300', onClick: () => onModal('cloudSetup') },
    { icon: Users, label: 'Refer & Earn', sub: 'Invite friends for +25 EMD each', color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-500/15 dark:text-indigo-300', onClick: () => onModal('referral') },
    { icon: Gift, label: 'Spin the Wheel', sub: 'Bonus Emerald rewards', color: 'text-amber-600 bg-amber-50 dark:bg-amber-500/15 dark:text-amber-300', onClick: () => onModal('spin') },
    { icon: PlayCircle, label: 'Watch Ad Reward', sub: adTimer > 0 ? `Available in ${adTimer}s` : 'Earn +25 EMD in 10 seconds', color: 'text-rose-600 bg-rose-50 dark:bg-rose-500/15 dark:text-rose-300', onClick: onWatchAd },
    { icon: MessageCircle, label: 'Support Group', sub: 'Official WhatsApp aspirant hub', color: 'text-green-600 bg-green-50 dark:bg-green-500/15 dark:text-green-300', onClick: () => onModal('supportGroup') },
  ];

  return (
    <div className="space-y-8 anim-fade-up">
      {/* Cover + Profile Header */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-soft overflow-hidden">
        <div className={`relative h-40 sm:h-48 bg-gradient-to-br ${userData.profileColor || 'from-indigo-600 via-blue-600 to-cyan-500'}`}>
          <div className="absolute inset-0 subtle-grid opacity-50" />
          <div className="absolute top-4 right-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => onModal('editProfile')}
              className="px-3.5 py-2 rounded-xl bg-black/25 hover:bg-black/40 backdrop-blur-md border border-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Sparkles size={13} /> Edit Profile
            </button>
            <button
              type="button"
              onClick={() => onModal('settings')}
              aria-label="Settings"
              className="p-2 rounded-xl bg-black/25 hover:bg-black/40 backdrop-blur-md border border-white/20 text-white transition-colors"
            >
              <Settings size={16} />
            </button>
          </div>
        </div>

        <div className="px-5 sm:px-8 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-14 sm:-mt-16 relative z-10">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4">
              <div className="relative rounded-full p-1 bg-white dark:bg-slate-900 shadow-xl self-start">
                <Avatar src={userData.avatarUrl} seed={userData.avatarSeed} size="2xl" />
                <button
                  type="button"
                  onClick={() => onModal('editProfile')}
                  title="Change profile photo"
                  aria-label="Change profile photo"
                  className="absolute bottom-1.5 right-1.5 w-9 h-9 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center shadow-lg ring-2 ring-white dark:ring-slate-900 transition-transform active:scale-90"
                >
                  <Camera size={16} />
                </button>
              </div>
              <div className="pb-1">
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">
                  {userData.displayName}
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">@{userData.username}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 pb-1">
              <button
                type="button"
                onClick={() => onModal('editProfile')}
                className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Edit3 size={14} /> Edit
              </button>
              <button
                type="button"
                onClick={() => onCopy(userData.username)}
                aria-label="Copy username"
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <Share2 size={16} />
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <LogOut size={14} /> Log Out
              </button>
            </div>
          </div>

          {/* Live Stats Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Uploads</p>
              <p className="font-display font-extrabold text-xl text-slate-900 dark:text-white tabular-nums">{myMaterials.length}</p>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Following</p>
              <p className="font-display font-extrabold text-xl text-slate-900 dark:text-white tabular-nums">{userData.followingUids?.length || 0}</p>
            </div>
            <div className="p-3 rounded-2xl bg-amber-50/80 dark:bg-amber-500/10">
              <p className="text-[11px] text-amber-700 dark:text-amber-300 flex items-center gap-1">
                <Flame size={12} /> Streak
              </p>
              <p className="font-display font-extrabold text-xl text-amber-600 dark:text-amber-400 tabular-nums">
                {userData.streak || 1} {(userData.streak || 1) === 1 ? 'day' : 'days'}
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-emerald-50/80 dark:bg-emerald-500/10">
              <p className="text-[11px] text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                <Gem size={12} /> Balance
              </p>
              <p className="font-display font-extrabold text-xl text-emerald-600 dark:text-emerald-400 tabular-nums">
                {Math.floor(userData.balance || 0).toLocaleString()}
              </p>
            </div>
          </div>

          {/* Colleges & Target Exams */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-6">
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Campuses</h4>
                <button
                  type="button"
                  onClick={() => onModal('manageColleges')}
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                >
                  <Plus size={13} /> Edit
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {(userData.colleges || []).length > 0 ? (
                  userData.colleges.map((c) => (
                    <span
                      key={c}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold"
                    >
                      <Landmark size={13} className="text-indigo-500" /> {c}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-400">No campus selected</span>
                )}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Target Exams</h4>
                <button
                  type="button"
                  onClick={() => onModal('manageExams')}
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                >
                  <Plus size={13} /> Edit
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {(userData.exams || []).length > 0 ? (
                  userData.exams.map((e) => (
                    <span
                      key={e}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-xs font-semibold"
                    >
                      <Target size={13} /> {e}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-400">No target exam selected</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Workspace & Rewards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 space-y-3">
          <h3 className="font-display font-bold text-base text-slate-900 dark:text-white px-1">Engagement</h3>
          <button
            type="button"
            onClick={() => onModal('notebook')}
            className="w-full p-4 rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white shadow-soft flex items-center justify-between hover:-translate-y-0.5 transition-all text-left"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center">
                <BookOpen size={21} />
              </div>
              <div>
                <p className="font-display font-bold text-sm">My Notebook</p>
                <p className="text-xs text-white/80">{userData.notebook?.length || 0} saved formulas</p>
              </div>
            </div>
            <ChevronRight size={18} className="opacity-70" />
          </button>

          <button
            type="button"
            onClick={() => onModal('planner')}
            className="w-full p-4 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-soft flex items-center justify-between hover:-translate-y-0.5 transition-all text-left"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center">
                <Target size={21} />
              </div>
              <div>
                <p className="font-display font-bold text-sm">Study Planner</p>
                <p className="text-xs text-white/80">{userData.planner?.length || 0} scheduled targets</p>
              </div>
            </div>
            <ChevronRight size={18} className="opacity-70" />
          </button>

          <button
            type="button"
            onClick={() => onModal('library')}
            className="w-full p-4 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-soft flex items-center justify-between hover:-translate-y-0.5 transition-all text-left"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center">
                <DownloadCloud size={21} />
              </div>
              <div>
                <p className="font-display font-bold text-sm">Offline Library</p>
                <p className="text-xs text-white/80">{userData.library?.length || 0} saved materials</p>
              </div>
            </div>
            <ChevronRight size={18} className="opacity-70" />
          </button>
        </section>

        <section className="lg:col-span-7 space-y-3">
          <h3 className="font-display font-bold text-base text-slate-900 dark:text-white px-1">Rewards, Cloud & Support</h3>
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-soft divide-y divide-slate-100 dark:divide-slate-800/80 overflow-hidden">
            {menuRows.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-left"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className={`w-10 h-10 rounded-xl ${item.color} flex items-center justify-center shrink-0`}>
                    <item.icon size={19} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-slate-900 dark:text-white truncate">{item.label}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{item.sub}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {item.val && (
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                      {item.val}
                    </span>
                  )}
                  <ChevronRight size={16} className="text-slate-300 dark:text-slate-600" />
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* User Content Section */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">Your Content</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {myMaterials.length} real {myMaterials.length === 1 ? 'upload' : 'uploads'}
            </p>
          </div>
          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-x-auto no-scrollbar">
            {filterTabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setFilter(id)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-all ${
                  filter === id
                    ? 'bg-slate-900 dark:bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon size={13} />
                {label}
              </button>
            ))}
          </div>
        </div>

        {displayedContent.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {displayedContent.map((item) => (
              <MaterialCard
                key={item.id}
                item={item}
                onView={onSelectNote}
                userData={userData}
                onToggleSave={onToggleSave}
                onToggleLike={onToggleLike}
                onDelete={onDeleteNote}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={FileText}
            title={filter === 'Unlocked' ? 'No unlocked materials yet' : 'No uploads here yet'}
            description="Upload real study notes, PDFs, YouTube lectures, or PYQ papers to share them live and track views."
            action={
              filter !== 'Unlocked' && (
                <button
                  type="button"
                  onClick={() => onModal('upload')}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Plus size={14} /> Upload material
                </button>
              )
            }
          />
        )}
      </section>
    </div>
  );
}
