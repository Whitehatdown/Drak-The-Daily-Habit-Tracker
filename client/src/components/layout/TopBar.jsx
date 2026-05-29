import { format } from 'date-fns';
import useAuthStore from '../../store/authStore';
import useThemeStore from '../../store/themeStore';

export default function TopBar() {
  const { user } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const now = new Date();

  const greeting = () => {
    const h = now.getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <header
      className="hidden md:flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-surface-800 bg-white/80 dark:bg-surface-900/50 backdrop-blur-sm"
      style={{ transition: 'background-color 0.2s ease, border-color 0.2s ease' }}
    >
      <div>
        <p className="text-slate-500 dark:text-slate-400 text-sm">{format(now, 'EEEE, d MMMM yyyy')}</p>
        <h2 className="text-slate-900 dark:text-white font-semibold">
          {greeting()}, {user?.name?.split(' ')[0]} 👋
        </h2>
      </div>
      <div className="flex items-center gap-3">
        <button
          onClick={toggleTheme}
          className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-surface-800 dark:hover:bg-surface-700
                     flex items-center justify-center text-lg transition-all duration-200 border border-gray-200 dark:border-surface-700"
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </div>
    </header>
  );
}
