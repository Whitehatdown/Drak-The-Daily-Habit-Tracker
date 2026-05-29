import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import useAuthStore from '../../store/authStore';
import useHabitStore from '../../store/habitStore';
import useThemeStore from '../../store/themeStore';
import { NAV_ITEMS } from '../../utils/constants';
import { format } from 'date-fns';

export default function Sidebar() {
  const { user, logout } = useAuthStore();
  const { habits } = useHabitStore();
  const { theme, toggleTheme } = useThemeStore();

  const todayDone = habits.filter((h) => {
    const today = format(new Date(), 'yyyy-MM-dd');
    return h.completions?.some((c) => format(new Date(c.completedAt), 'yyyy-MM-dd') === today);
  }).length;

  return (
    <motion.aside
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="hidden md:flex flex-col w-64 bg-white dark:bg-surface-900 border-r border-gray-200 dark:border-surface-800 h-full"
      style={{ transition: 'background-color 0.2s ease, border-color 0.2s ease' }}
    >
      {/* Logo */}
      <div className="p-6">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-lg shadow-glow">
            🔥
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">Drak</h1>
            <p className="text-xs text-slate-500">Habit Tracker</p>
          </div>
        </div>
      </div>

      {/* Today progress */}
      <div className="px-4 mb-4">
        <div className="bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Today's Progress</span>
            <span className="text-xs font-semibold text-brand-600 dark:text-brand-400">{todayDone}/{habits.length}</span>
          </div>
          <div className="h-1.5 bg-gray-200 dark:bg-surface-800 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-brand-600 to-brand-400 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: habits.length > 0 ? `${(todayDone / habits.length) * 100}%` : '0%' }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            />
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => isActive ? 'nav-item-active' : 'nav-item'}
          >
            <span className="text-lg leading-none">{item.icon}</span>
            <span className="font-medium text-sm">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 mt-auto border-t border-gray-200 dark:border-surface-800 space-y-2">
        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl
            text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100
            hover:bg-gray-100 dark:hover:bg-white/5 transition-all duration-200"
        >
          <span className="text-lg">{theme === 'dark' ? '☀️' : '🌙'}</span>
          <span className="text-sm font-medium">{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
          <span className={`ml-auto w-8 h-4 rounded-full transition-colors duration-200 relative flex-shrink-0 ${
            theme === 'dark' ? 'bg-brand-600' : 'bg-gray-300'
          }`}>
            <span className={`absolute top-0.5 w-3 h-3 rounded-full bg-white shadow transition-all duration-200 ${
              theme === 'dark' ? 'left-4' : 'left-0.5'
            }`} />
          </span>
        </button>

        {/* User info */}
        <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-white/5 transition-colors cursor-pointer">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-sm font-bold text-white">
            {user?.name?.[0]?.toUpperCase() || '?'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">{user?.name}</p>
            <p className="text-xs text-slate-500 truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="btn-ghost text-sm w-full text-left flex items-center gap-2"
        >
          <span>🚪</span> Sign out
        </button>
      </div>
    </motion.aside>
  );
}
