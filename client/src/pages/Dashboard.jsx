import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { format, isToday, subDays } from 'date-fns';
import useHabitStore from '../store/habitStore';
import useAuthStore from '../store/authStore';
import { statsAPI } from '../services/api';
import HabitCard from '../components/habits/HabitCard';
import HabitForm from '../components/habits/HabitForm';
import ProgressRing from '../components/ui/ProgressRing';

const StatCard = ({ icon, label, value, sub, color = '#7C3AED' }) => (
  <motion.div
    initial={{ opacity: 0, y: 15 }}
    animate={{ opacity: 1, y: 0 }}
    className="card p-4 sm:p-5"
  >
    <div className="flex items-start justify-between mb-2 sm:mb-3">
      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-lg sm:text-xl" style={{ backgroundColor: color + '20' }}>
        {icon}
      </div>
    </div>
    <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">{value}</p>
    <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-300 mt-0.5">{label}</p>
    {sub && <p className="text-xs text-slate-500 mt-0.5">{sub}</p>}
  </motion.div>
);

export default function Dashboard() {
  const { habits, fetchHabits, isLoading, completions, toggleCompletion } = useHabitStore();
  const { user } = useAuthStore();
  const [stats, setStats] = useState(null);
  const [weekly, setWeekly] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editHabit, setEditHabit] = useState(null);

  useEffect(() => {
    fetchHabits();
    statsAPI.getOverview().then((r) => setStats(r.data));
    statsAPI.getWeekly().then((r) => setWeekly(r.data.weekly));
  }, []);

  const today = new Date();
  const todayStr = format(today, 'yyyy-MM-dd');
  const activeHabits = habits.filter((h) => !h.isArchived);
  const todayDone = activeHabits.filter((h) => completions[h.id]?.includes(todayStr)).length;
  const todayRate = activeHabits.length > 0 ? Math.round((todayDone / activeHabits.length) * 100) : 0;

  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = subDays(today, 6 - i);
    const ds = format(d, 'yyyy-MM-dd');
    const done = activeHabits.filter((h) => completions[h.id]?.includes(ds)).length;
    return { date: d, ds, done, total: activeHabits.length };
  });

  const handleEdit = (habit) => { setEditHabit(habit); setShowForm(true); };
  const handleCloseForm = () => { setShowForm(false); setEditHabit(null); };

  return (
    <div className="space-y-6 md:space-y-8">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="section-title">Dashboard</h1>
        <p className="section-subtitle">{format(today, "EEEE, d MMMM yyyy")}</p>
      </motion.div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard icon="✅" label="Completed Today" value={`${todayDone}/${activeHabits.length}`} sub={`${todayRate}% done`} color="#22C55E" />
        <StatCard icon="🔥" label="Best Streak" value={stats?.habitStats?.reduce((max, h) => Math.max(max, h.currentStreak), 0) ?? '—'} sub="days" color="#F97316" />
        <StatCard icon="📊" label="30-day Rate" value={`${stats?.avgCompletionRate ?? 0}%`} sub="completion avg" color="#06B6D4" />
        <StatCard icon="🏆" label="Total Check-ins" value={stats?.totalCompletions ?? '—'} sub="all time" color="#7C3AED" />
      </div>

      {/* Today progress + week mini-chart */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-5 flex items-center gap-5">
          <ProgressRing value={todayDone} max={activeHabits.length || 1} size={90} color="#7C3AED">
            <span className="text-lg font-black text-slate-900 dark:text-white">{todayRate}%</span>
          </ProgressRing>
          <div>
            <p className="text-slate-900 dark:text-white font-semibold text-lg">Today's Progress</p>
            <p className="text-slate-500 dark:text-slate-400 text-sm">{todayDone} of {activeHabits.length} habits done</p>
            {todayRate === 100 && <p className="text-green-400 text-sm font-medium mt-1">🎉 Perfect day!</p>}
          </div>
        </div>

        <div className="card p-5 sm:col-span-2">
          <p className="text-slate-900 dark:text-white font-semibold mb-4">Last 7 Days</p>
          <div className="flex items-end gap-2 h-16">
            {last7.map(({ date, ds, done, total }) => {
              const pct = total > 0 ? done / total : 0;
              return (
                <div key={ds} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full rounded-t-sm relative overflow-hidden bg-gray-200 dark:bg-surface-800" style={{ height: '48px' }}>
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${pct * 100}%` }}
                      transition={{ duration: 0.6, ease: 'easeOut', delay: 0.1 }}
                      className="absolute bottom-0 left-0 right-0 rounded-t-sm"
                      style={{ backgroundColor: isToday(date) ? '#7C3AED' : '#7C3AED60' }}
                    />
                  </div>
                  <span className={`text-[10px] font-medium ${isToday(date) ? 'text-brand-400' : 'text-slate-600'}`}>
                    {format(date, 'EEE')[0]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Today's habits */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Today's Habits</h2>
          <div className="flex gap-2">
            <Link to="/habits" className="btn-ghost text-sm">View all →</Link>
            <button onClick={() => setShowForm(true)} className="btn-primary text-sm py-2">+ Add Habit</button>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => <div key={i} className="h-16 bg-gray-200 dark:bg-surface-800 rounded-2xl animate-pulse" />)}
          </div>
        ) : activeHabits.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-12 text-center">
            <div className="text-5xl mb-4">🌱</div>
            <p className="text-slate-300 font-semibold text-lg mb-2">No habits yet</p>
            <p className="text-slate-500 mb-6">Start with a template or create your own habit</p>
            <button onClick={() => setShowForm(true)} className="btn-primary">Create Your First Habit</button>
          </motion.div>
        ) : (
          <div className="space-y-2">
            {activeHabits.map((habit) => (
              <HabitCard key={habit.id} habit={habit} date={today} onEdit={handleEdit} />
            ))}
          </div>
        )}
      </div>

      {/* Recent streaks */}
      {stats?.habitStats?.length > 0 && (
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-3">Habit Streaks</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3">
            {stats.habitStats.slice(0, 6).map((h) => (
              <motion.div key={h.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-3 sm:p-4 flex items-center gap-3">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-lg sm:text-xl flex-shrink-0" style={{ backgroundColor: h.color + '20' }}>
                  {h.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-slate-700 dark:text-slate-200 truncate">{h.name}</p>
                  <p className="text-xs text-slate-500">{h.completionRate30}% this month</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-orange-400 font-black text-sm">🔥{h.currentStreak}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-500">streak</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      <HabitForm isOpen={showForm} onClose={handleCloseForm} habit={editHabit} />
    </div>
  );
}
