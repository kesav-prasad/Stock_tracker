const { PrismaClient } = require('@prisma/client');
const { MarketCalendarService } = require('./dist/services/MarketCalendarService');
const prisma = new PrismaClient();
async function run() {
  const d = new Date('2026-10-02T00:00:00.000Z');
  const isHol = await MarketCalendarService.isHoliday(d, 1);
  console.log(`Is Oct 2 a holiday in DB? ${isHol}`);
  const hols = await prisma.marketSession.findMany({
      where: { date: d }
  });
  console.log(`DB sessions for Oct 2:`, hols);
}
run().finally(()=>prisma.$disconnect());
