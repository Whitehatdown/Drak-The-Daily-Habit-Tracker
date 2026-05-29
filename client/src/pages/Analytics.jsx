import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { format, subDays, eachDayOfInterval } from 'date-fns';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, RadarChart, PolarGrid, PolarAngleAxis, Radar,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { statsAPI } from '../services/api';
import ProgressRing from '../components/ui/ProgressRing';

const COLORS = ['#7C3AED', '#06B6D4', '#EF4444', '#F59E0B', '#22C55E', '#EC4899', '#F97316', '#3B82F6'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-surface-800 border border-gray-200 dark:border-surface-700 rounded-xl px-3 py-2 text-sm shadow-xl">
      <p className="text-slate-400 text-xs mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }} className="font-semibold">{p.name}: {p.value}{p.name === 'Rate' ? '%' : ''}</p>
      ))}
    </div>
  );
};

export default function Analytics() {
  const [overview, setOverview] = useState(null);
  const [weekly, setWeekly] = useState([]);
  const [heatmap, setHeatmap] = useState({});
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [year, setYear] = useState(new Date().getFullYear());

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [ov, wk, hm, cat] = await Promise.all([
          statsAPI.getOverview(),
          statsAPI.getWeekly(),
          statsAPI.getHeatmap(year),
          statsAPI.getCategories(),
        ]);
        setOverview(ov.data);
        setWeekly(wk.data.weekly);
        setHeatmap(hm.data.heatmap);
        setCategories(cat.data.breakdown);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [year]);

  // Build heatmap grid (last 52 weeks)
  const heatmapWeeks = (() => {
    const today = new Date();
    const start = subDays(today, 364);
    const days = eachDayOfInterval({ start, end: today });
    const weeks = [];
    let week = [];
    days.forEach((d, i) => {
      if (i === 0) {
        for (let j = 0; j < d.getDay(); j++) week.push(null);
      }
      week.push(d);
      if (d.getDay() === 6 || i === days.length - 1) {
        weeks.push(week);
        week = [];
      }
    });
    return weeks;
  })();

  const maxHeat = Math.max(...Object.values(heatmap), 1);

  const isDark = typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
  const heatColor = (count) => {
    if (!count) return isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.07)';
    const intensity = count / maxHeat;
    return `rgba(124, 58, 237, ${0.2 + intensity * 0.8})`;
  };

  if (loading) return (
    <div className="space-y-4">
      {[1, 2, 3, 4].map((i) => <div key={i} className="h-40 bg-gray-200 dark:bg-surface-800 rounded-2xl animate-pulse" />)}
    </div>
  );

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="section-title">Analytics</h1>
        <p className="section-subtitle">Insights into your habit performance</p>
      </motion.div>

      {/* Key metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: '✅', label: 'Total Habits', value: overview?.totalHabits ?? 0, color: '#7C3AED' },
          { icon: '🎯', label: 'Today Done', value: `${overview?.todayCompleted ?? 0}/${overview?.todayTotal ?? 0}`, color: '#22C55E' },
          { icon: '📈', label: '30-day Rate', value: `${overview?.avgCompletionRate ?? 0}%`, color: '#06B6D4' },
          { icon: '🏆', label: 'Total Check-ins', value: overview?.totalCompletions ?? 0, color: '#F59E0B' },
        ].map((m) => (
          <motion.div key={m.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card p-5">
            <div className="text-2xl mb-2">{m.icon}</div>
            <p className="text-2xl font-black text-slate-900 dark:text-white">{m.value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{m.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Weekly bar chart */}
      <div className="card p-6">
        <h2 className="text-slate-900 dark:text-white font-semibold mb-5">Weekly Completion Rate</h2>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={weekly} barSize={28}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 100]} unit="%" />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="rate" name="Rate" fill="#7C3AED" radius={[6, 6, 0, 0]}>
              {weekly.map((_, i) => <Cell key={i} fill={i === weekly.length - 1 ? '#7C3AED' : '#7C3AED80'} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Heatmap */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-slate-900 dark:text-white font-semibold">Activity Heatmap</h2>
          <div className="flex gap-1">
            {[year - 1, year, new Date().getFullYear()].filter((y, i, arr) => arr.indexOf(y) === i).map((y) => (
              <button key={y} onClick={() => setYear(y)} className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${year === y ? 'bg-brand-600 text-white' : 'bg-gray-200 dark:bg-surface-800 text-slate-500 dark:text-slate-400'}`}>{y}</button>
            ))}
          </div>
        </div>
        <div className="flex gap-0.5 overflow-x-auto no-scrollbar pb-2">
          {heatmapWeeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-0.5">
              {(week.length < 7 ? [...week, ...Array(7 - week.length).fill(null)] : week).map((day, di) => {
                if (!day) return <div key={di} className="w-3 h-3" />;
                const ds = format(day, 'yyyy-MM-dd');
                const count = heatmap[ds] || 0;
                return (
                  <div
                    key={di}
                    title={`${format(day, 'd MMM')}: ${count} completion${count !== 1 ? 's' : ''}`}
                    className="w-3 h-3 rounded-sm cursor-default transition-all"
                    style={{ backgroundColor: heatColor(count) }}
                  />
                );
              })}
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2 mt-3 text-xs text-slate-600">
          <span>Less</span>
          {[0, 1, 2, 4, 6].map((v) => (
            <div key={v} className="w-3 h-3 rounded-sm" style={{ backgroundColor: heatColor(v) }} />
          ))}
          <span>More</span>
        </div>
      </div>

      {/* Category breakdown + habit streaks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {categories.length > 0 && (
          <div className="card p-6">
            <h2 className="text-slate-900 dark:text-white font-semibold mb-4">Category Breakdown</h2>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={categories} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="count">
                  {categories.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend formatter={(v) => <span className="text-slate-400 text-xs">{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {overview?.habitStats?.length > 0 && (
          <div className="card p-6">
            <h2 className="text-slate-900 dark:text-white font-semibold mb-4">Top Streaks</h2>
            <div className="space-y-3">
              {overview.habitStats.sort((a, b) => b.currentStreak - a.currentStreak).slice(0, 5).map((h, i) => (
                <div key={h.id} className="flex items-center gap-3">
                  <span className="text-xs text-slate-600 w-4 text-right">{i + 1}</span>
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center text-sm" style={{ backgroundColor: h.color + '25' }}>{h.icon}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">{h.name}</p>
                    <div className="h-1.5 bg-gray-200 dark:bg-surface-800 rounded-full mt-1 overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ backgroundColor: h.color }}
                        initial={{ width: 0 }}
                        animate={{ width: `${h.completionRate30}%` }}
                        transition={{ duration: 0.8, delay: i * 0.1 }}
                      />
                    </div>
                  </div>
                  <span className="text-orange-400 text-sm font-bold">🔥{h.currentStreak}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Per-habit completion rates */}
      {overview?.habitStats?.length > 0 && (
        <div className="card p-6">
          <h2 className="text-slate-900 dark:text-white font-semibold mb-5">30-Day Completion Rates</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {overview.habitStats.map((h) => (
              <div key={h.id} className="flex flex-col items-center gap-2">
                <ProgressRing value={h.completionRate30} max={100} size={64} strokeWidth={6} color={h.color}>
                  <span className="text-xs font-bold text-slate-900 dark:text-white">{h.completionRate30}%</span>
                </ProgressRing>
                <p className="text-xs text-slate-400 text-center leading-tight">{h.icon} {h.name}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
