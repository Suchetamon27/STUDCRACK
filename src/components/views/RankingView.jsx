import React, { useMemo } from 'react';
import { Crown, Gem, Users, Flame, Award, Upload } from 'lucide-react';
import { Avatar, EmptyState } from '../ui/Primitives';

export function RankingView({ users, notes = [], tab, setTab, currentUid, onOpenReferral }) {
  // Compute real upload count per user live from uploaded materials
  const uploadCounts = useMemo(() => {
    const map = {};
    notes.forEach((n) => {
      if (n.authorId) map[n.authorId] = (map[n.authorId] || 0) + 1;
    });
    return map;
  }, [notes]);

  const sorted = useMemo(() => {
    return [...users]
      .map((u) => ({ ...u, liveUploads: uploadCounts[u.uid] || 0 }))
      .sort((a, b) => {
        if (tab === 'emeralds') return (b.balance || 0) - (a.balance || 0);
        if (tab === 'uploads') return b.liveUploads - a.liveUploads;
        return (b.referrals || 0) - (a.referrals || 0);
      });
  }, [users, uploadCounts, tab]);

  const podium = sorted.slice(0, 3);
  const myRank = sorted.findIndex((u) => u.uid === currentUid) + 1;

  const podiumConfig = [
    {
      index: 1,
      order: 'order-1',
      height: 'h-32 sm:h-36',
      ring: 'ring-slate-300 dark:ring-slate-600',
      badge: 'bg-slate-400 text-white',
      bg: 'bg-gradient-to-b from-slate-100 to-white dark:from-slate-800 dark:to-slate-900 border-slate-200 dark:border-slate-700',
    },
    {
      index: 0,
      order: 'order-2',
      height: 'h-40 sm:h-44',
      ring: 'ring-amber-400',
      badge: 'bg-gradient-to-r from-amber-500 to-yellow-400 text-white',
      bg: 'bg-gradient-to-b from-amber-50 to-white dark:from-amber-500/15 dark:to-slate-900 border-amber-200 dark:border-amber-500/40',
    },
    {
      index: 2,
      order: 'order-3',
      height: 'h-28 sm:h-32',
      ring: 'ring-orange-300 dark:ring-orange-500/60',
      badge: 'bg-orange-400 text-white',
      bg: 'bg-gradient-to-b from-orange-50/80 to-white dark:from-orange-500/10 dark:to-slate-900 border-orange-200/80 dark:border-orange-500/30',
    },
  ];

  const metricLabel = (u) => {
    if (tab === 'emeralds') return `${Math.floor(u.balance || 0).toLocaleString()} EMD`;
    if (tab === 'uploads') return `${u.liveUploads} ${u.liveUploads === 1 ? 'Upload' : 'Uploads'}`;
    return `${u.referrals || 0} Refs`;
  };

  return (
    <div className="space-y-8 anim-fade-up max-w-4xl mx-auto">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex p-1 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm w-full sm:w-auto">
          {[
            { id: 'emeralds', label: 'Emeralds', icon: Gem },
            { id: 'uploads', label: 'Uploads', icon: Upload },
            { id: 'referrals', label: 'Referrals', icon: Users },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                tab === id
                  ? 'bg-slate-900 dark:bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon size={14} /> {label}
            </button>
          ))}
        </div>

        {myRank > 0 && (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200/70 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-300 text-xs font-semibold self-start sm:self-auto">
            <Award size={15} />
            Your live rank: <span className="font-display font-extrabold text-sm">#{myRank}</span>
          </div>
        )}
      </div>

      {sorted.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No real users on the leaderboard yet"
          description="As students join, upload real study materials, and solve quizzes, live standings appear here automatically."
        />
      ) : (
        <>
          {/* Live Podium */}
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
                        <Avatar src={p.avatarUrl} seed={p.avatarSeed || p.username} size={isFirst ? 'xl' : 'lg'} />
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
                        {tab === 'emeralds'
                          ? Math.floor(p.balance || 0).toLocaleString()
                          : tab === 'uploads'
                          ? p.liveUploads
                          : p.referrals || 0}
                      </p>
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {tab === 'emeralds' ? 'EMD' : tab === 'uploads' ? 'Uploads' : 'Referrals'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Full Standings Table */}
          <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-soft overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-slate-900 dark:text-white">Live Standings</h3>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {sorted.length} registered {sorted.length === 1 ? 'user' : 'users'}
              </span>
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
                      <Avatar src={u.avatarUrl} seed={u.avatarSeed || u.username} size="md" ring={isMe} />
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
                          <span className="hidden sm:inline">• {u.liveUploads} uploads</span>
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
                        {metricLabel(u)}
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
            </div>

            {sorted.length < 3 && (
              <div className="px-6 py-4 bg-slate-50/70 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>Zero dummy accounts shown — only real registered users appear here.</span>
                {onOpenReferral && (
                  <button
                    type="button"
                    onClick={onOpenReferral}
                    className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline self-start sm:self-auto"
                  >
                    Invite classmates →
                  </button>
                )}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
