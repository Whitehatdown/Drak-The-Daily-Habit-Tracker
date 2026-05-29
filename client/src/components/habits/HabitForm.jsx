import { useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import useHabitStore from '../../store/habitStore';
import Modal from '../ui/Modal';
import ColorPicker from '../ui/ColorPicker';
import IconPicker from '../ui/IconPicker';
import { CATEGORIES, FREQUENCIES, DAYS } from '../../utils/constants';

export default function HabitForm({ isOpen, onClose, habit = null }) {
  const { createHabit, updateHabit } = useHabitStore();
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('basic');

  const [form, setForm] = useState({
    name: habit?.name || '',
    description: habit?.description || '',
    icon: habit?.icon || '⭐',
    color: habit?.color || '#7C3AED',
    frequency: habit?.frequency || 'DAILY',
    targetDays: habit?.targetDays || [0, 1, 2, 3, 4, 5, 6],
    category: habit?.category || 'General',
    scheduledStart: habit?.scheduledStart || '',
    scheduledEnd: habit?.scheduledEnd || '',
  });

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: typeof e === 'string' ? e : e.target.value }));

  const toggleDay = (day) => setForm((f) => ({
    ...f,
    targetDays: f.targetDays.includes(day) ? f.targetDays.filter((d) => d !== day) : [...f.targetDays, day],
  }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Habit name is required'); return; }
    setLoading(true);
    try {
      if (habit) { await updateHabit(habit.id, form); toast.success('Habit updated!'); }
      else { await createHabit(form); toast.success('Habit created!'); }
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save habit');
    } finally { setLoading(false); }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={habit ? 'Edit Habit' : 'New Habit'} size="lg">
      {/* Tab switcher */}
      <div className="flex gap-2 mb-6">
        {['basic', 'appearance', 'schedule'].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${
              tab === t
                ? 'bg-brand-600 text-white'
                : 'bg-gray-100 dark:bg-surface-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit}>
        {tab === 'basic' && (
          <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
            {/* Preview card */}
            <div className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-surface-800 rounded-xl border border-gray-200 dark:border-surface-700">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl"
                style={{ backgroundColor: form.color + '30', border: `2px solid ${form.color}40` }}
              >
                {form.icon}
              </div>
              <div className="flex-1">
                <p className="text-xs text-slate-500 mb-1">Preview</p>
                <p className="font-semibold text-slate-900 dark:text-white">{form.name || 'Habit Name'}</p>
                <p className="text-xs text-slate-500">{form.category} · {form.frequency}</p>
              </div>
            </div>

            <div>
              <label className="label">Habit Name *</label>
              <input type="text" value={form.name} onChange={set('name')} placeholder="e.g. Morning Meditation" className="input" autoFocus maxLength={80} />
            </div>
            <div>
              <label className="label">Description</label>
              <textarea value={form.description} onChange={set('description')} placeholder="What does this habit involve?" className="input resize-none" rows={3} maxLength={300} />
            </div>
            <div>
              <label className="label">Category</label>
              <select value={form.category} onChange={set('category')} className="input">
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </motion.div>
        )}

        {tab === 'appearance' && (
          <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="space-y-5">
            <div>
              <label className="label">Icon</label>
              <IconPicker value={form.icon} onChange={(v) => setForm((f) => ({ ...f, icon: v }))} />
            </div>
            <div>
              <label className="label">Colour</label>
              <ColorPicker value={form.color} onChange={(v) => setForm((f) => ({ ...f, color: v }))} />
            </div>
          </motion.div>
        )}

        {tab === 'schedule' && (
          <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="space-y-5">
            <div>
              <label className="label">Frequency</label>
              <div className="flex gap-2">
                {FREQUENCIES.map((f) => (
                  <button
                    key={f.value}
                    type="button"
                    onClick={() => setForm((fr) => ({ ...fr, frequency: f.value }))}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-medium border transition-all ${
                      form.frequency === f.value
                        ? 'bg-brand-600/20 border-brand-500 text-brand-600 dark:text-brand-300'
                        : 'bg-gray-50 dark:bg-surface-800 border-gray-200 dark:border-surface-700 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
            {form.frequency === 'WEEKLY' && (
              <div>
                <label className="label">Target Days</label>
                <div className="flex gap-2">
                  {DAYS.map((day, i) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleDay(i)}
                      className={`flex-1 py-2 rounded-xl text-xs font-semibold border transition-all ${
                        form.targetDays.includes(i)
                          ? 'bg-brand-600/20 border-brand-500 text-brand-600 dark:text-brand-300'
                          : 'bg-gray-50 dark:bg-surface-800 border-gray-200 dark:border-surface-700 text-slate-500'
                      }`}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Scheduled time */}
            <div>
              <label className="label">Scheduled Time <span className="font-normal text-slate-400">(optional)</span></label>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">Set a default time window for this habit (e.g. Yoga: 7:00 – 8:00 AM)</p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-500 mb-1 block">Start</label>
                  <input
                    type="time"
                    value={form.scheduledStart}
                    onChange={set('scheduledStart')}
                    className="input text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-500 mb-1 block">End</label>
                  <input
                    type="time"
                    value={form.scheduledEnd}
                    onChange={set('scheduledEnd')}
                    className="input text-sm"
                  />
                </div>
              </div>
              {form.scheduledStart && form.scheduledEnd && (() => {
                const [sh, sm] = form.scheduledStart.split(':').map(Number);
                const [eh, em] = form.scheduledEnd.split(':').map(Number);
                const mins = eh * 60 + em - (sh * 60 + sm);
                return mins > 0 ? (
                  <p className="text-xs text-slate-500 mt-1.5">Duration: <span className="font-semibold text-slate-700 dark:text-slate-300">{mins} minutes</span></p>
                ) : null;
              })()}
            </div>
          </motion.div>
        )}

        <div className="flex gap-3 mt-6 pt-4 border-t border-gray-200 dark:border-surface-800">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button type="submit" disabled={loading} className="btn-primary flex-1">
            {loading ? 'Saving…' : habit ? 'Save Changes' : 'Create Habit'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
