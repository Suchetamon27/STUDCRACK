import React from 'react';
import {
  Eye, Heart, Bookmark, Crown, CheckCircle2, PlayCircle,
  Clock, FileText, FileCheck2, ListVideo, Paperclip, ExternalLink,
  Gem, Sparkles, Calendar, Trash2,
} from 'lucide-react';
import { Avatar } from '../ui/Primitives';
import {
  formatRelativeTime,
  formatFileSize,
  getMaterialThumbnail,
  TYPE_GRADIENTS,
} from '../../data/seedData';

const TYPE_META = {
  NOTE: { label: 'Note', icon: FileText, badgeBg: 'bg-indigo-600/90 text-white' },
  LECTURE: { label: 'Lecture', icon: PlayCircle, badgeBg: 'bg-rose-600/90 text-white' },
  PYQ: { label: 'PYQ', icon: FileCheck2, badgeBg: 'bg-emerald-600/90 text-white' },
  PLAYLIST: { label: 'Playlist', icon: ListVideo, badgeBg: 'bg-violet-600/90 text-white' },
};

export function MaterialCard({
  item,
  onView,
  userData,
  onToggleSave,
  onToggleLike,
  onDelete,
}) {
  const type = item.type || 'NOTE';
  const meta = TYPE_META[type] || TYPE_META.NOTE;
  const TypeIcon = meta.icon;
  const isOwned = userData?.uid === item.authorId || userData?.purchasedContent?.includes(item.id);
  const isAuthor = userData?.uid === item.authorId;
  const isSaved = userData?.library?.includes(item.id);
  const isLiked = userData?.likedNotes?.includes(item.id);
  const thumb = getMaterialThumbnail(item);
  const gradient = TYPE_GRADIENTS[type] || TYPE_GRADIENTS.NOTE;

  return (
    <article
      onClick={() => onView(item)}
      className="group flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-soft hover:shadow-elevated hover:-translate-y-0.5 transition-all duration-300 cursor-pointer"
    >
      {/* Thumbnail or Real Typographic Cover */}
      <div className="relative aspect-[16/10] bg-slate-100 dark:bg-slate-800 overflow-hidden">
        {thumb ? (
          <>
            <img
              src={thumb}
              alt={item.title}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/15 to-slate-950/20" />
            {(type === 'LECTURE' || type === 'PLAYLIST') && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-white/90 text-slate-900 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                  <PlayCircle size={26} />
                </div>
              </div>
            )}
          </>
        ) : (
          <div className={`w-full h-full bg-gradient-to-br ${gradient} relative p-5 flex flex-col justify-end text-white`}>
            <div className="absolute inset-0 subtle-grid opacity-40" />
            <TypeIcon size={96} className="absolute -right-4 -top-4 opacity-15 group-hover:scale-110 transition-transform duration-500" />
            <div className="relative z-10 flex items-center gap-2 text-xs font-semibold text-white/90">
              <TypeIcon size={15} />
              <span>{item.subject || meta.label}</span>
              {item.year && (
                <>
                  <span>•</span>
                  <span className="tabular-nums">{item.year}</span>
                </>
              )}
            </div>
          </div>
        )}

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold shadow-sm backdrop-blur-md ${meta.badgeBg}`}>
              <TypeIcon size={11} />
              {meta.label}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-white/90 dark:bg-slate-900/90 backdrop-blur-md text-[11px] font-semibold text-slate-800 dark:text-slate-100 shadow-sm">
              {item.exam}
            </span>
          </div>

          {item.isPremium ? (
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
          ) : null}
        </div>

        {/* Bottom quick info bar */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-white">
          <div className="flex items-center gap-2 text-[11px] font-medium opacity-95 min-w-0">
            {item.fileName ? (
              <span className="inline-flex items-center gap-1 truncate max-w-[160px]">
                <Paperclip size={11} className="shrink-0" />
                <span className="truncate">{item.fileSize ? formatFileSize(item.fileSize) : item.fileName}</span>
              </span>
            ) : item.externalUrl ? (
              <span className="inline-flex items-center gap-1">
                <ExternalLink size={11} /> External link
              </span>
            ) : item.year ? (
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Calendar size={11} /> {item.year}
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isAuthor && onDelete && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(item);
                }}
                aria-label="Delete material"
                className="p-1.5 rounded-lg bg-slate-900/55 hover:bg-rose-600 text-white transition-colors"
              >
                <Trash2 size={13} />
              </button>
            )}
            {onToggleSave && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleSave(item.id);
                }}
                aria-label={isSaved ? 'Remove from offline library' : 'Save to offline library'}
                className={`p-1.5 rounded-lg backdrop-blur-md transition-all active:scale-90 ${
                  isSaved
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-900/50 text-white/90 hover:bg-slate-900/75'
                }`}
              >
                <Bookmark size={13} fill={isSaved ? 'currentColor' : 'none'} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 mb-1">
          {item.subject && <span className="font-semibold text-indigo-600 dark:text-indigo-400 truncate">{item.subject}</span>}
          {item.paperSet && (
            <>
              <span>•</span>
              <span className="truncate">{item.paperSet}</span>
            </>
          )}
        </div>

        <h3 className="font-display font-bold text-[15px] leading-snug text-slate-900 dark:text-white line-clamp-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
          {item.title}
        </h3>

        {item.summary && (
          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1.5 leading-relaxed">
            {item.summary}
          </p>
        )}

        <div className="mt-auto pt-3.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2 mt-4">
          <div className="flex items-center gap-2 min-w-0">
            <Avatar src={item.authorAvatarUrl} seed={item.authorSeed || item.authorName} size="xs" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate leading-tight">
                {item.authorName}
              </p>
              <p className="text-[10px] text-slate-400 leading-tight">{formatRelativeTime(item.timestamp)}</p>
            </div>
          </div>

          {item.isPremium && !isOwned ? (
            <div className="text-right shrink-0">
              <p className="text-xs font-bold text-amber-600 dark:text-amber-400 tabular-nums">₹{item.priceInr}</p>
              <p className="text-[10px] text-slate-400 tabular-nums">{item.priceEmd.toLocaleString()} EMD</p>
            </div>
          ) : (
            <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 text-xs shrink-0">
              <span className="flex items-center gap-1 tabular-nums">
                <Eye size={13} /> {item.views || 0}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleLike?.(item.id);
                }}
                aria-label="Like material"
                className={`flex items-center gap-1 tabular-nums transition-colors ${
                  isLiked ? 'text-rose-500 font-semibold' : 'hover:text-rose-500'
                }`}
              >
                <Heart size={13} fill={isLiked ? 'currentColor' : 'none'} />
                {item.likes || 0}
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

// Keep alias for Offline Library imports
export const NoteCard = MaterialCard;

export function QuizCard({ quiz, completed, onStart, isAuthor, onDelete }) {
  return (
    <article className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-soft hover:shadow-elevated transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-2 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2.5 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-[11px] font-semibold">
            {quiz.category}
          </span>
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <Clock size={12} /> {quiz.questions?.length || 0} Questions
          </span>
          <span className="text-xs text-slate-400">by {quiz.authorName}</span>
        </div>

        <h3 className="font-display font-bold text-base text-slate-900 dark:text-white leading-snug">
          {quiz.title}
        </h3>

        <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
          <Gem size={13} /> Reward: +{quiz.reward || 50} EMD for 100% score
        </p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {isAuthor && onDelete && (
          <button
            type="button"
            onClick={() => onDelete(quiz)}
            aria-label="Delete quiz"
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-rose-500 hover:border-rose-300 transition-colors"
          >
            <Trash2 size={15} />
          </button>
        )}
        <button
          type="button"
          onClick={() => onStart(quiz)}
          className={`px-5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all active:scale-95 ${
            completed
              ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30'
              : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm'
          }`}
        >
          {completed ? <CheckCircle2 size={15} /> : <Sparkles size={14} />}
          <span>{completed ? 'Passed · Retake' : 'Start Quiz'}</span>
        </button>
      </div>
    </article>
  );
}
