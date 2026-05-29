import { HABIT_ICONS } from '../../utils/constants';

export default function IconPicker({ value, onChange }) {
  return (
    <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto no-scrollbar">
      {HABIT_ICONS.map((icon) => (
        <button
          key={icon}
          type="button"
          onClick={() => onChange(icon)}
          className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-all duration-150
            ${value === icon
              ? 'bg-brand-600/30 ring-2 ring-brand-500 scale-110'
              : 'bg-gray-100 hover:bg-gray-200 dark:bg-surface-800 dark:hover:bg-surface-700 hover:scale-105'
            }`}
        >
          {icon}
        </button>
      ))}
    </div>
  );
}
