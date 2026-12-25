import React from 'react';
import { Home, Compass, BookOpen, Trophy, User, Plus } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'feed', label: 'Feed', icon: Home },
  { id: 'discover', label: 'Discover', icon: Compass },
  { id: 'hub', label: 'Hub', icon: BookOpen },
  { id: 'ranking', label: 'Rank', icon: Trophy },
  { id: 'profile', label: 'Profile', icon: User },
];

export function BottomNav({ activeTab, onNavigate, onOpenUpload }) {
  return (
    <>
      {/* Floating Upload Button on Mobile & Tablet */}
      <button
        type="button"
        onClick={onOpenUpload}
        aria-label="Upload material"
        className="lg:hidden fixed bottom-24 right-4 sm:right-6 z-30 w-13 h-13 p-3.5 rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-glow-brand flex items-center justify-center active:scale-90 transition-transform"
      >
        <Plus size={24} strokeWidth={2.5} />
      </button>

      {/* Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 glass-panel border-t border-slate-200/80 dark:border-slate-800/80 pb-safe"
      >
        <div className="max-w-2xl mx-auto px-2 h-16 flex items-center justify-around">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 flex-1 h-12 rounded-xl transition-all ${
                  active
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
              >
                {active && (
                  <span className="absolute -top-0.5 w-8 h-1 rounded-full bg-indigo-600 dark:bg-indigo-400" />
                )}
                <Icon size={20} strokeWidth={active ? 2.4 : 1.9} />
                <span className={`text-[10px] leading-none ${active ? 'font-bold' : 'font-medium'}`}>
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
