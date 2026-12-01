import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient, ReadingSlot } from '@prisma/client';

const prisma = new PrismaClient();

function toUtcDate(year, monthIndex, day) {
  const yyyy = String(year);
  const mm = String(monthIndex + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return new Date(`${yyyy}-${mm}-${dd}T00:00:00.000Z`);
}

function buildSampleReadings(userId) {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const todayDay = now.getDate();

  const readings = [];

  // Realistic glucose patterns per slot
  const slotPatterns = [
    {
      slot: ReadingSlot.MORNING_FASTING,
      base: 92,
      variance: [-6, -2, 0, 3, 6, 9, -4],
      notes: [
        'Fasting check after 8h sleep',
        'Morning check before coffee',
        'Felt well rested this morning',
        'Light evening walk helped fasting level',
      ],
    },
    {
      slot: ReadingSlot.AFTER_BREAKFAST,
      base: 128,
      variance: [-10, -4, 4, 8, 14, -6, 11],
      notes: [
        'Oatmeal with berries and almonds',
        'Avocado toast and poached eggs',
        'Greek yogurt bowl with chia seeds',
        'Whole grain toast and herbal tea',
      ],
    },
    {
      slot: ReadingSlot.AFTER_LUNCH,
      base: 134,
      variance: [-8, 2, 7, 15, -5, 19, 4],
      notes: [
        'Quinoa salad with grilled chicken',
        'Lentil soup and sourdough slice',
        'Salmon rice bowl with steamed greens',
        'Turkey wrap and 15-min walk',
      ],
    },
    {
      slot: ReadingSlot.AFTER_DINNER,
      base: 124,
      variance: [-7, 0, 5, 12, -9, 8, 3],
      notes: [
        'Roasted veggies and baked tofu',
        'Grilled fish and sweet potato',
        'Stir-fry greens with brown rice',
        'Light soup and chamomile tea',
      ],
    },
  ];

  const addDayReadings = (year, monthIndex, day, maxSlots = 4) => {
    const readingDate = toUtcDate(year, monthIndex, day);
    for (let i = 0; i < maxSlots; i++) {
      const pattern = slotPatterns[i];
      const vOffset = pattern.variance[(day + i) % pattern.variance.length];
      const value = Math.min(600, Math.max(40, pattern.base + vOffset));
      const note = pattern.notes[(day + i) % pattern.notes.length];
      readings.push({
        userId,
        value,
        slot: pattern.slot,
        readingDate,
        notes: note,
      });
    }
  };

  // Previous calendar month: seed realistic coverage across 20 days
  const prevMonthDate = new Date(currentYear, currentMonth, 0);
  const prevYear = prevMonthDate.getFullYear();
  const prevMonth = prevMonthDate.getMonth();
  const daysInPrevMonth = prevMonthDate.getDate();

  for (let day = 1; day <= daysInPrevMonth; day++) {
    // Seed most days (skip a few for realistic variation)
    if (day % 5 === 0) continue;
    const slotsForDay = day % 3 === 0 ? 3 : 4;
    addDayReadings(prevYear, prevMonth, day, slotsForDay);
  }

  // Current month up to yesterday: full/varied daily logs
  for (let day = 1; day < todayDay; day++) {
    const slotsForDay = day % 4 === 0 ? 3 : 4;
    addDayReadings(currentYear, currentMonth, day, slotsForDay);
  }

  // Today: seed 3 slots so user can immediately see daily stats AND test adding the 4th slot
  addDayReadings(currentYear, currentMonth, todayDay, 3);

  return readings;
}

async function main() {
  const demoEmail = 'demo@sweety.app';
  const passwordHash = await bcrypt.hash('Sweety@123', 10);

  const demoUser = await prisma.user.upsert({
    where: { email: demoEmail },
    update: {
      name: 'Sweety Demo',
      passwordHash,
    },
    create: {
      name: 'Sweety Demo',
      email: demoEmail,
      passwordHash,
    },
  });

  // Reset demo user's readings idempotently so re-seeding gives clean data
  await prisma.reading.deleteMany({
    where: { userId: demoUser.id },
  });

  const sampleReadings = buildSampleReadings(demoUser.id);
  await prisma.reading.createMany({
    data: sampleReadings,
    skipDuplicates: true,
  });

  console.log(`Seeded demo account: ${demoUser.email} (${sampleReadings.length} readings)`);
}

main()
  .catch((error) => {
    console.error('Error seeding database:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
