import React from 'react';
import { Feather } from 'lucide-react';

export function SplashScreen({ progress = 0 }) {
  return (
    <div className="min-h-screen hero-mesh relative flex flex-col items-center justify-center p-8 overflow-hidden text-white">
      <div className="absolute inset-0 subtle-grid pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center text-center max-w-md w-full anim-fade-up">
        <div className="w-20 h-20 rounded-3xl bg-white/15 backdrop-blur-xl border border-white/25 flex items-center justify-center shadow-2xl mb-8 anim-float">
          <Feather size={38} strokeWidth={2.2} className="text-white" />
        </div>

        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-indigo-200/90 mb-3">
          Studcrack v3.0
        </p>

        <h1 className="font-display font-extrabold text-4xl sm:text-5xl tracking-tight leading-[1.08] mb-4">
          Elevate your <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-emerald-300">study</span> experience.
        </h1>

        <p className="text-sm text-indigo-100/80 max-w-xs leading-relaxed mb-10">
          Curated notes, interactive quizzes, study planner, and Emerald rewards — unified in one calm workspace.
        </p>

        <div className="w-full max-w-[260px] space-y-2.5">
          <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-300 via-indigo-300 to-emerald-300 transition-all duration-150"
              style={{ width: `${Math.min(100, progress)}%` }}
            />
          </div>
          <p className="text-[11px] font-medium text-indigo-200/75 tabular-nums">
            Preparing your study space… {Math.min(100, Math.round(progress))}%
          </p>
        </div>
      </div>
    </div>
  );
}
