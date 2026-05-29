import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday, subDays, addDays } from 'date-fns';

export const formatDate = (date, fmt = 'yyyy-MM-dd') => format(new Date(date), fmt);
export const formatDisplay = (date) => format(new Date(date), 'd MMM yyyy');
export const formatShort = (date) => format(new Date(date), 'd MMM');
export const formatDay = (date) => format(new Date(date), 'EEE');
export const formatMonth = (date) => format(new Date(date), 'MMMM yyyy');
export const formatTime = (date) => format(new Date(date), 'HH:mm');

export const getWeekDays = (date = new Date()) => {
  const start = startOfWeek(date, { weekStartsOn: 1 });
  const end = endOfWeek(date, { weekStartsOn: 1 });
  return eachDayOfInterval({ start, end });
};

export const getMonthDays = (date = new Date()) => {
  const start = startOfMonth(date);
  const end = endOfMonth(date);
  return eachDayOfInterval({ start, end });
};

export const getLast30Days = () => {
  const today = new Date();
  return Array.from({ length: 30 }, (_, i) => subDays(today, 29 - i));
};

export const getLast7Days = () => {
  const today = new Date();
  return Array.from({ length: 7 }, (_, i) => subDays(today, 6 - i));
};

export { isSameDay, isToday, format, subDays, addDays, startOfWeek, endOfWeek, startOfMonth, endOfMonth, eachDayOfInterval };
