import { useState } from 'react';
import { motion } from 'framer-motion';
import useHabitStore from '../../store/habitStore';
import toast from 'react-hot-toast';

const STATUS_BADGE = {
  PARTIAL: { label: '½ partial', cls: 'bg-amber-100 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400' },
  DEFERRED: { label: '⏰ later', cls: 'bg-blue-100 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400' },
  SKIPPED: { label: '✕ skipped', cls: 'bg-slate-100 dark:bg-slate-500/15 text-slate-500 dark:text-slate-400' },
};

const fmtTime = (t) => {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  return `${h % 12 || 12}:${String(m).padStart(2, '0')}${ampm}`;
};

export default function HabitCard({
  habit,
  date = new Date(),
  onEdit,
  onDelete,
  onSessionLog,
  onCalendar,
  showStreak = true,
}) {
  const { toggleCompletion, isCompleted, getStreak, getSession } = useHabitStore();
  const [animating, setAnimating] = useState(false);

  const session = getSession(habit.id, date);
  const done = isCompleted(habit.id, date);
  const streak = showStreak ? getStreak(habit.id) : 0;
  const badge = session && STATUS_BADGE[session.status];

  const timeInfo = session?.actualStart
    ? `${fmtTime(session.actualStart)}${session.actualEnd ? ` → ${fmtTime(session.actualEnd)}` : ''}`
    : session?.duration
    ? `${session.duration} min`
    : null;

  const handleToggle = async () => {
    setAnimating(true);
    await toggleCompletion(habit.id, date);
    if (!done) toast.success(`${habit.icon} ${habit.name} completed!`, { duration: 1500 });
    setTimeout(() => setAnimating(false), 400);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex items-center gap-3 sm:gap-4 rounded-2xl border transition-all duration-200 group min-h-[68px] overflow-hidden
        ${done
          ? 'bg-gray-100/80 border-gray-200 dark:bg-surface-800/50 dark:border-surface-700/50'
          : session?.status === 'DEFERRED'
          ? 'bg-blue-50/50 border-blue-200/60 dark:bg-blue-500/5 dark:border-blue-500/20'
          : session?.status === 'SKIPPED'
          ? 'bg-gray-50/80 border-gray-200 dark:bg-surface-800/30 dark:border-surface-700/30 opacity-60'
          : 'bg-white border-gray-200 dark:bg-surface-900 dark:border-surface-800 hover:border-gray-300 dark:hover:border-surface-700'
        }`}
    >
      {/* Toggle button — always visible, left side */}
      <motion.button
        whileTap={{ scale: 0.85 }}
        onClick={handleToggle}
        className={`w-10 h-10 rounded-xl border-2 flex items-center justify-center flex-shrink-0 transition-all duration-300 ml-3 sm:ml-4
          ${done ? 'border-transparent shadow-lg' : ''}`}
        style={done
          ? { backgroundColor: habit.color, boxShadow: `0 4px 14px ${habit.color}50` }
          : { borderColor: habit.color + '60' }}
      >
        <motion.span
          animate={animating && !done ? { scale: [1, 1.4, 1] } : {}}
          className={`text-lg font-bold text-white transition-all ${done ? 'opacity-100' : 'opacity-0 absolute'}`}
        >✓</motion.span>
        {!done && <span className="text-lg opacity-60">{habit.icon}</span>}
      </motion.button>

      {/* Text content — tappable on mobile to open session log */}
      <div
        className="flex-1 min-w-0 py-3 sm:py-4 cursor-pointer"
        onClick={onSessionLog ? () => onSessionLog(habit) : undefined}
      >
        <div className="flex items-center gap-2 flex-wrap">
          <p className={`font-semibold truncate ${
            done || session?.status === 'SKIPPED'
              ? 'text-slate-400 dark:text-slate-500 line-through'
              : 'text-slate-800 dark:text-slate-100'
          }`}>
            {habit.name}
          </p>
          {showStreak && streak > 0 && (
            <span className="flex items-center gap-0.5 text-xs font-bold text-orange-500 dark:text-orange-400 bg-orange-50 dark:bg-orange-400/10 px-1.5 py-0.5 rounded-full flex-shrink-0">
              🔥{streak}
            </span>
          )}
          {badge && (
            <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full flex-shrink-0 ${badge.cls}`}>
              {badge.label}
            </span>
          )}
        </div>
        {timeInfo ? (
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{timeInfo}</p>
        ) : habit.description ? (
          <p className="text-xs text-slate-400 dark:text-slate-500 truncate mt-0.5">{habit.description}</p>
        ) : habit.scheduledStart ? (
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
            {fmtTime(habit.scheduledStart)}{habit.scheduledEnd ? ` → ${fmtTime(habit.scheduledEnd)}` : ''}
          </p>
        ) : null}
      </div>

      {/* Hover-only action buttons — slide in from right on group-hover */}
      <div className="flex items-center gap-1 pr-2 opacity-0 group-hover:opacity-100 transition-all duration-200 translate-x-2 group-hover:translate-x-0">
        {onSessionLog && (
          <button
            onClick={(e) => { e.stopPropagation(); onSessionLog(habit); }}
            title="Log session"
            className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-brand-100 dark:bg-surface-800 dark:hover:bg-brand-600/20
                       text-slate-400 hover:text-brand-600 dark:hover:text-brand-300 text-sm transition-colors flex items-center justify-center"
          >📋</button>
        )}
        {onCalendar && (
          <button
            onClick={(e) => { e.stopPropagation(); onCalendar(habit); }}
            title="View calendar"
            className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-surface-800 dark:hover:bg-surface-700
                       text-slate-400 hover:text-slate-900 dark:hover:text-white text-sm transition-colors flex items-center justify-center"
          >📅</button>
        )}
        {onEdit && (
          <button
            onClick={(e) => { e.stopPropagation(); onEdit(habit); }}
            title="Edit habit"
            className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-surface-800 dark:hover:bg-surface-700
                       text-slate-400 hover:text-slate-900 dark:hover:text-white text-sm transition-colors flex items-center justify-center"
          >✏️</button>
        )}
        {onDelete && (
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(habit); }}
            title="Delete habit"
            className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-red-100 dark:bg-surface-800 dark:hover:bg-red-900/40
                       text-slate-400 hover:text-red-500 dark:hover:text-red-400 text-sm transition-colors flex items-center justify-center"
          >🗑️</button>
        )}
      </div>

      {/* Colour bar — right edge */}
      <div
        className="w-1 self-stretch flex-shrink-0 opacity-50"
        style={{ backgroundColor: habit.color }}
      />
    </motion.div>
  );
}
