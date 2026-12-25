import React, { useEffect } from 'react';
import { Feather, X, CheckCircle2, AlertCircle, Sun, Moon, Info } from 'lucide-react';

export function BrandLogo({ size = 'md', showTagline = false }) {
  const iconBox =
    size === 'sm' ? 'w-8 h-8 rounded-xl' : size === 'lg' ? 'w-14 h-14 rounded-2xl' : 'w-10 h-10 rounded-xl';
  const iconSize = size === 'sm' ? 16 : size === 'lg' ? 28 : 20;
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-3xl' : 'text-xl';

  return (
    <div className="flex items-center gap-3 select-none">
      <div
        className={`${iconBox} bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-500 text-white flex items-center justify-center shadow-glow-brand shrink-0`}
      >
        <Feather size={iconSize} strokeWidth={2.4} />
      </div>
      <div className="leading-none">
        <div className={`font-display font-extrabold tracking-tight text-slate-900 dark:text-white ${textSize}`}>
          Stud<span className="text-indigo-600 dark:text-indigo-400">crack</span>
        </div>
        {showTagline && (
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">
            Study smart, earn Emeralds
          </p>
        )}
      </div>
    </div>
  );
}

export function Avatar({ seed, src, alt = 'Avatar', size = 'md', ring = false, className = '' }) {
  const sizes = {
    xs: 'w-6 h-6',
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-14 h-14',
    xl: 'w-24 h-24',
    '2xl': 'w-28 h-28 sm:w-32 sm:h-32',
  };
  const imgSrc = src || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(seed || 'studcrack')}`;
  return (
    <img
      src={imgSrc}
      alt={alt}
      loading="lazy"
      className={`${sizes[size] || sizes.md} rounded-full object-cover bg-indigo-50 dark:bg-slate-800 shrink-0 ${
        ring ? 'ring-2 ring-white dark:ring-slate-900 shadow-md' : ''
      } ${className}`}
    />
  );
}

export function ThemeToggle({ isDark, onToggle, className = '' }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
      className={`p-2 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-800/80 text-slate-600 dark:text-amber-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all active:scale-95 ${className}`}
    >
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

export function Toast({ notification }) {
  if (!notification) return null;
  const { message, type = 'success' } =
    typeof notification === 'string' ? { message: notification, type: 'success' } : notification;

  const icon =
    type === 'error' ? (
      <AlertCircle size={18} className="text-rose-400 shrink-0" />
    ) : type === 'info' ? (
      <Info size={18} className="text-sky-400 shrink-0" />
    ) : (
      <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
    );

  return (
    <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[2500] max-w-[92vw] anim-scale-in pointer-events-none">
      <div className="bg-slate-900/95 dark:bg-slate-800/95 backdrop-blur-xl text-white px-4 py-3 rounded-2xl shadow-elevated border border-white/10 flex items-center gap-2.5">
        {icon}
        <span className="text-sm font-medium leading-snug">{message}</span>
      </div>
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  maxWidth = 'max-w-lg',
  headerRight,
  footer,
  noPadding = false,
  children,
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[1500] flex items-end sm:items-center justify-center p-0 sm:p-4 md:p-6 anim-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-950/55 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div
        className={`relative z-10 w-full ${maxWidth} max-h-[92vh] sm:max-h-[88vh] flex flex-col bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-t-[28px] sm:rounded-[28px] shadow-2xl overflow-hidden anim-scale-in`}
      >
        {/* Drag handle on mobile */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0">
          <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        {/* Header */}
        {(title || headerRight) && (
          <header className="px-5 sm:px-6 py-4 flex items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
            <div className="min-w-0">
              {title && (
                <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white truncate">
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">{subtitle}</p>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {headerRight}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X size={19} />
              </button>
            </div>
          </header>
        )}

        {/* Body */}
        <div className={`flex-1 overflow-y-auto thin-scrollbar ${noPadding ? '' : 'p-5 sm:p-6'}`}>
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <footer className="px-5 sm:px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/90 shrink-0">
            {footer}
          </footer>
        )}
      </div>
    </div>
  );
}

export function ProgressRing({ progress = 0, size = 76, stroke = 7, trackColor = 'rgba(255,255,255,0.22)', barColor = '#ffffff', children }) {
  const clamped = Math.max(0, Math.min(100, progress));
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (clamped / 100) * circ;

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={trackColor} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={barColor}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.6s cubic-bezier(0.16, 1, 0.3, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 px-6 py-14 text-center flex flex-col items-center">
      {Icon && (
        <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 flex items-center justify-center mb-4">
          <Icon size={26} />
        </div>
      )}
      <h4 className="font-display font-bold text-base text-slate-900 dark:text-white">{title}</h4>
      {description && (
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mt-1.5 leading-relaxed">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
