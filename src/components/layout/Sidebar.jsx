import React from 'react';
import {
  Home, Compass, BookOpen, Trophy, User, Plus, Wallet, Sparkles, Flame, Gem, LogOut,
} from 'lucide-react';
import { BrandLogo, Avatar } from '../ui/Primitives';

const NAV_ITEMS = [
  { id: 'feed', label: 'Feed', icon: Home },
  { id: 'discover', label: 'Discover', icon: Compass },
  { id: 'hub', label: 'Study Hub', icon: BookOpen },
  { id: 'ranking', label: 'Ranking', icon: Trophy },
  { id: 'profile', label: 'Profile', icon: User },
];

export function Sidebar({ activeTab, onNavigate, userData, onOpenUpload, onOpenWallet, onOpenSpin, onLogout }) {
  const balance = Math.floor(userData?.balance || 0);
  const streak = userData?.streak || 1;

  return (
    <aside className="hidden lg:flex w-[264px] shrink-0 flex-col bg-white dark:bg-slate-900/95 border-r border-slate-200/80 dark:border-slate-800 sticky top-0 h-screen z-40 px-5 py-6">
      {/* Logo */}
      <button
        type="button"
        onClick={() => onNavigate('feed')}
        className="text-left mb-8 focus:outline-none"
      >
        <BrandLogo size="md" showTagline />
      </button>

      {/* Primary Nav */}
      <nav className="flex-1 space-y-1.5" aria-label="Main navigation">
        <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Workspace
        </p>
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              className={`w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 ${
                active
                  ? 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 shadow-sm shadow-indigo-100/50 dark:shadow-none'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Icon
                size={19}
                strokeWidth={active ? 2.4 : 2}
                className={active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'}
              />
              <span>{label}</span>
              {active && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400" />}
            </button>
          );
        })}

        {/* Quick Rewards Card */}
        <div className="pt-6">
          <div className="rounded-2xl p-4 bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-transparent border border-emerald-200/60 dark:border-emerald-500/20 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                <Gem size={13} /> Emerald Wallet
              </span>
              <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                <Flame size={12} /> {streak}d
              </span>
            </div>
            <div>
              <p className="font-display font-extrabold text-2xl text-slate-900 dark:text-white tabular-nums leading-none">
                {balance.toLocaleString()}
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 ml-1.5">EMD</span>
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                ≈ ₹{(balance * 0.02).toFixed(2)} INR value
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onOpenWallet}
                className="py-1.5 px-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-400 transition-colors flex items-center justify-center gap-1"
              >
                <Wallet size={12} /> Wallet
              </button>
              <button
                type="button"
                onClick={onOpenSpin}
                className="py-1.5 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-[11px] font-semibold text-white transition-colors flex items-center justify-center gap-1"
              >
                <Sparkles size={12} /> Spin
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Bottom Actions */}
      <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-3">
        <button
          type="button"
          onClick={onOpenUpload}
          className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white text-sm font-semibold shadow-glow-brand flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
        >
          <Plus size={18} strokeWidth={2.5} />
          <span>Upload Material</span>
        </button>

        {userData && (
          <div className="flex items-center gap-2 p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors">
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="flex items-center gap-3 flex-1 min-w-0 text-left"
            >
              <Avatar src={userData.avatarUrl} seed={userData.avatarSeed} size="sm" ring />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900 dark:text-white truncate leading-tight">
                  {userData.displayName}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">@{userData.username}</p>
              </div>
            </button>
            <button
              type="button"
              onClick={onLogout}
              title="Log out"
              aria-label="Log out"
              className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors shrink-0"
            >
              <LogOut size={16} />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
