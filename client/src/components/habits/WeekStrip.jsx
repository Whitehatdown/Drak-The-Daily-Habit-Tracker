import { useState } from 'react';
import { motion } from 'framer-motion';
import { format, startOfWeek, addDays, isToday, isFuture, addWeeks, subWeeks } from 'date-fns';
import useHabitStore from '../../store/habitStore';

export default function WeekStrip({ selectedDate, onSelectDate }) {
  const { habits, completions } = useHabitStore();
  const [weekOffset, setWeekOffset] = useState(0);

  const baseWeek = startOfWeek(new Date(), { weekStartsOn: 1 });
  const weekStart = addWeeks(baseWeek, weekOffset);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const activeHabits = habits.filter((h) => !h.isArchived);

  const getDayCompletions = (day) => {
    const ds = format(day, 'yyyy-MM-dd');
    return activeHabits.filter((h) => completions[h.id]?.includes(ds));
  };

  const getDayRate = (day) => {
    if (!activeHabits.length) return 0;
    return getDayCompletions(day).length / activeHabits.length;
  };

  const selectedDs = format(selectedDate, 'yyyy-MM-dd');

  return (
    <div className="card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-surface-800">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Week of {format(weekStart, 'd MMM')}</span>
          {weekOffset === 0 && (
            <span className="text-[10px] font-semibold bg-brand-100 dark:bg-brand-600/20 text-brand-600 dark:text-brand-300 px-2 py-0.5 rounded-full">
              This week
            </span>
          )}
        </div>
        <div className="flex gap-1">
          <button
            onClick={() => setWeekOffset((o) => o - 1)}
            className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-surface-800 dark:hover:bg-surface-700
                       text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white
                       text-sm flex items-center justify-center transition-colors"
          >‹</button>
          {weekOffset !== 0 && (
            <button
              onClick={() => setWeekOffset(0)}
              className="px-2 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-surface-800 dark:hover:bg-surface-700
                         text-slate-500 dark:text-slate-400 text-[10px] font-semibold transition-colors"
            >Today</button>
          )}
          <button
            onClick={() => setWeekOffset((o) => o + 1)}
            disabled={weekOffset >= 0}
            className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-surface-800 dark:hover:bg-surface-700
                       text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white
                       text-sm flex items-center justify-center transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >›</button>
        </div>
      </div>

      {/* Day columns */}
      <div className="grid grid-cols-7">
        {weekDays.map((day, i) => {
          const ds = format(day, 'yyyy-MM-dd');
          const isT = isToday(day);
          const isFut = isFuture(day) && !isT;
          const isSelected = ds === selectedDs;
          const done = getDayCompletions(day);
          const rate = getDayRate(day);
          const isLast = i === 6;

          return (
            <motion.button
              key={ds}
              whileTap={!isFut ? { scale: 0.95 } : {}}
              onClick={() => !isFut && onSelectDate(day)}
              disabled={isFut}
              className={`relative flex flex-col items-center gap-1.5 py-3 px-1 transition-all duration-150
                ${!isLast ? 'border-r border-gray-200 dark:border-surface-800' : ''}
                ${isSelected
                  ? 'bg-brand-50 dark:bg-brand-600/15'
                  : isT
                    ? 'bg-orange-50/50 dark:bg-orange-500/5'
                    : isFut
                      ? 'opacity-35 cursor-not-allowed'
                      : 'hover:bg-gray-50 dark:hover:bg-white/[0.03] cursor-pointer'
                }`}
            >
              {/* Day letter */}
              <span className={`text-[10px] font-bold uppercase tracking-wider ${
                isSelected ? 'text-brand-600 dark:text-brand-400'
                : isT ? 'text-orange-500 dark:text-orange-400'
                : 'text-slate-400 dark:text-slate-500'
              }`}>
                {format(day, 'EEE')[0]}
              </span>

              {/* Date number */}
              <span className={`text-sm font-black leading-none ${
                isSelected ? 'text-brand-700 dark:text-white'
                : isT ? 'text-orange-600 dark:text-orange-300'
                : 'text-slate-600 dark:text-slate-300'
              }`}>
                {format(day, 'd')}
              </span>

              {/* Progress arc / dot ring */}
              {!isFut && (
                <div className="relative w-8 h-8 flex items-center justify-center">
                  <svg width="32" height="32" className="-rotate-90 absolute">
                    <circle cx="16" cy="16" r="12" fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      className="text-gray-200 dark:text-surface-700"
                    />
                    <motion.circle
                      cx="16" cy="16" r="12" fill="none"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 12}
                      initial={{ strokeDashoffset: 2 * Math.PI * 12 }}
                      animate={{ strokeDashoffset: 2 * Math.PI * 12 * (1 - rate) }}
                      transition={{ duration: 0.5, ease: 'easeOut' }}
                      stroke={isSelected ? '#7C3AED' : isT ? '#f97316' : '#7C3AED'}
                      opacity={rate > 0 ? 1 : 0}
                    />
                  </svg>
                  <span className={`relative text-[10px] font-black ${
                    rate === 1 ? 'text-brand-600 dark:text-brand-400' : 'text-slate-500 dark:text-slate-400'
                  }`}>
                    {rate === 1 ? '✓' : done.length > 0 ? done.length : activeHabits.length > 0 ? '·' : '—'}
                  </span>
                </div>
              )}
              {isFut && <div className="w-8 h-8 flex items-center justify-center text-slate-300 dark:text-slate-700 text-xs">·</div>}

              {/* Habit colour dots (up to 4) */}
              {done.length > 0 && (
                <div className="flex gap-0.5 flex-wrap justify-center max-w-[36px]">
                  {done.slice(0, 4).map((h) => (
                    <span
                      key={h.id}
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: h.color }}
                    />
                  ))}
                  {done.length > 4 && (
                    <span className="text-[8px] text-slate-400 dark:text-slate-600 font-bold">+{done.length - 4}</span>
                  )}
                </div>
              )}
              {!isFut && done.length === 0 && (
                <div className="h-2" /> // spacer to keep consistent height
              )}

              {/* Selected indicator */}
              {isSelected && (
                <motion.div
                  layoutId="daySelectedIndicator"
                  className="absolute bottom-0 left-1/4 right-1/4 h-0.5 bg-brand-500 rounded-full"
                />
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Week summary bar */}
      <div className="px-4 py-2.5 border-t border-gray-200 dark:border-surface-800 flex items-center gap-3">
        <div className="flex-1 h-1.5 bg-gray-100 dark:bg-surface-800 rounded-full overflow-hidden">
          {weekDays.filter((d) => !isFuture(d) || isToday(d)).map((day, i) => {
            const rate = getDayRate(day);
            return (
              <motion.div
                key={i}
                className="h-full inline-block"
                style={{ width: `${100 / 7}%`, backgroundColor: rate > 0 ? `rgba(124,58,237,${0.3 + rate * 0.7})` : 'transparent' }}
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ delay: i * 0.05 }}
              />
            );
          })}
        </div>
        <span className="text-[11px] text-slate-500 dark:text-slate-500 font-medium whitespace-nowrap">
          {weekDays.filter((d, i) => getDayCompletions(d).length === activeHabits.length && activeHabits.length > 0 && (!isFuture(d) || isToday(d))).length} perfect days
        </span>
      </div>
    </div>
  );
}
