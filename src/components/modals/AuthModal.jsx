import React, { useState } from 'react';
import {
  Feather, ArrowRight, Check, Mail, Lock, Eye, EyeOff, AlertCircle, RotateCw,
} from 'lucide-react';
import { EXAMS_LIST, COLLEGES_LIST } from '../../data/seedData';
import { AvatarPicker } from '../ui/AvatarPicker';

export function AuthModal({
  open,
  isFirebaseMode,
  onLogin,
  onRegister,
  onGoogleLogin,
  initialMode = 'login',
}) {
  const [mode, setMode] = useState(initialMode); // 'login' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  // Sign-up fields
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [college, setCollege] = useState('NSEC');
  const [selectedExams, setSelectedExams] = useState(['GATE']);
  const [avatarUrl, setAvatarUrl] = useState(null);
  const [avatarSeed, setAvatarSeed] = useState(() => `stud_${Math.random().toString(36).substring(2, 8)}`);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const toggleExam = (exam) => {
    setSelectedExams((prev) =>
      prev.includes(exam) ? prev.filter((e) => e !== exam) : [...prev, exam]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') {
        await onLogin({ email, password });
      } else {
        const cleanName = displayName.trim();
        const cleanUser = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
        if (cleanName.length < 2) throw new Error('Enter your full name (at least 2 characters).');
        if (cleanUser.length < 3) throw new Error('Username must be at least 3 characters.');
        if (password.length < 6) throw new Error('Password must be at least 6 characters.');

        await onRegister({
          email,
          password,
          displayName: cleanName,
          username: cleanUser,
          colleges: college ? [college] : [],
          exams: selectedExams.length > 0 ? selectedExams : ['GATE'],
          avatarUrl,
          avatarSeed,
        });
      }
      setPassword('');
    } catch (err) {
      const msg = String(err?.message || 'Authentication failed.');
      // Friendlier Firebase error labels
      if (msg.includes('auth/invalid-credential') || msg.includes('auth/wrong-password')) {
        setError('Incorrect email or password.');
      } else if (msg.includes('auth/email-already-in-use')) {
        setError('An account with this email already exists. Switch to Log In.');
      } else if (msg.includes('auth/user-not-found')) {
        setError('No account found with this email.');
      } else if (msg.includes('auth/weak-password')) {
        setError('Password must be at least 6 characters.');
      } else {
        setError(msg);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setBusy(true);
    try {
      await onGoogleLogin?.();
    } catch (err) {
      setError(err?.message || 'Google sign-in failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[2400] flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md anim-fade-in">
      <div className="w-full max-w-lg max-h-[92vh] overflow-y-auto thin-scrollbar rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-8 anim-scale-in">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white flex items-center justify-center shadow-glow-brand shrink-0">
            <Feather size={22} />
          </div>
          <div>
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-slate-900 dark:text-white leading-tight">
              {mode === 'login' ? 'Welcome back' : 'Create your account'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {isFirebaseMode
                ? 'Synced live with Firebase Auth across all devices.'
                : 'Real multi-account login stored locally on this device.'}
            </p>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800 mb-5">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(''); }}
            className={`py-2.5 rounded-xl text-xs font-bold transition-all ${
              mode === 'login'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
            }`}
          >
            Log In
          </button>
          <button
            type="button"
            onClick={() => { setMode('signup'); setError(''); }}
            className={`py-2.5 rounded-xl text-xs font-bold transition-all ${
              mode === 'signup'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
            }`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <>
              {/* Profile Picture Picker (Camera / Photos) */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2.5">
                  Profile Picture (Camera or Photos)
                </p>
                <AvatarPicker
                  compact
                  avatarUrl={avatarUrl}
                  avatarSeed={avatarSeed}
                  onChangePhoto={setAvatarUrl}
                  onShuffleSeed={() => setAvatarSeed(Math.random().toString(36).substring(2, 10))}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Full Name *</label>
                  <input
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    required
                    placeholder="e.g. Sucheta Mondal"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:border-indigo-500 text-sm text-slate-900 dark:text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Username *</label>
                  <input
                    value={username}
                    onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                    required
                    placeholder="suchetamon27"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:border-indigo-500 text-sm text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </>
          )}

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {mode === 'login' && !isFirebaseMode ? 'Email or Username *' : 'Email Address *'}
            </label>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type={mode === 'login' && !isFirebaseMode ? 'text' : 'email'}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:border-indigo-500 text-sm text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Password *</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                placeholder="Min 6 characters"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none focus:border-indigo-500 text-sm text-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                aria-label="Toggle password visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {mode === 'signup' && (
            <>
              <div className="space-y-1">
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
                        className={`px-3 py-1 rounded-lg text-xs font-semibold border flex items-center gap-1 transition-all ${
                          active
                            ? 'bg-indigo-600 border-indigo-600 text-white'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {active && <Check size={11} />}
                        {exam}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2">
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white text-sm font-bold shadow-glow-brand flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-60"
          >
            {busy ? (
              <>
                <RotateCw size={16} className="animate-spin" />
                <span>{mode === 'login' ? 'Signing in…' : 'Creating account…'}</span>
              </>
            ) : (
              <>
                <span>{mode === 'login' ? 'Log In' : 'Create Account'}</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        {isFirebaseMode && onGoogleLogin && (
          <>
            <div className="my-4 flex items-center gap-3 text-[11px] text-slate-400">
              <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
              <span>or</span>
              <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={handleGoogle}
              className="w-full py-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-sm font-semibold text-slate-800 dark:text-slate-100 flex items-center justify-center gap-2 transition-colors"
            >
              <span>Continue with Google</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
