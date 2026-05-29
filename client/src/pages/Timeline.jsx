import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { format, isToday, isYesterday, parseISO, subDays } from 'date-fns';
import { completionsAPI } from '../services/api';
import useHabitStore from '../store/habitStore';

const groupByDate = (completions) => {
  const groups = {};
  completions.forEach((c) => {
    const key = format(new Date(c.completedAt), 'yyyy-MM-dd');
    if (!groups[key]) groups[key] = [];
    groups[key].push(c);
  });
  return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a));
};

const dateLabel = (dateStr) => {
  const d = parseISO(dateStr);
  if (isToday(d)) return 'Today';
  if (isYesterday(d)) return 'Yesterday';
  return format(d, 'EEEE, d MMMM yyyy');
};

export default function Timeline() {
  const [completions, setCompletions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState(30);
  const { habits } = useHabitStore();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const end = new Date();
        const start = subDays(end, range);
        const res = await completionsAPI.getAll({
          startDate: start.toISOString(),
          endDate: end.toISOString(),
        });
        setCompletions(res.data.completions);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [range]);

  const grouped = groupByDate(completions);
  const totalDays = grouped.length;
  const perfectDays = grouped.filter(([, cs]) => {
    const uniqueHabits = new Set(cs.map((c) => c.habitId)).size;
    return uniqueHabits >= habits.filter((h) => !h.isArchived).length && habits.filter((h) => !h.isArchived).length > 0;
  }).length;

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="section-title">Timeline</h1>
          <p className="section-subtitle">Your habit history in chronological order</p>
        </div>
        <div className="flex gap-2">
          {[7, 30, 90].map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                range === r ? 'bg-brand-600 text-white' : 'bg-gray-200 dark:bg-surface-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {r}d
            </button>
          ))}
        </div>
      </motion.div>

      <div className="grid grid-cols-3 gap-4">
        <div className="card p-4 text-center">
          <p className="text-2xl font-black text-slate-900 dark:text-white">{completions.length}</p>
          <p className="text-xs text-slate-500 mt-0.5">Check-ins</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-2xl font-black text-slate-900 dark:text-white">{totalDays}</p>
          <p className="text-xs text-slate-500 mt-0.5">Active Days</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-2xl font-black text-brand-400">{perfectDays}</p>
          <p className="text-xs text-slate-500 mt-0.5">Perfect Days 🎯</p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => <div key={i} className="h-32 bg-gray-200 dark:bg-surface-800 rounded-2xl animate-pulse" />)}
        </div>
      ) : grouped.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="text-4xl mb-3">📭</div>
          <p className="text-slate-300 font-semibold mb-1">No completions found</p>
          <p className="text-slate-500 text-sm">Start checking off habits to see your timeline</p>
        </div>
      ) : (
        <div className="relative">
          <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200 dark:bg-surface-800" />
          <div className="space-y-6">
            {grouped.map(([dateStr, dayCompletions], groupIdx) => (
              <motion.div
                key={dateStr}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: groupIdx * 0.04 }}
                className="relative pl-10"
              >
                <div className="absolute left-0 top-3 w-9 h-9 rounded-full bg-white dark:bg-surface-900 border-2 border-brand-600/40 flex items-center justify-center text-sm z-10">
                  {isToday(parseISO(dateStr)) ? '🌟' : '📅'}
                </div>

                <div className="card p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">{dateLabel(dateStr)}</p>
                      <p className="text-xs text-slate-500">{dayCompletions.length} habit{dayCompletions.length !== 1 ? 's' : ''} completed</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {dayCompletions.length >= habits.filter((h) => !h.isArchived).length && habits.filter((h) => !h.isArchived).length > 0 && (
                        <span className="badge bg-green-500/15 text-green-400 border border-green-500/20">🎯 Perfect</span>
                      )}
                      <span className="badge bg-gray-100 dark:bg-surface-800 text-slate-500 dark:text-slate-400">{format(parseISO(dateStr), 'd MMM')}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {dayCompletions.map((c, i) => (
                      <motion.div
                        key={c.id}
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.03 }}
                        className="flex items-center gap-3 bg-gray-100/80 dark:bg-surface-800/50 rounded-xl p-3"
                      >
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-base flex-shrink-0"
                          style={{ backgroundColor: c.habit.color + '25' }}
                        >
                          {c.habit.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">{c.habit.name}</p>
                          {c.note && <p className="text-xs text-slate-500 truncate">{c.note}</p>}
                          {!c.note && (
                            <p className="text-xs text-slate-600">
                              {format(new Date(c.completedAt), 'HH:mm')}
                            </p>
                          )}
                        </div>
                        <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                          style={{ backgroundColor: c.habit.color }}>
                          <span className="text-[10px] text-white font-bold">✓</span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
