import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format, addDays, subDays, startOfWeek, endOfWeek, eachDayOfInterval, startOfMonth, endOfMonth, isToday, isSameMonth } from 'date-fns';
import toast from 'react-hot-toast';
import useHabitStore from '../store/habitStore';
import { templatesAPI } from '../services/api';
import HabitCard from '../components/habits/HabitCard';
import HabitForm from '../components/habits/HabitForm';
import HabitCalendar from '../components/habits/HabitCalendar';
import HabitSessionLog from '../components/habits/HabitSessionLog';
import MonthlyTracker from '../components/habits/MonthlyTracker';
import WeekStrip from '../components/habits/WeekStrip';
import Modal from '../components/ui/Modal';

const VIEWS = ['day', 'week', 'month'];

export default function Habits() {
  const { habits, fetchHabits, deleteHabit, sessions, isLoading } = useHabitStore();
  const [view, setView] = useState('day');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showForm, setShowForm] = useState(false);
  const [editHabit, setEditHabit] = useState(null);
  const [showTemplates, setShowTemplates] = useState(false);
  const [templates, setTemplates] = useState([]);
  const [expandedHabit, setExpandedHabit] = useState(null);
  const [filter, setFilter] = useState('all');
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [sessionLogHabit, setSessionLogHabit] = useState(null);

  useEffect(() => { fetchHabits(); }, []);

  const loadTemplates = async () => {
    if (!templates.length) {
      const res = await templatesAPI.getAll();
      setTemplates(res.data.templates);
    }
    setShowTemplates(true);
  };

  const useTemplate = async (template) => {
    try {
      const res = await templatesAPI.useTemplate(template.id);
      await fetchHabits();
      toast.success(`${template.icon} "${template.name}" added!`);
      setShowTemplates(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add template');
    }
  };

  const handleDelete = async (habit) => {
    try {
      await deleteHabit(habit.id);
      toast.success('Habit deleted');
      setConfirmDelete(null);
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleEdit = (habit) => { setEditHabit(habit); setShowForm(true); };
  const handleCloseForm = () => { setShowForm(false); setEditHabit(null); };

  const activeHabits = habits.filter((h) => {
    if (h.isArchived) return false;
    if (filter !== 'all' && h.category !== filter) return false;
    return true;
  });

  const categories = ['all', ...new Set(habits.map((h) => h.category))];

  // Week days
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

  // Month days
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const monthCalStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const monthCalEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const monthDays = eachDayOfInterval({ start: monthCalStart, end: monthCalEnd });

  const navigate = (dir) => {
    const offset = view === 'day' ? 1 : view === 'week' ? 7 : 30;
    setCurrentDate((d) => dir > 0 ? addDays(d, offset) : subDays(d, offset));
  };

  const periodLabel = () => {
    if (view === 'day') return format(currentDate, 'd MMMM yyyy');
    if (view === 'week') return `${format(weekStart, 'd MMM')} – ${format(weekEnd, 'd MMM yyyy')}`;
    return format(currentDate, 'MMMM yyyy');
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="section-title">Habits</h1>
          <p className="section-subtitle">{activeHabits.length} active habits</p>
        </div>
        <div className="flex gap-2">
          <button onClick={loadTemplates} className="btn-secondary text-sm">📋 Templates</button>
          <button onClick={() => setShowForm(true)} className="btn-primary text-sm">+ New Habit</button>
        </div>
      </motion.div>

      {/* View switcher + date nav */}
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-3">
        <div className="flex items-center justify-between gap-3 sm:contents">
          <div className="flex gap-1 bg-gray-100 dark:bg-surface-800 rounded-xl p-1">
            {VIEWS.map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg text-sm font-medium transition-all ${
                  view === v
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {v.charAt(0).toUpperCase() + v.slice(1)}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-surface-800 dark:hover:bg-surface-700 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors flex items-center justify-center">‹</button>
            <button onClick={() => setCurrentDate(new Date())} className="px-2.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-surface-800 dark:hover:bg-surface-700 text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-medium transition-colors whitespace-nowrap">
              {periodLabel()}
            </button>
            <button onClick={() => navigate(1)} className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-surface-800 dark:hover:bg-surface-700 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors flex items-center justify-center">›</button>
          </div>
        </div>

        {/* Category filter */}
        <div className="flex gap-1.5 flex-wrap">
          {categories.slice(0, 6).map((c) => (
            <button
              key={c}
              onClick={() => setFilter(c)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filter === c
                  ? 'bg-brand-600/15 border border-brand-500/40 text-brand-600 dark:text-brand-300'
                  : 'bg-gray-100 dark:bg-surface-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-300 border border-transparent'
              }`}
            >
              {c === 'all' ? 'All' : c}
            </button>
          ))}
        </div>
      </div>

      {/* DAY VIEW */}
      {view === 'day' && (() => {
        const dateStr = format(currentDate, 'yyyy-MM-dd');
        const deferredHabits = activeHabits.filter(
          (h) => sessions[h.id]?.[dateStr]?.status === 'DEFERRED'
        );
        const mainHabits = activeHabits.filter(
          (h) => sessions[h.id]?.[dateStr]?.status !== 'DEFERRED'
        );

        return (
          <div className="space-y-4">
            {/* Main habit list */}
            <div className="space-y-2">
              {isLoading ? (
                [1, 2, 3].map((i) => <div key={i} className="h-16 bg-gray-100 dark:bg-surface-800 rounded-2xl animate-pulse" />)
              ) : activeHabits.length === 0 ? (
                <div className="card p-12 text-center">
                  <div className="text-4xl mb-3">🌱</div>
                  <p className="text-slate-600 dark:text-slate-300 font-semibold mb-1">No habits here yet</p>
                  <p className="text-slate-500 text-sm mb-5">Add a habit or pick from our templates</p>
                  <button onClick={loadTemplates} className="btn-primary">Browse Templates</button>
                </div>
              ) : (
                mainHabits.map((habit) => (
                  <div key={habit.id}>
                    <HabitCard
                      habit={habit}
                      date={currentDate}
                      onEdit={handleEdit}
                      onDelete={setConfirmDelete}
                      onSessionLog={setSessionLogHabit}
                      onCalendar={(h) => setExpandedHabit(expandedHabit === h.id ? null : h.id)}
                    />
                    <AnimatePresence>
                      {expandedHabit === habit.id && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden mt-1"
                        >
                          <HabitCalendar habit={habit} />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))
              )}
            </div>

            {/* Deferred backlog section */}
            <AnimatePresence>
              {deferredHabits.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className="h-px flex-1 bg-blue-200 dark:bg-blue-500/20" />
                    <span className="text-xs text-blue-500 dark:text-blue-400 font-semibold px-2">⏰ Later Today</span>
                    <div className="h-px flex-1 bg-blue-200 dark:bg-blue-500/20" />
                  </div>
                  <div className="space-y-2">
                    {deferredHabits.map((habit) => (
                      <HabitCard
                        key={habit.id}
                        habit={habit}
                        date={currentDate}
                        onEdit={handleEdit}
                        onDelete={setConfirmDelete}
                        onSessionLog={setSessionLogHabit}
                        onCalendar={(h) => setExpandedHabit(expandedHabit === h.id ? null : h.id)}
                      />
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Weekly overview strip */}
            {!isLoading && activeHabits.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="h-px flex-1 bg-gray-200 dark:bg-surface-800" />
                  <span className="text-xs text-slate-400 dark:text-slate-600 font-medium px-2">Weekly Overview</span>
                  <div className="h-px flex-1 bg-gray-200 dark:bg-surface-800" />
                </div>
                <WeekStrip
                  selectedDate={currentDate}
                  onSelectDate={(day) => setCurrentDate(day)}
                />
              </motion.div>
            )}
          </div>
        );
      })()}

      {/* WEEK VIEW */}
      {view === 'week' && (
        <div className="card overflow-hidden">
          <div className="grid grid-cols-8 border-b border-gray-200 dark:border-surface-800">
            <div className="p-3 text-xs text-slate-500 dark:text-slate-600 font-medium border-r border-gray-200 dark:border-surface-800">Habit</div>
            {weekDays.map((day) => (
              <div key={day.toISOString()} className={`p-3 text-center border-r border-gray-200 dark:border-surface-800 last:border-r-0 ${isToday(day) ? 'bg-brand-50 dark:bg-brand-600/10' : ''}`}>
                <p className={`text-xs font-semibold ${isToday(day) ? 'text-brand-600 dark:text-brand-400' : 'text-slate-500'}`}>{format(day, 'EEE')}</p>
                <p className={`text-sm font-bold ${isToday(day) ? 'text-brand-700 dark:text-brand-300' : 'text-slate-700 dark:text-slate-300'}`}>{format(day, 'd')}</p>
              </div>
            ))}
          </div>
          {activeHabits.map((habit) => (
            <div key={habit.id} className="grid grid-cols-8 border-b border-gray-200 dark:border-surface-800 last:border-b-0 hover:bg-gray-50 dark:hover:bg-white/[0.02] transition-colors group">
              <div className="p-3 flex items-center gap-2 border-r border-gray-200 dark:border-surface-800">
                <span className="text-base">{habit.icon}</span>
                <span className="text-xs text-slate-600 dark:text-slate-300 font-medium truncate hidden sm:block">{habit.name}</span>
              </div>
              {weekDays.map((day) => {
                const ds = format(day, 'yyyy-MM-dd');
                const done = completions[habit.id]?.includes(ds);
                return (
                  <div key={day.toISOString()} className="border-r border-gray-200 dark:border-surface-800 last:border-r-0 flex items-center justify-center p-2">
                    <motion.button
                      whileTap={{ scale: 0.85 }}
                      onClick={() => toggleCompletion(habit.id, day)}
                      className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center text-sm font-bold transition-all ${
                        done ? 'border-transparent text-white' : 'hover:scale-105'
                      }`}
                      style={done ? { backgroundColor: habit.color, boxShadow: `0 2px 8px ${habit.color}40` } : { borderColor: habit.color + '50' }}
                    >
                      {done ? '✓' : ''}
                    </motion.button>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}

      {/* MONTH VIEW — full spreadsheet tracker */}
      {view === 'month' && (
        activeHabits.length === 0 ? (
          <div className="card p-12 text-center">
            <div className="text-4xl mb-3">🌱</div>
            <p className="text-slate-600 dark:text-slate-300 font-semibold mb-1">No habits to track</p>
            <p className="text-slate-500 text-sm mb-5">Add a habit or pick from our templates</p>
            <button onClick={loadTemplates} className="btn-primary">Browse Templates</button>
          </div>
        ) : (
          <MonthlyTracker
            habits={activeHabits}
            currentDate={currentDate}
            groupByCategory={true}
          />
        )
      )}

      <HabitForm isOpen={showForm} onClose={handleCloseForm} habit={editHabit} />

      <HabitSessionLog
        isOpen={!!sessionLogHabit}
        onClose={() => setSessionLogHabit(null)}
        habit={sessionLogHabit}
        date={currentDate}
        onDelete={setConfirmDelete}
      />

      {/* Templates modal */}
      <Modal isOpen={showTemplates} onClose={() => setShowTemplates(false)} title="Habit Templates" size="xl">
        <div className="space-y-2 max-h-[60vh] overflow-y-auto">
          {Object.entries(
            templates.reduce((acc, t) => { (acc[t.category] = acc[t.category] || []).push(t); return acc; }, {})
          ).map(([cat, items]) => (
            <div key={cat}>
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-2 mt-3">{cat}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {items.map((t) => (
                  <motion.button
                    key={t.id}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => useTemplate(t)}
                    className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 dark:bg-surface-800 dark:hover:bg-surface-700 border border-gray-200 dark:border-surface-700 hover:border-brand-400 dark:hover:border-brand-600/40 transition-all text-left"
                  >
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0" style={{ backgroundColor: t.color + '25' }}>{t.icon}</div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">{t.name}</p>
                      <p className="text-xs text-slate-500 truncate">{t.description}</p>
                    </div>
                    <span className="text-brand-400 text-lg ml-auto flex-shrink-0">+</span>
                  </motion.button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Modal>

      {/* Delete confirm */}
      <Modal isOpen={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Delete Habit" size="sm">
        <p className="text-slate-600 dark:text-slate-300 mb-6">Delete <strong className="text-slate-900 dark:text-white">"{confirmDelete?.name}"</strong>? All completion history will be permanently removed.</p>
        <div className="flex gap-3">
          <button onClick={() => setConfirmDelete(null)} className="btn-secondary flex-1">Cancel</button>
          <button onClick={() => handleDelete(confirmDelete)} className="flex-1 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-xl py-2.5 transition-colors">Delete</button>
        </div>
      </Modal>
    </div>
  );
}
