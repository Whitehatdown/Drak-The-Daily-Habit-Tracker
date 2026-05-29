const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const getHabits = async (req, res, next) => {
  try {
    const { archived } = req.query;
    const habits = await prisma.habit.findMany({
      where: { userId: req.user.id, isArchived: archived === 'true' },
      include: {
        completions: {
          where: { completedAt: { gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) } },
          orderBy: { completedAt: 'desc' },
        },
      },
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    });
    res.json({ habits });
  } catch (err) { next(err); }
};

const getHabit = async (req, res, next) => {
  try {
    const habit = await prisma.habit.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: { completions: { orderBy: { completedAt: 'desc' }, take: 365 } },
    });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });
    res.json({ habit });
  } catch (err) { next(err); }
};

const createHabit = async (req, res, next) => {
  try {
    const { name, description, color, icon, frequency, targetDays, category, scheduledStart, scheduledEnd } = req.body;
    if (!name?.trim()) return res.status(400).json({ message: 'Habit name is required' });

    const count = await prisma.habit.count({ where: { userId: req.user.id } });
    const habit = await prisma.habit.create({
      data: {
        userId: req.user.id,
        name: name.trim(),
        description: description?.trim(),
        color: color || '#7C3AED',
        icon: icon || '⭐',
        frequency: frequency || 'DAILY',
        targetDays: targetDays || [0, 1, 2, 3, 4, 5, 6],
        category: category || 'General',
        order: count,
        ...(scheduledStart && { scheduledStart }),
        ...(scheduledEnd && { scheduledEnd }),
      },
      include: { completions: true },
    });
    res.status(201).json({ habit });
  } catch (err) { next(err); }
};

const updateHabit = async (req, res, next) => {
  try {
    const existing = await prisma.habit.findFirst({ where: { id: req.params.id, userId: req.user.id } });
    if (!existing) return res.status(404).json({ message: 'Habit not found' });

    const { name, description, color, icon, frequency, targetDays, category, isArchived, order, scheduledStart, scheduledEnd } = req.body;
    const habit = await prisma.habit.update({
      where: { id: req.params.id },
      data: {
        ...(name !== undefined && { name: name.trim() }),
        ...(description !== undefined && { description: description.trim() }),
        ...(color !== undefined && { color }),
        ...(icon !== undefined && { icon }),
        ...(frequency !== undefined && { frequency }),
        ...(targetDays !== undefined && { targetDays }),
        ...(category !== undefined && { category }),
        ...(isArchived !== undefined && { isArchived }),
        ...(order !== undefined && { order }),
        ...(scheduledStart !== undefined && { scheduledStart: scheduledStart || null }),
        ...(scheduledEnd !== undefined && { scheduledEnd: scheduledEnd || null }),
      },
      include: { completions: { where: { completedAt: { gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) } } } },
    });
    res.json({ habit });
  } catch (err) { next(err); }
};

const deleteHabit = async (req, res, next) => {
  try {
    const existing = await prisma.habit.findFirst({ where: { id: req.params.id, userId: req.user.id } });
    if (!existing) return res.status(404).json({ message: 'Habit not found' });
    await prisma.habit.delete({ where: { id: req.params.id } });
    res.json({ message: 'Habit deleted successfully' });
  } catch (err) { next(err); }
};

const reorderHabits = async (req, res, next) => {
  try {
    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds)) return res.status(400).json({ message: 'orderedIds must be an array' });

    await Promise.all(
      orderedIds.map((id, index) =>
        prisma.habit.updateMany({ where: { id, userId: req.user.id }, data: { order: index } })
      )
    );
    res.json({ message: 'Habits reordered' });
  } catch (err) { next(err); }
};

module.exports = { getHabits, getHabit, createHabit, updateHabit, deleteHabit, reorderHabits };
