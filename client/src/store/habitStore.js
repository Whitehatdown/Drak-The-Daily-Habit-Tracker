import { create } from 'zustand';
import { habitsAPI, completionsAPI } from '../services/api';
import { format } from 'date-fns';

// Statuses that count as "done" for progress/streak purposes
const DONE_STATUSES = ['COMPLETED', 'PARTIAL'];

const useHabitStore = create((set, get) => ({
  habits: [],
  // { [habitId]: ['2026-05-28', ...] }  — only COMPLETED/PARTIAL dates
  completions: {},
  // { [habitId]: { '2026-05-29': { id, status, actualStart, actualEnd, duration, note, reason, ... } } }
  sessions: {},
  isLoading: false,
  error: null,

  fetchHabits: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await habitsAPI.getAll();
      const habits = res.data.habits;
      const completions = {};
      const sessions = {};

      habits.forEach((h) => {
        completions[h.id] = [];
        sessions[h.id] = {};
        h.completions.forEach((c) => {
          const ds = format(new Date(c.completedAt), 'yyyy-MM-dd');
          sessions[h.id][ds] = c;
          if (DONE_STATUSES.includes(c.status)) {
            completions[h.id].push(ds);
          }
        });
      });

      set({ habits, completions, sessions, isLoading: false });
    } catch (err) {
      set({ error: err.message, isLoading: false });
    }
  },

  createHabit: async (data) => {
    const res = await habitsAPI.create(data);
    const habit = res.data.habit;
    set((state) => ({
      habits: [...state.habits, habit],
      completions: { ...state.completions, [habit.id]: [] },
      sessions: { ...state.sessions, [habit.id]: {} },
    }));
    return habit;
  },

  updateHabit: async (id, data) => {
    const res = await habitsAPI.update(id, data);
    const updated = res.data.habit;
    set((state) => ({
      habits: state.habits.map((h) => h.id === id ? updated : h),
    }));
    return updated;
  },

  deleteHabit: async (id) => {
    await habitsAPI.delete(id);
    set((state) => {
      const completions = { ...state.completions };
      const sessions = { ...state.sessions };
      delete completions[id];
      delete sessions[id];
      return { habits: state.habits.filter((h) => h.id !== id), completions, sessions };
    });
  },

  toggleCompletion: async (habitId, date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    const currentSession = get().sessions[habitId]?.[dateStr];
    const isAlreadyDone = get().completions[habitId]?.includes(dateStr);

    // Optimistic update
    set((state) => {
      const currentDates = state.completions[habitId] || [];
      const newSessions = { ...state.sessions };
      newSessions[habitId] = { ...newSessions[habitId] };

      if (isAlreadyDone) {
        delete newSessions[habitId][dateStr];
        return {
          completions: { ...state.completions, [habitId]: currentDates.filter((d) => d !== dateStr) },
          sessions: newSessions,
        };
      } else {
        newSessions[habitId][dateStr] = { status: 'COMPLETED', completedAt: date.toISOString() };
        return {
          completions: { ...state.completions, [habitId]: [...currentDates, dateStr] },
          sessions: newSessions,
        };
      }
    });

    try {
      const res = await completionsAPI.toggle(habitId, { date: date.toISOString() });
      // Sync with server response
      if (res.data.action === 'added') {
        set((state) => ({
          sessions: {
            ...state.sessions,
            [habitId]: { ...state.sessions[habitId], [dateStr]: res.data.completion },
          },
        }));
      }
    } catch {
      // Rollback
      set((state) => {
        const currentDates = state.completions[habitId] || [];
        const newSessions = { ...state.sessions };
        newSessions[habitId] = { ...newSessions[habitId] };

        if (isAlreadyDone) {
          newSessions[habitId][dateStr] = currentSession;
          return {
            completions: { ...state.completions, [habitId]: [...currentDates, dateStr] },
            sessions: newSessions,
          };
        } else {
          delete newSessions[habitId][dateStr];
          return {
            completions: { ...state.completions, [habitId]: currentDates.filter((d) => d !== dateStr) },
            sessions: newSessions,
          };
        }
      });
    }
  },

  // Log a full session (status, times, notes, reason) — upserts the completion record
  logSession: async (habitId, date, data) => {
    const dateStr = format(date, 'yyyy-MM-dd');

    const res = await completionsAPI.logSession(habitId, { date: date.toISOString(), ...data });
    const completion = res.data.completion;

    set((state) => {
      const newSessions = {
        ...state.sessions,
        [habitId]: { ...state.sessions[habitId], [dateStr]: completion },
      };

      // Update completions array based on status
      const currentDates = state.completions[habitId] || [];
      let newDates;
      if (DONE_STATUSES.includes(completion.status)) {
        newDates = currentDates.includes(dateStr) ? currentDates : [...currentDates, dateStr];
      } else {
        newDates = currentDates.filter((d) => d !== dateStr);
      }

      return {
        sessions: newSessions,
        completions: { ...state.completions, [habitId]: newDates },
      };
    });

    return completion;
  },

  // Remove a session log entry entirely
  removeSession: async (habitId, date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    await completionsAPI.deleteSession(habitId, date.toISOString());

    set((state) => {
      const newSessions = { ...state.sessions, [habitId]: { ...state.sessions[habitId] } };
      delete newSessions[habitId][dateStr];
      return {
        sessions: newSessions,
        completions: {
          ...state.completions,
          [habitId]: (state.completions[habitId] || []).filter((d) => d !== dateStr),
        },
      };
    });
  },

  isCompleted: (habitId, date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return get().completions[habitId]?.includes(dateStr) || false;
  },

  getSession: (habitId, date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return get().sessions[habitId]?.[dateStr] || null;
  },

  getStreak: (habitId) => {
    const dates = (get().completions[habitId] || []).sort().reverse();
    if (!dates.length) return 0;
    let streak = 0;
    let checkDate = new Date();
    checkDate.setHours(0, 0, 0, 0);

    for (let i = 0; i < 365; i++) {
      const ds = format(checkDate, 'yyyy-MM-dd');
      if (dates.includes(ds)) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else if (i === 0) {
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  },

  reorderHabits: async (orderedIds) => {
    const oldHabits = get().habits;
    set({ habits: orderedIds.map((id) => get().habits.find((h) => h.id === id)).filter(Boolean) });
    try {
      await habitsAPI.reorder(orderedIds);
    } catch {
      set({ habits: oldHabits });
    }
  },
}));

export default useHabitStore;
