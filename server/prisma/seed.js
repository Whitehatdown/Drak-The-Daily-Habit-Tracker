const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const templates = [
  { name: 'Morning Meditation', description: 'Start the day with 10 minutes of mindfulness', icon: '🧘', color: '#7C3AED', category: 'Mindfulness', frequency: 'DAILY' },
  { name: 'Daily Exercise', description: '30 minutes of physical activity', icon: '💪', color: '#EF4444', category: 'Fitness', frequency: 'DAILY' },
  { name: 'Read 30 Minutes', description: 'Read a book for at least 30 minutes', icon: '📚', color: '#3B82F6', category: 'Learning', frequency: 'DAILY' },
  { name: 'Drink 8 Glasses of Water', description: 'Stay hydrated throughout the day', icon: '💧', color: '#06B6D4', category: 'Health', frequency: 'DAILY' },
  { name: 'No Junk Food', description: 'Avoid processed and junk food', icon: '🥗', color: '#22C55E', category: 'Health', frequency: 'DAILY' },
  { name: 'Journal Writing', description: 'Write in your journal before bed', icon: '✏️', color: '#F59E0B', category: 'Mindfulness', frequency: 'DAILY' },
  { name: 'Cold Shower', description: 'Take a cold shower for improved resilience', icon: '🚿', color: '#0EA5E9', category: 'Health', frequency: 'DAILY' },
  { name: 'Practice Gratitude', description: 'Write 3 things you are grateful for', icon: '🙏', color: '#EC4899', category: 'Mindfulness', frequency: 'DAILY' },
  { name: 'Weekly Review', description: 'Review your week and plan the next one', icon: '📋', color: '#8B5CF6', category: 'Productivity', frequency: 'WEEKLY', targetDays: [0] },
  { name: 'Deep Work Session', description: '2 hours of focused, distraction-free work', icon: '🎯', color: '#F97316', category: 'Productivity', frequency: 'DAILY' },
  { name: 'Language Practice', description: 'Practice a new language for 20 minutes', icon: '🗣️', color: '#14B8A6', category: 'Learning', frequency: 'DAILY' },
  { name: 'No Social Media', description: 'Avoid social media for the day', icon: '📵', color: '#6B7280', category: 'Digital Wellness', frequency: 'DAILY' },
  { name: 'Stretch / Yoga', description: '15 minutes of stretching or yoga', icon: '🤸', color: '#A855F7', category: 'Fitness', frequency: 'DAILY' },
  { name: 'Sleep by 10pm', description: 'Get to bed by 10pm for quality rest', icon: '😴', color: '#1D4ED8', category: 'Health', frequency: 'DAILY' },
  { name: 'Cook a Healthy Meal', description: 'Prepare a nutritious home-cooked meal', icon: '🍳', color: '#D97706', category: 'Health', frequency: 'DAILY' },
  { name: 'Monthly Goal Review', description: 'Review monthly goals and progress', icon: '📊', color: '#10B981', category: 'Productivity', frequency: 'MONTHLY' },
];

async function main() {
  console.log('🌱 Seeding database...');

  await prisma.habitTemplate.deleteMany();
  await prisma.habitTemplate.createMany({ data: templates });
  console.log(`✅ Created ${templates.length} habit templates`);

  const existingDemo = await prisma.user.findUnique({ where: { email: 'demo@drak.app' } });
  if (!existingDemo) {
    const hashedPassword = await bcrypt.hash('demo1234', 12);
    const demoUser = await prisma.user.create({
      data: {
        email: 'demo@drak.app',
        password: hashedPassword,
        name: 'Demo User',
        bio: 'Building better habits one day at a time.',
        habits: {
          create: [
            { name: 'Morning Meditation', description: 'Start the day with 10 minutes of mindfulness', icon: '🧘', color: '#7C3AED', category: 'Mindfulness', frequency: 'DAILY', order: 1 },
            { name: 'Daily Exercise', description: '30 minutes of physical activity', icon: '💪', color: '#EF4444', category: 'Fitness', frequency: 'DAILY', order: 2 },
            { name: 'Read 30 Minutes', description: 'Read a book for at least 30 minutes', icon: '📚', color: '#3B82F6', category: 'Learning', frequency: 'DAILY', order: 3 },
            { name: 'Drink 8 Glasses of Water', description: 'Stay hydrated throughout the day', icon: '💧', color: '#06B6D4', category: 'Health', frequency: 'DAILY', order: 4 },
            { name: 'Journal Writing', description: 'Write in your journal before bed', icon: '✏️', color: '#F59E0B', category: 'Mindfulness', frequency: 'DAILY', order: 5 },
          ],
        },
      },
      include: { habits: true },
    });

    const now = new Date();
    for (const habit of demoUser.habits) {
      const completions = [];
      for (let i = 29; i >= 0; i--) {
        if (Math.random() > 0.3) {
          const date = new Date(now);
          date.setDate(date.getDate() - i);
          date.setHours(8, 0, 0, 0);
          completions.push({ habitId: habit.id, completedAt: date });
        }
      }
      if (completions.length > 0) {
        await prisma.habitCompletion.createMany({ data: completions, skipDuplicates: true });
      }
    }
    console.log('✅ Created demo user (demo@drak.app / demo1234) with sample data');
  }

  console.log('🎉 Seeding complete!');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
