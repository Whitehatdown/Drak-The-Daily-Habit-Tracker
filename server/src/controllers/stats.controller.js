const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const computeStreak = (completions, frequency) => {
  if (!completions.length) return { current: 0, longest: 0 };

  const dates = [...new Set(completions.map((c) => {
    const d = new Date(c.completedAt);
    return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  }))].sort().reverse();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let current = 0;
  let longest = 0;
  let streak = 0;
  let checkDate = new Date(today);

  for (let i = 0; i < dates.length; i++) {
    const d = new Date(completions[i]?.completedAt);
    d.setHours(0, 0, 0, 0);
    const diff = Math.round((checkDate - d) / (1000 * 60 * 60 * 24));

    if (diff === 0 || diff === 1) {
      streak++;
      longest = Math.max(longest, streak);
      if (i === 0) current = streak;
      checkDate = d;
    } else {
      if (i > 0) break;
      streak = 1;
      checkDate = d;
    }
  }

  return { current, longest };
};

const getOverallStats = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const now = new Date();
    const startOfDay = new Date(now); startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(now); endOfDay.setHours(23, 59, 59, 999);
    const startOf30Days = new Date(now); startOf30Days.setDate(startOf30Days.getDate() - 30);
    const startOf7Days = new Date(now); startOf7Days.setDate(startOf7Days.getDate() - 7);

    const habits = await prisma.habit.findMany({
      where: { userId, isArchived: false },
      include: {
        completions: {
          where: { completedAt: { gte: startOf30Days } },
          orderBy: { completedAt: 'desc' },
        },
      },
    });

    const todayCompletions = await prisma.habitCompletion.count({
      where: { completedAt: { gte: startOfDay, lte: endOfDay }, habit: { userId } },
    });

    const totalCompletions = await prisma.habitCompletion.count({
      where: { habit: { userId } },
    });

    const habitStats = habits.map((habit) => {
      const { current, longest } = computeStreak(habit.completions, habit.frequency);
      const last30 = habit.completions.filter(c => new Date(c.completedAt) >= startOf30Days);
      const last7 = habit.completions.filter(c => new Date(c.completedAt) >= startOf7Days);
      return {
        id: habit.id,
        name: habit.name,
        icon: habit.icon,
        color: habit.color,
        category: habit.category,
        currentStreak: current,
        longestStreak: longest,
        completionsLast30: last30.length,
        completionsLast7: last7.length,
        completionRate30: Math.round((last30.length / 30) * 100),
      };
    });

    const overallStreak = habitStats.reduce((sum, h) => sum + h.currentStreak, 0);
    const avgCompletionRate = habitStats.length > 0
      ? Math.round(habitStats.reduce((sum, h) => sum + h.completionRate30, 0) / habitStats.length)
      : 0;

    res.json({
      totalHabits: habits.length,
      todayCompleted: todayCompletions,
      todayTotal: habits.length,
      todayRate: habits.length > 0 ? Math.round((todayCompletions / habits.length) * 100) : 0,
      totalCompletions,
      averageStreak: Math.round(overallStreak / (habits.length || 1)),
      avgCompletionRate,
      habitStats,
    });
  } catch (err) { next(err); }
};

const getHeatmap = async (req, res, next) => {
  try {
    const { year } = req.query;
    const targetYear = parseInt(year) || new Date().getFullYear();
    const start = new Date(targetYear, 0, 1);
    const end = new Date(targetYear, 11, 31, 23, 59, 59);

    const completions = await prisma.habitCompletion.findMany({
      where: { completedAt: { gte: start, lte: end }, habit: { userId: req.user.id } },
      select: { completedAt: true },
    });

    const heatmap = {};
    completions.forEach(({ completedAt }) => {
      const d = new Date(completedAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      heatmap[key] = (heatmap[key] || 0) + 1;
    });

    res.json({ heatmap, year: targetYear });
  } catch (err) { next(err); }
};

const getCategoryBreakdown = async (req, res, next) => {
  try {
    const habits = await prisma.habit.findMany({
      where: { userId: req.user.id, isArchived: false },
      include: {
        completions: { where: { completedAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } } },
      },
    });

    const categories = {};
    habits.forEach((habit) => {
      if (!categories[habit.category]) categories[habit.category] = { count: 0, completions: 0, color: habit.color };
      categories[habit.category].count++;
      categories[habit.category].completions += habit.completions.length;
    });

    const breakdown = Object.entries(categories).map(([name, data]) => ({ name, ...data }));
    res.json({ breakdown });
  } catch (err) { next(err); }
};

const getWeeklyProgress = async (req, res, next) => {
  try {
    const results = [];
    const now = new Date();

    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const startOfDay = new Date(date); startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date); endOfDay.setHours(23, 59, 59, 999);

      const completed = await prisma.habitCompletion.count({
        where: { completedAt: { gte: startOfDay, lte: endOfDay }, habit: { userId: req.user.id } },
      });

      const total = await prisma.habit.count({ where: { userId: req.user.id, isArchived: false } });
      results.push({
        date: startOfDay.toISOString().split('T')[0],
        day: date.toLocaleDateString('en-GB', { weekday: 'short' }),
        completed,
        total,
        rate: total > 0 ? Math.round((completed / total) * 100) : 0,
      });
    }

    res.json({ weekly: results });
  } catch (err) { next(err); }
};

module.exports = { getOverallStats, getHeatmap, getCategoryBreakdown, getWeeklyProgress };
