import React from 'react';
import {
  Eye, Heart, Bookmark, Crown, CheckCircle2, PlayCircle,
  Clock, Star, BookOpen, Play, Gem, Users, Sparkles,
} from 'lucide-react';
import { Avatar } from '../ui/Primitives';
import { formatRelativeTime } from '../../data/seedData';

export function NoteCard({ note, onView, userData, onToggleSave, onToggleLike }) {
  const isOwned = userData?.uid === note.authorId || userData?.purchasedContent?.includes(note.id);
  const isSaved = userData?.library?.includes(note.id);
  const isLiked = userData?.likedNotes?.includes(note.id);

  return (
    <article
      onClick={() => onView(note)}
      className="group flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-soft hover:shadow-elevated hover:-translate-y-0.5 transition-all duration-300 cursor-pointer"
    >
      {/* Thumbnail */}
      <div className="relative aspect-[16/10] bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <img
          src={note.image}
          alt={note.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-slate-950/15" />

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <span className="px-2.5 py-1 rounded-lg bg-white/90 dark:bg-slate-900/90 backdrop-blur-md text-[11px] font-semibold text-slate-800 dark:text-slate-100 shadow-sm">
            {note.exam}
          </span>

          <div className="flex items-center gap-1.5">
            {note.isPremium ? (
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold shadow-sm ${
                  isOwned
                    ? 'bg-emerald-500 text-white'
                    : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white'
                }`}
              >
                {isOwned ? <CheckCircle2 size={11} /> : <Crown size={11} />}
                {isOwned ? 'Unlocked' : 'Premium'}
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-lg bg-slate-900/65 backdrop-blur-md text-white text-[11px] font-semibold">
                Free
              </span>
            )}
          </div>
        </div>

        {/* Bottom quick action bar over thumbnail */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
          <span className="text-[11px] font-medium opacity-95 flex items-center gap-1">
            <BookOpen size={12} /> {note.pages || 12} pages
          </span>
          {onToggleSave && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleSave(note.id);
              }}
              aria-label={isSaved ? 'Remove from offline library' : 'Save to offline library'}
              className={`p-1.5 rounded-lg backdrop-blur-md transition-all active:scale-90 ${
                isSaved
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-900/50 text-white/90 hover:bg-slate-900/75'
              }`}
            >
              <Bookmark size={14} fill={isSaved ? 'currentColor' : 'none'} />
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-display font-bold text-[15px] leading-snug text-slate-900 dark:text-white line-clamp-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
          {note.title}
        </h3>

        {note.summary && (
          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1.5 leading-relaxed">
            {note.summary}
          </p>
        )}

        <div className="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800/80 mt-4">
          <div className="flex items-center gap-2 min-w-0">
            <Avatar seed={note.authorName} size="xs" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate leading-tight">
                {note.authorName}
              </p>
              <p className="text-[10px] text-slate-400 leading-tight">{formatRelativeTime(note.timestamp)}</p>
            </div>
          </div>

          {note.isPremium && !isOwned ? (
            <div className="text-right shrink-0">
              <p className="text-xs font-bold text-amber-600 dark:text-amber-400 tabular-nums">₹{note.priceInr}</p>
              <p className="text-[10px] text-slate-400 tabular-nums">{note.priceEmd.toLocaleString()} EMD</p>
            </div>
          ) : (
            <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 text-xs shrink-0">
              <span className="flex items-center gap-1 tabular-nums">
                <Eye size={13} /> {note.views}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleLike?.(note.id);
                }}
                aria-label="Like note"
                className={`flex items-center gap-1 tabular-nums transition-colors ${
                  isLiked ? 'text-rose-500 font-semibold' : 'hover:text-rose-500'
                }`}
              >
                <Heart size={13} fill={isLiked ? 'currentColor' : 'none'} />
                {(note.likes || 0) + (isLiked ? 1 : 0)}
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export function CourseCard({ course, onSelect, userData }) {
  const owned = userData?.purchasedContent?.includes(course.id);

  return (
    <article
      onClick={() => onSelect(course)}
      className="group flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-soft hover:shadow-elevated hover:-translate-y-0.5 transition-all duration-300 cursor-pointer"
    >
      <div className="relative aspect-video bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <img
          src={course.image}
          alt={course.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent" />
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
          <span className="px-2.5 py-1 rounded-lg bg-white/90 dark:bg-slate-900/90 backdrop-blur-md text-[11px] font-semibold text-slate-800 dark:text-slate-100">
            {course.level}
          </span>
          {course.isPremium ? (
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                owned ? 'bg-emerald-500 text-white' : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white'
              }`}
            >
              {owned ? <CheckCircle2 size={11} /> : <Crown size={11} />}
              {owned ? 'Unlocked' : 'Premium'}
            </span>
          ) : (
            <span className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-[11px] font-semibold">
              Free Course
            </span>
          )}
        </div>
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs font-medium">
          <span className="flex items-center gap-1">
            <PlayCircle size={13} /> {course.lessons} lessons
          </span>
          <span className="flex items-center gap-1">
            <Clock size={12} /> {course.duration || '5h+'}
          </span>
        </div>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
          <span className="font-semibold text-indigo-600 dark:text-indigo-400">{course.provider}</span>
          {course.rating && (
            <span className="flex items-center gap-1 font-semibold text-amber-500">
              <Star size={12} fill="currentColor" /> {course.rating}
            </span>
          )}
        </div>
        <h3 className="font-display font-bold text-[15px] leading-snug text-slate-900 dark:text-white line-clamp-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
          {course.title}
        </h3>
        {course.description && (
          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1.5 leading-relaxed">
            {course.description}
          </p>
        )}

        <div className="mt-auto pt-4 flex items-center justify-between border-t border-slate-100 dark:border-slate-800/80 mt-4">
          <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 tabular-nums">
            <Users size={13} /> {course.enrollments} enrolled
          </span>
          {course.isPremium && !owned ? (
            <span className="text-xs font-bold text-amber-600 dark:text-amber-400 tabular-nums">
              ₹{course.priceInr} · {course.priceEmd.toLocaleString()} EMD
            </span>
          ) : (
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              Start learning →
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

export function PlaylistCard({ playlist, onSelect }) {
  return (
    <article
      onClick={() => onSelect(playlist)}
      className="group flex items-center gap-4 p-3.5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-soft hover:shadow-elevated hover:border-indigo-300 dark:hover:border-indigo-500/50 transition-all cursor-pointer"
    >
      <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
        <img
          src={playlist.image}
          alt={playlist.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-slate-950/35 flex items-center justify-center opacity-90 group-hover:opacity-100 transition-opacity">
          <div className="w-9 h-9 rounded-full bg-white/95 text-indigo-600 flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
            <Play size={15} fill="currentColor" className="ml-0.5" />
          </div>
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <span className="inline-block px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-[10px] font-semibold mb-1.5">
          {playlist.exam || 'Series'}
        </span>
        <h4 className="font-display font-bold text-sm sm:text-[15px] text-slate-900 dark:text-white line-clamp-2 leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
          {playlist.title}
        </h4>
        <div className="flex items-center gap-2.5 text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 flex-wrap">
          <span>{playlist.count} videos</span>
          <span>•</span>
          <span>{playlist.duration || '3h'}</span>
          <span>•</span>
          <span>{playlist.views} views</span>
        </div>
      </div>
    </article>
  );
}

export function QuizCard({ quiz, completed, onStart }) {
  return (
    <article className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-soft hover:shadow-elevated transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-2 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2.5 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-[11px] font-semibold">
            {quiz.category}
          </span>
          <span className="px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px] font-medium">
            {quiz.difficulty || 'Standard'}
          </span>
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <Clock size={12} /> {quiz.duration || '3 min'} · {quiz.questions.length} Qs
          </span>
        </div>

        <h3 className="font-display font-bold text-base text-slate-900 dark:text-white leading-snug">
          {quiz.title}
        </h3>

        <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
          <Gem size={13} /> Reward: +{quiz.reward} EMD for 100% score
        </p>
      </div>

      <button
        type="button"
        onClick={() => onStart(quiz)}
        className={`shrink-0 px-5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all active:scale-95 ${
          completed
            ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 hover:bg-emerald-100 dark:hover:bg-emerald-500/20'
            : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm'
        }`}
      >
        {completed ? <CheckCircle2 size={15} /> : <Sparkles size={14} />}
        <span>{completed ? 'Completed · Retake' : 'Start Quiz'}</span>
      </button>
    </article>
  );
}
