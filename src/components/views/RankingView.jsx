import React from 'react';
import { Crown, Gem, Users, Flame, Award } from 'lucide-react';
import { Avatar } from '../ui/Primitives';

export function RankingView({ users, tab, setTab, currentUid }) {
  const sorted = [...users].sort((a, b) =>
    tab === 'emeralds' ? (b.balance || 0) - (a.balance || 0) : (b.referrals || 0) - (a.referrals || 0)
  );
  const podium = sorted.slice(0, 3);
  const rest = sorted.slice(3);
  const myRank = sorted.findIndex((u) => u.uid === currentUid) + 1;

  const podiumConfig = [
    {
      index: 1, // #2 left
      order: 'order-1',
      height: 'h-32 sm:h-36',
      ring: 'ring-slate-300 dark:ring-slate-600',
      badge: 'bg-slate-400 text-white',
      bg: 'bg-gradient-to-b from-slate-100 to-white dark:from-slate-800 dark:to-slate-900 border-slate-200 dark:border-slate-700',
    },
    {
      index: 0, // #1 center
      order: 'order-2',
      height: 'h-40 sm:h-44',
      ring: 'ring-amber-400',
      badge: 'bg-gradient-to-r from-amber-500 to-yellow-400 text-white',
      bg: 'bg-gradient-to-b from-amber-50 to-white dark:from-amber-500/15 dark:to-slate-900 border-amber-200 dark:border-amber-500/40',
    },
    {
      index: 2, // #3 right
      order: 'order-3',
      height: 'h-28 sm:h-32',
      ring: 'ring-orange-300 dark:ring-orange-500/60',
      badge: 'bg-orange-400 text-white',
      bg: 'bg-gradient-to-b from-orange-50/80 to-white dark:from-orange-500/10 dark:to-slate-900 border-orange-200/80 dark:border-orange-500/30',
    },
  ];

  return (
    <div className="space-y-8 anim-fade-up max-w-4xl mx-auto">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex p-1 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setTab('emeralds')}
            className={`flex-1 sm:flex-none px-5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
              tab === 'emeralds'
                ? 'bg-slate-900 dark:bg-indigo-600 text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Gem size={14} /> Emeralds
          </button>
          <button
            type="button"
            onClick={() => setTab('referrals')}
            className={`flex-1 sm:flex-none px-5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
              tab === 'referrals'
                ? 'bg-slate-900 dark:bg-indigo-600 text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Users size={14} /> Referrals
          </button>
        </div>

        {myRank > 0 && (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200/70 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-300 text-xs font-semibold self-start sm:self-auto">
            <Award size={15} />
            Your current rank: <span className="font-display font-extrabold text-sm">#{myRank}</span>
          </div>
        )}
      </div>

      {/* Podium */}
      {podium.length > 0 && (
        <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 pt-10 px-4 sm:px-8 pb-0 shadow-soft overflow-hidden">
          <div className="flex items-end justify-center gap-3 sm:gap-6">
            {podiumConfig.map(({ index, order, height, ring, badge, bg }) => {
              const p = podium[index];
              if (!p) return null;
              const isFirst = index === 0;
              const isMe = p.uid === currentUid;

              return (
                <div key={p.uid} className={`flex-1 max-w-[190px] flex flex-col items-center ${order}`}>
                  <div className="relative mb-3">
                    {isFirst && (
                      <Crown
                        size={26}
                        className="text-amber-500 fill-amber-400 mx-auto mb-1 drop-shadow-sm anim-float"
                      />
                    )}
                    <div className={`rounded-full p-1 ring-4 ${ring} bg-white dark:bg-slate-900 shadow-lg`}>
                      <Avatar
                        seed={p.avatarSeed || p.username}
                        size={isFirst ? 'xl' : 'lg'}
                      />
                    </div>
                    <span
                      className={`absolute -bottom-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full text-[11px] font-bold shadow ${badge}`}
                    >
                      #{index + 1}
                    </span>
                  </div>

                  <p className="font-display font-bold text-xs sm:text-sm text-slate-900 dark:text-white truncate max-w-full mt-1">
                    {p.displayName || p.username}
                    {isMe && <span className="ml-1 text-indigo-500">(You)</span>}
                  </p>
                  <p className="text-[11px] text-slate-400 truncate max-w-full mb-3">@{p.username}</p>

                  <div className={`w-full ${height} rounded-t-2xl border-t border-x ${bg} flex flex-col items-center justify-center px-2`}>
                    <p
                      className={`font-display font-extrabold text-base sm:text-xl tabular-nums ${
                        isFirst ? 'text-amber-600 dark:text-amber-400' : 'text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {tab === 'emeralds' ? Math.floor(p.balance || 0).toLocaleString() : p.referrals || 0}
                    </p>
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {tab === 'emeralds' ? 'EMD' : 'Referrals'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Full Rankings Table */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-soft overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">Full Standings</h3>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">{sorted.length} scholars</span>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {sorted.map((u, idx) => {
            const isMe = u.uid === currentUid;
            return (
              <div
                key={u.uid}
                className={`px-5 sm:px-6 py-3.5 flex items-center justify-between gap-3 transition-colors ${
                  isMe
                    ? 'bg-indigo-50/70 dark:bg-indigo-500/10'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span
                    className={`w-7 text-center font-display font-bold text-sm tabular-nums ${
                      idx === 0
                        ? 'text-amber-500'
                        : idx === 1
                        ? 'text-slate-400'
                        : idx === 2
                        ? 'text-orange-500'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <Avatar seed={u.avatarSeed || u.username} size="md" ring={isMe} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                        {u.displayName || u.username}
                      </p>
                      {isMe && (
                        <span className="px-1.5 py-0.5 rounded-md bg-indigo-600 text-white text-[10px] font-bold">
                          You
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="truncate">@{u.username}</span>
                      {u.streak && (
                        <span className="hidden sm:inline-flex items-center gap-0.5 text-amber-500">
                          <Flame size={11} /> {u.streak}d
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="font-display font-bold text-sm sm:text-base text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {tab === 'emeralds' ? `${Math.floor(u.balance || 0).toLocaleString()} EMD` : `${u.referrals || 0} Refs`}
                  </p>
                  {tab === 'emeralds' && (
                    <p className="text-[10px] text-slate-400 tabular-nums">
                      ≈ ₹{((u.balance || 0) * 0.02).toFixed(2)}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
          {rest.length === 0 && sorted.length <= 3 && (
            <div className="px-6 py-6 text-center text-xs text-slate-400">
              Invite friends with your referral code to grow the leaderboard!
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
