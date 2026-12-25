import React, { useState } from 'react';
import { Feather, ArrowRight, Check } from 'lucide-react';
import { EXAMS_LIST, COLLEGES_LIST } from '../../data/seedData';
import { Avatar } from '../ui/Primitives';

export function OnboardingModal({ open, initialSeed, onComplete }) {
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [selectedExams, setSelectedExams] = useState(['GATE']);
  const [college, setCollege] = useState('NSEC');
  const [avatarSeed, setAvatarSeed] = useState(initialSeed || 'studcrack-user');
  const [error, setError] = useState('');

  if (!open) return null;

  const toggleExam = (exam) => {
    setSelectedExams((prev) =>
      prev.includes(exam) ? prev.filter((e) => e !== exam) : [...prev, exam]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanName = displayName.trim();
    const cleanUser = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    if (cleanName.length < 2) {
      setError('Please enter your real name (at least 2 characters).');
      return;
    }
    if (cleanUser.length < 3) {
      setError('Username must be at least 3 letters, numbers, or underscores.');
      return;
    }
    setError('');
    onComplete({
      displayName: cleanName,
      username: cleanUser,
      exams: selectedExams.length > 0 ? selectedExams : ['GATE'],
      colleges: college ? [college] : [],
      avatarSeed,
    });
  };

  return (
    <div className="fixed inset-0 z-[2400] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md anim-fade-in">
      <div className="w-full max-w-lg max-h-[92vh] overflow-y-auto thin-scrollbar rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-8 anim-scale-in">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white flex items-center justify-center shadow-glow-brand shrink-0">
            <Feather size={22} />
          </div>
          <div>
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-slate-900 dark:text-white leading-tight">
              Set up your real profile
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              No dummy accounts — your profile appears live on the leaderboard.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center gap-4 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
            <Avatar seed={avatarSeed} size="lg" ring />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">Profile Avatar</p>
              <p className="text-[11px] text-slate-400">Pick a look you like</p>
            </div>
            <button
              type="button"
              onClick={() => setAvatarSeed(Math.random().toString(36).substring(2, 10))}
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 transition-colors"
            >
              Shuffle
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Full Name *</label>
              <input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
                placeholder="e.g. Sucheta Mondal"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:border-indigo-500 text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Username *</label>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                required
                placeholder="e.g. suchetamon27"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:border-indigo-500 text-sm text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">College / Campus</label>
            <select
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:border-indigo-500 text-sm font-medium text-slate-900 dark:text-white"
            >
              {COLLEGES_LIST.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Target Exams</label>
            <div className="flex flex-wrap gap-1.5">
              {EXAMS_LIST.map((exam) => {
                const active = selectedExams.includes(exam);
                return (
                  <button
                    key={exam}
                    type="button"
                    onClick={() => toggleExam(exam)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1 transition-all ${
                      active
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {active && <Check size={12} />}
                    {exam}
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 px-3 py-2 rounded-xl">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white text-sm font-bold shadow-glow-brand flex items-center justify-center gap-2 transition-all active:scale-[0.98] mt-2"
          >
            <span>Enter Studcrack</span>
            <ArrowRight size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
