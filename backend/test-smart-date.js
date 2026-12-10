const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const date = '2026-10-04'; // a Sunday
  const [year, month, day] = date.split('-').map(Number);
  
  // We want the latest price ON OR BEFORE this date (in IST).
  // End of the selected day in IST is around 18:30 UTC of that day.
  const targetEnd = new Date(Date.UTC(year, month - 1, day, 18, 30, 0));

  console.log(`Querying prices on or before: ${targetEnd.toISOString()}`);

  // For each instrument, find the latest DailyMetric before targetEnd
  // Doing this efficiently in Prisma without raw SQL:
  // We can fetch the latest price for each instrument.
  
  const metrics = await prisma.dailyMetric.groupBy({
    by: ['instrumentId'],
    where: {
      date: { lte: targetEnd },
      price: { not: null }
    },
    _max: {
      date: true
    }
  });
  
  console.log(`Found max dates for ${metrics.length} instruments.`);
  // Then we can fetch the actual prices for those specific dates.
}
run().finally(() => prisma.$disconnect());
