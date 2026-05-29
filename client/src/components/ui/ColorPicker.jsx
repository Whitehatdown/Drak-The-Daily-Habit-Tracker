import { HABIT_COLORS } from '../../utils/constants';

export default function ColorPicker({ value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {HABIT_COLORS.map((color) => (
        <button
          key={color.value}
          type="button"
          onClick={() => onChange(color.value)}
          className="w-8 h-8 rounded-full transition-all duration-200 hover:scale-110 focus:outline-none"
          style={{ backgroundColor: color.value }}
          title={color.name}
        >
          {value === color.value && (
            <span className="flex items-center justify-center w-full h-full text-white text-sm font-bold">✓</span>
          )}
        </button>
      ))}
    </div>
  );
}
