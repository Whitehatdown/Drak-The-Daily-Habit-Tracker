import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import useHabitStore from '../../store/habitStore';

const STATUS_OPTIONS = [
  {
    value: 'COMPLETED',
    label: 'Done',
    icon: '✓',
    activeClass: 'border-green-500 bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400',
    inactiveClass: 'border-gray-200 dark:border-surface-700 text-slate-500',
  },
  {
    value: 'PARTIAL',
    label: 'Partial',
    icon: '½',
    activeClass: 'border-amber-500 bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400',
    inactiveClass: 'border-gray-200 dark:border-surface-700 text-slate-500',
  },
  {
    value: 'DEFERRED',
    label: 'Later',
    icon: '⏰',
    activeClass: 'border-blue-500 bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400',
    inactiveClass: 'border-gray-200 dark:border-surface-700 text-slate-500',
  },
  {
    value: 'SKIPPED',
    label: 'Skip',
    icon: '✕',
    activeClass: 'border-slate-400 bg-slate-50 dark:bg-slate-500/10 text-slate-500 dark:text-slate-400',
    inactiveClass: 'border-gray-200 dark:border-surface-700 text-slate-500',
  },
];

const calcMinutes = (start, end) => {
  if (!start || !end) return null;
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  const diff = eh * 60 + em - (sh * 60 + sm);
  return diff > 0 ? diff : null;
};

const fmtTime = (t) => {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${ampm}`;
};

export default function HabitSessionLog({ isOpen, onClose, habit, date, onDelete }) {
  const { logSession, removeSession, getSession } = useHabitStore();

  const [status, setStatus] = useState('COMPLETED');
  const [actualStart, setActualStart] = useState('');
  const [actualEnd, setActualEnd] = useState('');
  const [duration, setDuration] = useState('');
  const [note, setNote] = useState('');
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);

  const session = habit && date ? getSession(habit.id, date) : null;
  const scheduledMins = calcMinutes(habit?.scheduledStart, habit?.scheduledEnd);
  const actualMins = calcMinutes(actualStart, actualEnd);

  // Populate form when modal opens
  useEffect(() => {
    if (!isOpen) return;
    if (session) {
      setStatus(session.status || 'COMPLETED');
      setActualStart(session.actualStart || '');
      setActualEnd(session.actualEnd || '');
      setDuration(session.duration?.toString() || '');
      setNote(session.note || '');
      setReason(session.reason || '');
    } else {
      setStatus('COMPLETED');
      setActualStart('');
      setActualEnd('');
      setDuration('');
      setNote('');
      setReason('');
    }
  }, [isOpen, session?.id]);

  // Auto-calculate duration when actual times change
  useEffect(() => {
    const mins = calcMinutes(actualStart, actualEnd);
    if (mins) setDuration(String(mins));
  }, [actualStart, actualEnd]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await logSession(habit.id, date, {
        status,
        actualStart: actualStart || null,
        actualEnd: actualEnd || null,
        duration: duration ? parseInt(duration, 10) : null,
        note: note || null,
        reason: reason || null,
        scheduledStart: habit.scheduledStart || null,
        scheduledEnd: habit.scheduledEnd || null,
      });

      const labels = { COMPLETED: 'Marked done ✓', PARTIAL: 'Logged partial ½', DEFERRED: 'Added to backlog ⏰', SKIPPED: 'Marked skipped' };
      toast.success(`${habit.icon} ${labels[status]}`);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save session');
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async () => {
    setSaving(true);
    try {
      await removeSession(habit.id, date);
      toast.success('Session log cleared');
      onClose();
    } catch {
      toast.error('Failed to clear session');
    } finally {
      setSaving(false);
    }
  };

  if (!habit || !date) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm"
          />

          {/* Bottom sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative w-full max-w-lg bg-white dark:bg-surface-900 rounded-t-3xl shadow-2xl flex flex-col"
            style={{ maxHeight: '92vh' }}
          >
            {/* Drag handle */}
            <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
              <div className="w-10 h-1 rounded-full bg-gray-300 dark:bg-surface-700" />
            </div>

            {/* Header */}
            <div className="flex items-center gap-3 px-5 py-3 border-b border-gray-100 dark:border-surface-800 flex-shrink-0">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                style={{ backgroundColor: habit.color + '25' }}
              >
                {habit.icon}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-slate-900 dark:text-white truncate">{habit.name}</h3>
                <p className="text-xs text-slate-500">{format(date, 'EEEE, d MMMM yyyy')}</p>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-surface-800 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors flex-shrink-0"
              >
                ✕
              </button>
            </div>

            {/* Scrollable body */}
            <div className="overflow-y-auto flex-1 px-5 py-4 space-y-5">

              {/* Status selector */}
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Status</p>
                <div className="grid grid-cols-4 gap-2">
                  {STATUS_OPTIONS.map((s) => (
                    <button
                      key={s.value}
                      onClick={() => setStatus(s.value)}
                      className={`flex flex-col items-center gap-1 py-3 px-1 rounded-xl border-2 text-xs font-semibold transition-all ${
                        status === s.value ? s.activeClass : s.inactiveClass
                      }`}
                    >
                      <span className="text-base leading-none">{s.icon}</span>
                      {s.label}
                    </button>
                  ))}
                </div>
                {status === 'DEFERRED' && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xs text-blue-600 dark:text-blue-400 mt-2 bg-blue-50 dark:bg-blue-500/10 px-3 py-2 rounded-lg"
                  >
                    ⏰ This habit will appear in your "Later Today" backlog.
                  </motion.p>
                )}
              </div>

              {/* Session timing */}
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Session Time</p>

                {(habit.scheduledStart || habit.scheduledEnd) && (
                  <div className="flex items-center gap-2 mb-3 p-2.5 bg-gray-50 dark:bg-surface-800 rounded-xl">
                    <span className="text-slate-400 dark:text-slate-500 text-sm">📅</span>
                    <span className="text-xs text-slate-600 dark:text-slate-400">
                      Scheduled: <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {fmtTime(habit.scheduledStart)}
                        {habit.scheduledEnd && ` → ${fmtTime(habit.scheduledEnd)}`}
                        {scheduledMins && ` (${scheduledMins} min)`}
                      </span>
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">Actual start</label>
                    <input
                      type="time"
                      value={actualStart}
                      onChange={(e) => setActualStart(e.target.value)}
                      className="input text-sm py-2.5"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">Actual end</label>
                    <input
                      type="time"
                      value={actualEnd}
                      onChange={(e) => setActualEnd(e.target.value)}
                      className="input text-sm py-2.5"
                    />
                  </div>
                </div>

                {/* Duration display/input */}
                <div className="mt-3">
                  <label className="text-xs text-slate-500 mb-1 block">Duration (minutes)</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      placeholder={actualMins ? String(actualMins) : 'How many minutes?'}
                      min={1}
                      max={720}
                      className="input text-sm py-2.5 flex-1"
                    />
                    {duration && scheduledMins && (
                      <span className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg flex-shrink-0 ${
                        parseInt(duration) >= scheduledMins
                          ? 'bg-green-100 dark:bg-green-500/10 text-green-600 dark:text-green-400'
                          : 'bg-amber-100 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400'
                      }`}>
                        {Math.round(parseInt(duration) / scheduledMins * 100)}% of plan
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Notes</p>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="How did it go? Any observations or reflections…"
                  className="input resize-none text-sm py-2.5"
                  rows={2}
                  maxLength={500}
                />
              </div>

              {/* Reason (shown for non-COMPLETED statuses) */}
              <AnimatePresence>
                {status !== 'COMPLETED' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0, marginTop: 0 }}
                    animate={{ opacity: 1, height: 'auto', marginTop: 20 }}
                    exit={{ opacity: 0, height: 0, marginTop: 0 }}
                    className="overflow-hidden"
                  >
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                      {status === 'PARTIAL' ? 'Why only partial?' : status === 'DEFERRED' ? 'Why deferring?' : 'Why skipping?'}
                    </p>
                    <textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder={
                        status === 'PARTIAL'
                          ? 'e.g. Ran out of time, could only do 30 of 60 minutes…'
                          : status === 'DEFERRED'
                          ? 'e.g. Will do this after dinner, around 8 PM…'
                          : 'e.g. Feeling unwell, rest day…'
                      }
                      className="input resize-none text-sm py-2.5"
                      rows={2}
                      maxLength={300}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer actions */}
            <div className="px-5 pt-3 pb-4 border-t border-gray-100 dark:border-surface-800 flex-shrink-0 space-y-2">
              <div className="flex gap-2">
                {session && (
                  <button
                    onClick={handleRemove}
                    disabled={saving}
                    className="btn-secondary px-4 text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 border-red-200 dark:border-red-500/30"
                  >
                    Clear
                  </button>
                )}
                <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">
                  {saving ? 'Saving…' : 'Save Session'}
                </button>
              </div>
              {onDelete && (
                <button
                  onClick={() => { onClose(); onDelete(habit); }}
                  className="w-full text-xs text-red-400 dark:text-red-500 hover:text-red-600 dark:hover:text-red-400 py-1 transition-colors"
                >
                  Delete this habit
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
