const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function run() {
  const d = new Date('2026-10-02T00:00:00.000Z');
  
  await prisma.marketSession.upsert({
    where: {
      date_marketCalendarId: { date: d, marketCalendarId: 1 }
    },
    update: {
      isTradingDay: false,
      status: 'HOLIDAY'
    },
    create: {
      date: d,
      marketCalendar: { connect: { id: 1 } },
      isTradingDay: false,
      status: 'HOLIDAY'
    }
  });
  console.log('Added Oct 2 as Holiday.');

  const delMetrics = await prisma.dailyMetric.deleteMany({
    where: { date: new Date('2026-10-01T18:30:00.000Z') }
  });
  console.log(`Deleted ${delMetrics.count} metrics for Oct 2.`);
  
  const delObs = await prisma.priceObservation.deleteMany({
    where: { date: new Date('2026-10-01T18:30:00.000Z') }
  });
  console.log(`Deleted ${delObs.count} observations for Oct 2.`);
  
  const delMetrics2 = await prisma.dailyMetric.deleteMany({
    where: { date: new Date('2026-10-02T00:00:00.000Z') }
  });
  console.log(`Deleted ${delMetrics2.count} metrics for Oct 2 UTC.`);
}
run().finally(()=>prisma.$disconnect());
