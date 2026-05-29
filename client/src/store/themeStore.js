import { create } from 'zustand';

const applyTheme = (theme) => {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
};

const useThemeStore = create((set, get) => ({
  theme: localStorage.getItem('drak-theme') || 'dark',

  initialize: () => {
    const saved = localStorage.getItem('drak-theme') || 'dark';
    applyTheme(saved);
    set({ theme: saved });
  },

  toggleTheme: () => {
    const next = get().theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('drak-theme', next);
    applyTheme(next);
    set({ theme: next });
  },

  setTheme: (theme) => {
    localStorage.setItem('drak-theme', theme);
    applyTheme(theme);
    set({ theme });
  },
}));

export default useThemeStore;
