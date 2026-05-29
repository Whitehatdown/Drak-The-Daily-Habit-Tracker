const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const getTemplates = async (req, res, next) => {
  try {
    const { category } = req.query;
    const templates = await prisma.habitTemplate.findMany({
      where: category ? { category } : undefined,
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    });
    res.json({ templates });
  } catch (err) { next(err); }
};

const createFromTemplate = async (req, res, next) => {
  try {
    const { id } = req.params;
    const template = await prisma.habitTemplate.findUnique({ where: { id } });
    if (!template) return res.status(404).json({ message: 'Template not found' });

    const count = await prisma.habit.count({ where: { userId: req.user.id } });
    const habit = await prisma.habit.create({
      data: {
        userId: req.user.id,
        name: template.name,
        description: template.description,
        color: template.color,
        icon: template.icon,
        frequency: template.frequency,
        targetDays: template.targetDays,
        category: template.category,
        order: count,
      },
      include: { completions: true },
    });
    res.status(201).json({ habit });
  } catch (err) { next(err); }
};

module.exports = { getTemplates, createFromTemplate };
