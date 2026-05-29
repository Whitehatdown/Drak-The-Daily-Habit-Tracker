import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format, getDaysInMonth, startOfMonth, isToday, isWeekend, getDay, isFuture } from 'date-fns';
import useHabitStore from '../../store/habitStore';
import { completionsAPI } from '../../services/api';
import toast from 'react-hot-toast';

// Status cycle: empty → done → skipped → partial → empty
const STATUS_CYCLE = [null, 'done', 'skip', 'partial'];

const STATUS_CONFIG = {
  done:    { icon: '✓', label: 'Done',    bg: 'var(--habit-color)',   text: '#fff',     ring: 'var(--habit-color)' },
  skip:    { icon: '—', label: 'Skipped', bg: '#374151',              text: '#9ca3af',  ring: '#4b5563' },
  partial: { icon: '~', label: 'Partial', bg: 'var(--habit-color-20)', text: 'var(--habit-color)', ring: 'var(--habit-color)' },
};

const encodeNote = (status, userNote) => {
  if (!status || status === 'done') return userNote || '';
  return `__${status.toUpperCase()}__${userNote ? '|' + userNote : ''}`;
};

const decodeNote = (note) => {
  if (!note) return { status: 'done', userNote: '' };
  const m = note.match(/^__(SKIP|PARTIAL)__\|?(.*)/s);
  if (m) return { status: m[1].toLowerCase(), userNote: m[2] || '' };
  return { status: 'done', userNote: note };
};

const getStatusFromCompletion = (completionNote) => {
  if (!completionNote) return { status: 'done', userNote: '' };
  return decodeNote(completionNote);
};

export default function MonthlyTracker({ habits, currentDate, groupByCategory = true }) {
  const { completions, toggleCompletion } = useHabitStore();
  const [cellModal, setCellModal] = useState(null); // { habit, day, dateStr }
  const [localStatus, setLocalStatus] = useState({}); // { `${habitId}|${dateStr}`: { status, note } }
  const [collapsedGroups, setCollapsedGroups] = useState({});
  const holdTimer = useRef(null);
  const didHold = useRef(false);
  const tableRef = useRef(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = getDaysInMonth(currentDate);
  const days = Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1));

  // Group habits
  const groups = groupByCategory
    ? habits.reduce((acc, h) => { (acc[h.category] = acc[h.category] || []).push(h); return acc; }, {})
    : { 'All Habits': habits };

  const key = (habitId, dateStr) => `${habitId}|${dateStr}`;

  const getStatus = (habitId, dateStr) => {
    if (localStatus[key(habitId, dateStr)] !== undefined) return localStatus[key(habitId, dateStr)];
    const done = completions[habitId]?.includes(dateStr);
    return done ? { status: 'done', userNote: '' } : null;
  };

  const cycleStatus = async (habit, day, e) => {
    if (didHold.current) { didHold.current = false; return; }
    const dateStr = format(day, 'yyyy-MM-dd');
    if (isFuture(day) && !isToday(day)) return;

    const current = getStatus(habit.id, dateStr);
    const currentIdx = current ? STATUS_CYCLE.indexOf(current.status) : 0;
    const nextIdx = (currentIdx + 1) % STATUS_CYCLE.length;
    const nextStatus = STATUS_CYCLE[nextIdx];

    setLocalStatus(s => ({
      ...s,
      [key(habit.id, dateStr)]: nextStatus ? { status: nextStatus, userNote: current?.userNote || '' } : null,
    }));

    // Sync to backend: null = remove, anything else = ensure completion exists
    const isDone = completions[habit.id]?.includes(dateStr);
    if (!nextStatus && isDone) {
      await toggleCompletion(habit.id, day); // remove
    } else if (nextStatus && !isDone) {
      await toggleCompletion(habit.id, day); // add
    }
    if (nextStatus === 'done' && !current) {
      toast.success(`${habit.icon} Done!`, { duration: 1000 });
    }
  };

  const openDetail = (habit, day) => {
    const dateStr = format(day, 'yyyy-MM-dd');
    const current = getStatus(habit.id, dateStr);
    setCellModal({ habit, day, dateStr, current: current || null });
  };

  const handlePointerDown = (habit, day, e) => {
    didHold.current = false;
    holdTimer.current = setTimeout(() => {
      didHold.current = true;
      openDetail(habit, day);
    }, 600);
  };
  const handlePointerUp = () => clearTimeout(holdTimer.current);

  const saveDetail = async (habit, day, dateStr, status, note) => {
    setLocalStatus(s => ({
      ...s,
      [key(habit.id, dateStr)]: status ? { status, userNote: note } : null,
    }));
    const isDone = completions[habit.id]?.includes(dateStr);
    if (!status && isDone) await toggleCompletion(habit.id, day);
    else if (status && !isDone) await toggleCompletion(habit.id, day);
    setCellModal(null);
    toast.success('Saved');
  };

  const toggleGroup = (name) => setCollapsedGroups(s => ({ ...s, [name]: !s[name] }));

  const todayStr = format(new Date(), 'yyyy-MM-dd');

  // Scroll today into view
  const scrollToToday = () => {
    const el = tableRef.current?.querySelector('[data-today="true"]');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  };

  const completedToday = (habit) => {
    const s = getStatus(habit.id, todayStr);
    return s && s.status === 'done';
  };

  const monthCompletion = (habit) => {
    const done = days.filter(d => {
      if (isFuture(d) && !isToday(d)) return false;
      const s = getStatus(habit.id, format(d, 'yyyy-MM-dd'));
      return s && s.status === 'done';
    }).length;
    const total = days.filter(d => !isFuture(d) || isToday(d)).length;
    return total > 0 ? Math.round((done / total) * 100) : 0;
  };

  return (
    <div className="space-y-3">
      {/* Controls bar */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className="flex items-center gap-1.5 bg-gray-100 dark:bg-surface-800 px-2.5 py-1.5 rounded-lg">
            <span className="w-3 h-3 rounded-sm bg-brand-600/80 inline-block" /> Done
          </span>
          <span className="flex items-center gap-1.5 bg-gray-100 dark:bg-surface-800 px-2.5 py-1.5 rounded-lg">
            <span className="w-3 h-3 rounded-sm bg-slate-700 inline-block text-[9px] flex items-center justify-center text-slate-400">—</span> Skipped
          </span>
          <span className="flex items-center gap-1.5 bg-gray-100 dark:bg-surface-800 px-2.5 py-1.5 rounded-lg">
            <span className="w-3 h-3 rounded-sm border border-brand-600/50 inline-block" /> Partial
          </span>
          <span className="flex items-center gap-1.5 bg-gray-100 dark:bg-surface-800 px-2.5 py-1.5 rounded-lg">
            <span className="text-yellow-400">●</span> Has note
          </span>
        </div>
        <div className="flex gap-2 text-xs">
          <button
            onClick={scrollToToday}
            className="px-3 py-1.5 rounded-lg bg-brand-600/20 border border-brand-600/30 text-brand-300 font-medium hover:bg-brand-600/30 transition-colors"
          >
            Jump to today
          </button>
          <span className="px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-surface-800 text-slate-500">
            Hold cell for details
          </span>
        </div>
      </div>

      {/* Main grid */}
      <div className="card overflow-hidden">
        <div ref={tableRef} className="overflow-x-auto no-scrollbar">
          <table className="border-collapse w-full" style={{ minWidth: `${200 + daysInMonth * 36}px` }}>
            {/* Date header */}
            <thead>
              <tr className="bg-gray-50 dark:bg-surface-900 sticky top-0 z-20">
                <th className="sticky left-0 z-30 bg-gray-50 dark:bg-surface-900 border-b border-r border-gray-200 dark:border-surface-800 px-4 py-3 text-left min-w-[200px] w-[200px]">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Habit</span>
                </th>
                {days.map((day) => {
                  const ds = format(day, 'yyyy-MM-dd');
                  const isT = isToday(day);
                  const isWknd = isWeekend(day);
                  return (
                    <th
                      key={ds}
                      data-today={isT}
                      className={`border-b border-r border-gray-200 dark:border-surface-800 px-1 py-2 text-center w-9 min-w-[36px] transition-colors
                        ${isT ? 'bg-brand-600/20' : isWknd ? 'bg-gray-100/60 dark:bg-surface-800/40' : ''}`}
                    >
                      <div className={`text-[10px] font-medium ${isT ? 'text-brand-300' : 'text-slate-600'}`}>
                        {format(day, 'EEE')[0]}
                      </div>
                      <div className={`text-xs font-bold ${isT ? 'text-brand-400' : isWknd ? 'text-slate-500' : 'text-slate-400'}`}>
                        {format(day, 'd')}
                      </div>
                      {isT && <div className="w-1 h-1 rounded-full bg-brand-400 mx-auto mt-0.5" />}
                    </th>
                  );
                })}
                <th className="border-b border-gray-200 dark:border-surface-800 px-3 py-3 text-center w-16 min-w-[64px]">
                  <span className="text-[10px] text-slate-600 font-medium">Month %</span>
                </th>
              </tr>
            </thead>

            <tbody>
              {Object.entries(groups).map(([groupName, groupHabits]) => (
                <>
                  {/* Group header row */}
                  <tr key={`group-${groupName}`} className="bg-gray-100/80 dark:bg-surface-800/60">
                    <td
                      colSpan={daysInMonth + 2}
                      className="sticky left-0 px-4 py-2 border-b border-gray-200 dark:border-surface-800 cursor-pointer select-none"
                      onClick={() => toggleGroup(groupName)}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-slate-500 text-xs">{collapsedGroups[groupName] ? '▶' : '▼'}</span>
                        <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{groupName}</span>
                        <span className="text-xs text-slate-600">({groupHabits.length})</span>
                      </div>
                    </td>
                  </tr>

                  {!collapsedGroups[groupName] && groupHabits.map((habit) => (
                    <tr key={habit.id} className="group/row hover:bg-gray-50 dark:hover:bg-white/[0.02] transition-colors border-b border-gray-200/70 dark:border-surface-800/50 last:border-b-0">
                      {/* Habit name cell */}
                      <td className="sticky left-0 z-10 bg-white dark:bg-surface-900 group-hover/row:bg-gray-50 dark:group-hover/row:bg-surface-800/80 border-r border-gray-200 dark:border-surface-800 px-3 py-2 min-w-[200px] w-[200px] transition-colors">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-sm flex-shrink-0"
                            style={{ backgroundColor: habit.color + '25' }}
                          >
                            {habit.icon}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate leading-tight">{habit.name}</p>
                            <p className="text-[10px] text-slate-400 dark:text-slate-600 truncate">{habit.frequency}</p>
                          </div>
                          <div
                            className="w-1 h-6 rounded-full ml-auto flex-shrink-0"
                            style={{ backgroundColor: habit.color }}
                          />
                        </div>
                      </td>

                      {/* Day cells */}
                      {days.map((day) => {
                        const ds = format(day, 'yyyy-MM-dd');
                        const statusData = getStatus(habit.id, ds);
                        const status = statusData?.status || null;
                        const hasNote = statusData?.userNote?.trim();
                        const future = isFuture(day) && !isToday(day);
                        const isT = isToday(day);
                        const isWknd = isWeekend(day);
                        const cfg = status ? STATUS_CONFIG[status] : null;

                        return (
                          <td
                            key={ds}
                            data-today={isT}
                            className={`border-r border-gray-200/60 dark:border-surface-800/50 text-center p-0.5 w-9 min-w-[36px]
                              ${isT ? 'bg-brand-600/10' : isWknd ? 'bg-gray-100/50 dark:bg-surface-800/20' : ''}
                              ${future ? 'opacity-30' : ''}`}
                          >
                            <motion.button
                              whileTap={!future ? { scale: 0.8 } : {}}
                              disabled={future}
                              onClick={(e) => !future && cycleStatus(habit, day, e)}
                              onPointerDown={(e) => !future && handlePointerDown(habit, day, e)}
                              onPointerUp={handlePointerUp}
                              onPointerLeave={handlePointerUp}
                              onContextMenu={(e) => { e.preventDefault(); if (!future) openDetail(habit, day); }}
                              className={`relative w-7 h-7 rounded-lg mx-auto flex items-center justify-center text-xs font-bold
                                transition-all duration-150 focus:outline-none
                                ${!future ? 'cursor-pointer hover:ring-1 hover:ring-white/20' : 'cursor-not-allowed'}
                                ${!status ? 'bg-gray-200/70 dark:bg-surface-800/40 hover:bg-gray-300/70 dark:hover:bg-surface-700/60' : ''}
                              `}
                              style={status ? {
                                backgroundColor: status === 'done' ? habit.color : status === 'skip' ? '#374151' : habit.color + '20',
                                boxShadow: status === 'done' ? `0 2px 8px ${habit.color}50` : 'none',
                                color: status === 'done' ? '#fff' : status === 'skip' ? '#9ca3af' : habit.color,
                                border: status === 'partial' ? `1.5px solid ${habit.color}` : 'none',
                              } : {}}
                            >
                              {status && <span>{cfg.icon}</span>}
                              {hasNote && (
                                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-yellow-400 rounded-full border border-white dark:border-surface-900" />
                              )}
                            </motion.button>
                          </td>
                        );
                      })}

                      {/* Monthly % */}
                      <td className="px-2 py-2 text-center w-16 min-w-[64px]">
                        <div className="text-xs font-bold" style={{ color: habit.color }}>
                          {monthCompletion(habit)}%
                        </div>
                        <div className="h-1 bg-surface-800 rounded-full mx-1 mt-1 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{ width: `${monthCompletion(habit)}%`, backgroundColor: habit.color }}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Cell detail modal */}
      <AnimatePresence>
        {cellModal && (
          <CellDetailModal
            habit={cellModal.habit}
            day={cellModal.day}
            dateStr={cellModal.dateStr}
            current={cellModal.current}
            onSave={saveDetail}
            onClose={() => setCellModal(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function CellDetailModal({ habit, day, dateStr, current, onSave, onClose }) {
  const [status, setStatus] = useState(current?.status || null);
  const [note, setNote] = useState(current?.userNote || '');

  const statuses = [
    { value: null,      icon: '○', label: 'Not done',  color: '#64748b' },
    { value: 'done',    icon: '✓', label: 'Done',      color: habit.color },
    { value: 'skip',    icon: '—', label: 'Skipped',   color: '#6b7280' },
    { value: 'partial', icon: '~', label: 'Partial',   color: habit.color },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.96 }}
        transition={{ type: 'spring', damping: 28, stiffness: 380 }}
        className="relative w-full max-w-sm bg-surface-900 border border-surface-700 rounded-2xl shadow-2xl overflow-hidden z-10"
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-surface-800">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
            style={{ backgroundColor: habit.color + '25' }}
          >
            {habit.icon}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-white truncate">{habit.name}</p>
            <p className="text-xs text-slate-500">{format(day, 'EEEE, d MMMM yyyy')}</p>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg bg-surface-800 hover:bg-surface-700 text-slate-400 hover:text-white text-sm flex items-center justify-center transition-colors"
          >✕</button>
        </div>

        <div className="p-5 space-y-5">
          {/* Status selector */}
          <div>
            <p className="text-xs text-slate-500 font-medium mb-3 uppercase tracking-wider">Status</p>
            <div className="grid grid-cols-4 gap-2">
              {statuses.map((s) => (
                <button
                  key={String(s.value)}
                  onClick={() => setStatus(s.value)}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all ${
                    status === s.value
                      ? 'border-opacity-100 scale-105'
                      : 'border-surface-700 hover:border-surface-600'
                  }`}
                  style={status === s.value ? { borderColor: s.color, backgroundColor: s.color + '15' } : {}}
                >
                  <span
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold"
                    style={status === s.value ? { backgroundColor: s.color, color: '#fff' } : { backgroundColor: '#1e293b', color: s.color }}
                  >
                    {s.icon}
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">{s.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Note */}
          <div>
            <p className="text-xs text-slate-500 font-medium mb-2 uppercase tracking-wider">Note <span className="text-slate-700 normal-case">(optional)</span></p>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add a note for this day…"
              className="input resize-none text-sm"
              rows={3}
              maxLength={300}
            />
            {note && (
              <p className="text-[10px] text-slate-600 mt-1 text-right">{note.length}/300</p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 px-5 pb-5">
          <button onClick={onClose} className="btn-secondary flex-1 text-sm py-2.5">Cancel</button>
          <button
            onClick={() => onSave(habit, day, dateStr, status, note)}
            className="flex-1 text-sm py-2.5 font-semibold rounded-xl text-white transition-all"
            style={{ backgroundColor: habit.color }}
          >
            Save
          </button>
        </div>
      </motion.div>
    </div>
  );
}
