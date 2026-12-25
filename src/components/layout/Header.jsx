import React from 'react';
import { Search, Bell, Settings, Gem, CloudOff, CloudCheck } from 'lucide-react';
import { BrandLogo, ThemeToggle, Avatar } from '../ui/Primitives';

const TAB_TITLES = {
  feed: { title: 'Study Feed', subtitle: 'Fresh notes, courses & quizzes curated for you' },
  discover: { title: 'Discover', subtitle: 'Explore exams, trending materials & top scholars' },
  hub: { title: 'Study Hub', subtitle: 'Your personal notebook, planner, cache & rewards' },
  ranking: { title: 'Leaderboard', subtitle: 'Top scholars ranked by Emeralds & referrals' },
  profile: { title: 'Your Profile', subtitle: 'Manage your workspace, goals & uploads' },
};

export function Header({
  activeTab,
  userData,
  unreadCount,
  isDark,
  onToggleTheme,
  onOpenSearch,
  onOpenNotifications,
  onOpenSettings,
  onOpenWallet,
  onNavigate,
  isFallback,
}) {
  const meta = TAB_TITLES[activeTab] || TAB_TITLES.feed;
  const balance = Math.floor(userData?.balance || 0);

  return (
    <header className="sticky top-0 z-30 glass-header border-b border-slate-200/70 dark:border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Mobile Logo or Desktop Page Title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => onNavigate('feed')}
            className="lg:hidden focus:outline-none"
          >
            <BrandLogo size="sm" />
          </button>

          <div className="hidden lg:block min-w-0">
            <div className="flex items-center gap-2.5">
              <h1 className="font-display font-bold text-xl text-slate-900 dark:text-white tracking-tight truncate">
                {meta.title}
              </h1>
              <span
                title={isFallback ? 'Real data synced across tabs on this device — connect Firebase in Settings for multi-device sync' : 'Synced live with Firebase Cloud'}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                  isFallback
                    ? 'bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    : 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                }`}
              >
                {isFallback ? <CloudOff size={10} /> : <CloudCheck size={10} />}
                {isFallback ? 'Local Live' : 'Cloud Live'}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate leading-tight">
              {meta.subtitle}
            </p>
          </div>
        </div>

        {/* Center: Search Trigger Bar (md+) */}
        <button
          type="button"
          onClick={onOpenSearch}
          className="hidden md:flex items-center gap-3 flex-1 max-w-sm lg:max-w-md px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 text-slate-400 hover:border-indigo-300 dark:hover:border-indigo-500/60 hover:text-slate-600 dark:hover:text-slate-300 transition-all shadow-sm"
        >
          <Search size={16} className="shrink-0" />
          <span className="text-sm font-medium truncate">Search notes, exams, authors...</span>
          <kbd className="ml-auto hidden lg:inline-flex items-center px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-[10px] font-semibold text-slate-500 dark:text-slate-300">
            Ctrl K
          </kbd>
        </button>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Mobile Search Icon */}
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search"
            className="md:hidden p-2 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 active:scale-95 transition-all"
          >
            <Search size={18} />
          </button>

          {/* Wallet Pill */}
          <button
            type="button"
            onClick={onOpenWallet}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200/70 dark:border-emerald-500/25 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100/80 dark:hover:bg-emerald-500/20 transition-all active:scale-95"
          >
            <Gem size={15} className="shrink-0" />
            <span className="text-xs sm:text-sm font-bold tabular-nums">{balance.toLocaleString()}</span>
            <span className="hidden sm:inline text-[11px] font-semibold opacity-80">EMD</span>
          </button>

          <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />

          {/* Notifications */}
          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label="Notifications"
            className="relative p-2 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all active:scale-95"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white dark:ring-slate-900">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {activeTab === 'profile' ? (
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Settings"
              className="p-2 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all active:scale-95"
            >
              <Settings size={18} />
            </button>
          ) : (
            userData && (
              <button
                type="button"
                onClick={() => onNavigate('profile')}
                aria-label="Open profile"
                className="hidden sm:flex rounded-full focus:outline-none hover:scale-105 transition-transform"
              >
                <Avatar src={userData.avatarUrl} seed={userData.avatarSeed} size="sm" ring />
              </button>
            )
          )}
        </div>
      </div>
    </header>
  );
}
