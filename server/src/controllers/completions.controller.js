const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const normalizeDate = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

const toggleCompletion = async (req, res, next) => {
  try {
    const { habitId } = req.params;
    const { date, note } = req.body;

    const habit = await prisma.habit.findFirst({ where: { id: habitId, userId: req.user.id } });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });

    const completedAt = normalizeDate(date || new Date());

    const existing = await prisma.habitCompletion.findUnique({
      where: { habitId_completedAt: { habitId, completedAt } },
    });

    if (existing) {
      await prisma.habitCompletion.delete({ where: { id: existing.id } });
      return res.json({ action: 'removed', date: completedAt });
    }

    const completion = await prisma.habitCompletion.create({
      data: { habitId, completedAt, note, status: 'COMPLETED' },
    });
    res.status(201).json({ action: 'added', completion });
  } catch (err) { next(err); }
};

// Upsert a full session log (create or update) for a given habit+date
const logSession = async (req, res, next) => {
  try {
    const { habitId } = req.params;
    const {
      date,
      status = 'COMPLETED',
      note,
      reason,
      scheduledStart,
      scheduledEnd,
      actualStart,
      actualEnd,
      duration,
    } = req.body;

    const habit = await prisma.habit.findFirst({ where: { id: habitId, userId: req.user.id } });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });

    const completedAt = normalizeDate(date || new Date());

    const data = {
      status,
      ...(note !== undefined && { note }),
      ...(reason !== undefined && { reason }),
      ...(scheduledStart !== undefined && { scheduledStart }),
      ...(scheduledEnd !== undefined && { scheduledEnd }),
      ...(actualStart !== undefined && { actualStart }),
      ...(actualEnd !== undefined && { actualEnd }),
      ...(duration !== undefined && { duration: duration ? parseInt(duration) : null }),
    };

    const completion = await prisma.habitCompletion.upsert({
      where: { habitId_completedAt: { habitId, completedAt } },
      create: { habitId, completedAt, ...data },
      update: data,
    });

    res.json({ completion });
  } catch (err) { next(err); }
};

const bulkToggle = async (req, res, next) => {
  try {
    const { completions } = req.body;
    if (!Array.isArray(completions)) return res.status(400).json({ message: 'completions must be an array' });

    const results = [];
    for (const { habitId, date, completed, note } of completions) {
      const habit = await prisma.habit.findFirst({ where: { id: habitId, userId: req.user.id } });
      if (!habit) continue;

      const completedAt = normalizeDate(date);
      if (completed) {
        const c = await prisma.habitCompletion.upsert({
          where: { habitId_completedAt: { habitId, completedAt } },
          create: { habitId, completedAt, note, status: 'COMPLETED' },
          update: { note },
        });
        results.push({ habitId, action: 'added', completion: c });
      } else {
        await prisma.habitCompletion.deleteMany({ where: { habitId, completedAt } });
        results.push({ habitId, action: 'removed', date: completedAt });
      }
    }
    res.json({ results });
  } catch (err) { next(err); }
};

const getCompletions = async (req, res, next) => {
  try {
    const { startDate, endDate, habitId } = req.query;
    const where = {
      habit: { userId: req.user.id },
      ...(habitId && { habitId }),
      ...(startDate && endDate && {
        completedAt: { gte: normalizeDate(startDate), lte: normalizeDate(endDate) },
      }),
    };

    const completions = await prisma.habitCompletion.findMany({
      where,
      include: { habit: { select: { id: true, name: true, icon: true, color: true, category: true } } },
      orderBy: { completedAt: 'desc' },
    });
    res.json({ completions });
  } catch (err) { next(err); }
};

const updateCompletionNote = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { note } = req.body;

    const completion = await prisma.habitCompletion.findFirst({
      where: { id, habit: { userId: req.user.id } },
    });
    if (!completion) return res.status(404).json({ message: 'Completion not found' });

    const updated = await prisma.habitCompletion.update({ where: { id }, data: { note } });
    res.json({ completion: updated });
  } catch (err) { next(err); }
};

// Delete a session log entry for a given habit+date
const deleteSession = async (req, res, next) => {
  try {
    const { habitId } = req.params;
    const { date } = req.body;

    const habit = await prisma.habit.findFirst({ where: { id: habitId, userId: req.user.id } });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });

    const completedAt = normalizeDate(date || new Date());
    await prisma.habitCompletion.deleteMany({ where: { habitId, completedAt } });
    res.json({ action: 'removed', date: completedAt });
  } catch (err) { next(err); }
};

module.exports = { toggleCompletion, logSession, bulkToggle, getCompletions, updateCompletionNote, deleteSession };
