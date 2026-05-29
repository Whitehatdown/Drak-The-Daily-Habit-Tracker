import { useState } from 'react';
import { motion } from 'framer-motion';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, startOfWeek, endOfWeek, isSameMonth, isToday } from 'date-fns';
import useHabitStore from '../../store/habitStore';

export default function HabitCalendar({ habit }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const { completions, toggleCompletion } = useHabitStore();

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: calStart, end: calEnd });
  const habitCompletions = completions[habit.id] || [];

  const prevMonth = () => setCurrentMonth((m) => { const d = new Date(m); d.setMonth(d.getMonth() - 1); return d; });
  const nextMonth = () => setCurrentMonth((m) => { const d = new Date(m); d.setMonth(d.getMonth() + 1); return d; });

  return (
    <div className="bg-gray-50 dark:bg-surface-800/50 border border-gray-200 dark:border-surface-700 rounded-2xl p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-slate-800 dark:text-white text-sm">{format(currentMonth, 'MMMM yyyy')}</h3>
        <div className="flex gap-1">
          <button onClick={prevMonth} className="w-7 h-7 rounded-lg bg-gray-200 hover:bg-gray-300 dark:bg-surface-700 dark:hover:bg-surface-600 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white text-xs transition-colors">‹</button>
          <button onClick={nextMonth} className="w-7 h-7 rounded-lg bg-gray-200 hover:bg-gray-300 dark:bg-surface-700 dark:hover:bg-surface-600 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white text-xs transition-colors">›</button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-0.5 mb-1">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
          <div key={i} className="text-center text-[10px] text-slate-400 dark:text-slate-600 font-medium py-1">{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-0.5">
        {days.map((day) => {
          const ds = format(day, 'yyyy-MM-dd');
          const done = habitCompletions.includes(ds);
          const inMonth = isSameMonth(day, currentMonth);
          const today = isToday(day);
          const future = day > new Date();

          return (
            <motion.button
              key={ds}
              whileTap={!future && inMonth ? { scale: 0.85 } : {}}
              onClick={() => !future && inMonth && toggleCompletion(habit.id, day)}
              disabled={future || !inMonth}
              className={`aspect-square rounded-lg text-[11px] font-medium transition-all duration-150 flex items-center justify-center
                ${!inMonth ? 'opacity-0 pointer-events-none' : ''}
                ${done ? 'text-white shadow-sm' : today ? 'ring-1 ring-brand-500 text-brand-600 dark:text-brand-400' : 'text-slate-500 dark:text-slate-400 hover:bg-gray-200 dark:hover:bg-surface-700'}
                ${future ? 'cursor-default opacity-30' : 'cursor-pointer'}
              `}
              style={done ? { backgroundColor: habit.color, boxShadow: `0 2px 8px ${habit.color}40` } : {}}
            >
              {format(day, 'd')}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
